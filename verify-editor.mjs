import fs from 'node:fs'
import assert from 'node:assert/strict'
import worker from './dist/server/index.js'
const store=new Map()
const env={COPY_OWNER:'owner@example.invalid',BUCKET:{
 async get(k){return store.get(k)},
 async put(k,value,{onlyIf}){
 const old=store.get(k)
 if(old?old.etag!==onlyIf.etagMatches:onlyIf.etagDoesNotMatch!=='*')return null
 const saved={etag:String(Number(old?.etag||0)+1),json:()=>JSON.parse(value)}
 store.set(k,saved);return saved
 }}}
const url='https://example.invalid'
const request=(path,user,body,origin=url)=>worker.fetch(new Request(url+path,{headers:{...(user?{'oai-authenticated-user-email':user,'oai-authenticated-user-id':'signed'}:{}),origin,'content-type':'application/json','x-copy-edit':'1'},method:body?'POST':'GET',body:JSON.stringify(body)}),env)
const owner=env.COPY_OWNER
for(const file of fs.readdirSync('dist',{recursive:true})){
 if(/^(server|\.openai)\//.test(file)||!fs.statSync('dist/'+file).isFile())continue
 const path='/'+file.replace(/index\.html$/,'')
 const r=await request(path)
 assert.equal(r.status,200)
 assert.deepEqual(Buffer.from(await r.arrayBuffer()),fs.readFileSync('dist/'+file))
 if(file.endsWith('index.html')){
 const html=await (await request(path+'?edit=1',owner)).text()
 console.log(path,html.match(/data-edit-key="/g)?.length)
 if(process.env.QA_DIR){fs.mkdirSync(process.env.QA_DIR+path,{recursive:true});fs.writeFileSync(process.env.QA_DIR+'/'+file,html)}
 }
}
const edit='/?edit=1'
const page=async()=> (await request(edit,owner)).text()
const live=async()=> (await request('/')).text()
const key=(await page()).match(/data-edit-key="([^"]+)"/)[1]
const input={version:'',action:'save',changes:{[key]:'test <script> & copy'}}
assert.equal((await request('/edit')).status,302)
for(const user of [null,'visitor@example.invalid']){
 assert.equal((await request(edit,user)).status,403)
 assert.equal((await request(edit,user,input)).status,403)
}
assert.equal((await request(edit,owner,input,'https://other.invalid')).status,403)
assert.equal((await request(edit,owner,{...input,changes:{bad:'x'}})).status,400)
assert.equal((await request(edit,owner,input)).status,200)
assert.equal((await request(edit,owner,input)).status,409)
const escaped='test &lt;script&gt; &amp; copy'
assert((await page()).includes(escaped))
assert(!(await live()).includes(escaped))
assert.equal((await request(edit,owner,{action:'discard',version:'1'})).status,200)
assert(!(await page()).includes(escaped))
assert.equal((await request(edit,owner,{...input,version:'2',action:'publish'})).status,200)
assert((await live()).includes(escaped))
assert(!(await live()).includes('data-edit-key'))
console.log('Editor checks passed')
env.COPY_EDITOR='second@example.invalid'
const snapshot=async()=> (await request('/published-copy.json')).json()
assert.deepEqual(await snapshot(),{'/':input.changes})
assert.equal((await request(edit,env.COPY_EDITOR,{...input,version:'3',changes:{[key]:'unpublished'}})).status,200)
assert((await page()).includes('unpublished'))
assert.deepEqual(await snapshot(),{'/':input.changes})
assert.equal((await request(edit,env.COPY_EDITOR,{version:'4',action:'publish',changes:{}})).status,200)
assert((await live()).includes('unpublished'))
assert.equal((await request(edit,owner,{...input,version:'4'})).status,409)
console.log('Shared drafts, second editor and published export verified')

// Exercise each real page as the second editor, with independent in-memory storage.
store.clear()
const pages=['/','/about/','/contact/','/faq/','/privacy-policy/','/resources/','/services/','/services/case-screening/','/services/emergency-medicine-expert-reports/','/services/litigation-consulting/']
const reached=new Set(['/'])
for(const route of pages){
  const path=route+'?edit=1'
  const html=await (await request(path,env.COPY_EDITOR)).text()
  assert(html.includes('aria-label="Page editor"'),route)
  for(const [,href] of html.matchAll(/<a\b[^>]*?\bhref="([^"]+)"/g)){
    if(!href.startsWith('/'))continue
    const dest=new URL(href.replaceAll('&amp;','&'),url)
    if(!pages.includes(dest.pathname))continue
    assert.equal(dest.searchParams.get('edit'),'1',route+' -> '+href)
    reached.add(dest.pathname)
  }
  assert.equal((await request(path,'visitor@example.invalid')).status,403)
  const field=html.match(/data-edit-key="([^"]+)"/)[1]
  const value='Updated copy for '+route
  const save=await request(path,env.COPY_EDITOR,{version:'',action:'save',changes:{[field]:value}})
  assert.equal(save.status,200,route)
  assert((await (await request(path,owner)).text()).includes(value))
  assert(!(await (await request(route)).text()).includes(value))
  const result=await request(path,env.COPY_EDITOR,{version:(await save.json()).version,action:'publish',changes:{}})
  assert.equal(result.status,200,route)
  const publicHtml=await (await request(route)).text()
  assert(publicHtml.includes(value)&&!publicHtml.includes('edit=1'),route)
}
assert.deepEqual(reached,new Set(pages))
console.log('All ten pages passed navigation, draft, permissions and publication checks')
store.clear()
const draftList='/?edit=1&drafts=1'
assert.equal((await request(draftList,'visitor@example.invalid')).status,403)
const receipt=await (await request(edit,env.COPY_EDITOR,input)).json()
assert.deepEqual(receipt,{version:'1',verified:true,action:'save',draft:true})
assert.deepEqual(await (await request(draftList,owner)).json(),['/'])
assert.deepEqual(await snapshot(),{})
const clear=await request(edit,owner,{version:'1',action:'save',changes:{[key]:''}})
assert.equal(clear.status,200)
const originalPut=env.BUCKET.put
env.BUCKET.put=async()=>({etag:'3'})
assert.equal((await request(edit,env.COPY_EDITOR,{version:'2',action:'publish',changes:{}})).status,503)
env.BUCKET.put=originalPut
assert.deepEqual(await snapshot(),{})
console.log('Verified draft list privacy, empty field edits and detection of failed persistence')
