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
const request=(path,user,body,origin=url,signed=true)=>worker.fetch(new Request(url+path,{headers:{...(user?{'oai-authenticated-user-email':user,...(signed?{'oai-authenticated-user-id':'signed'}:{})}:{}),origin,'content-type':'application/json','x-copy-edit':'1'},method:body?'POST':'GET',body:JSON.stringify(body)}),env)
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

// Keep both original accounts and isolate each editor's browser recovery copy.
const alternate='third@example.invalid'
assert.equal((await request(edit,alternate)).status,403)
env.COPY_EDITOR_ALT=alternate
const editors=[owner,env.COPY_EDITOR,alternate]
const slot=html=>JSON.parse(html.match(/const initial=(\{.*?\});/)[1]).slot
for(const [index,user] of editors.entries()){
  const entry=await request('/edit/',user.toUpperCase())
  assert.equal(entry.status,302)
  assert.equal(entry.headers.get('location'),edit)
  const html=await (await request(edit,user.toUpperCase())).text()
  assert.equal(slot(html),'abc'[index])
  for(const body of [undefined,input]){
    assert.equal((await request(edit,user,body,url,false)).status,403)
  }
}
assert.equal((await request('/edit/','visitor@example.invalid')).status,403)
assert.equal((await request(edit,'visitor@example.invalid',input)).status,403)
assert.equal((await request(edit,alternate,input,'https://other.invalid')).status,403)
console.log('All three sign-ins, isolated recovery slots and rejected requests verified')

// Exercise each real page with independent in-memory storage for each additional editor.
const pages=['/','/about/','/contact/','/faq/','/privacy-policy/','/services/','/services/case-screening/','/services/emergency-medicine-expert-reports/','/services/litigation-consulting/']
for(const user of [env.COPY_EDITOR,alternate.toUpperCase()]){
  store.clear()
  const reached=new Set(['/'])
  for(const route of pages){
    const path=route+'?edit=1'
    const html=await (await request(path,user)).text()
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
    const save=await request(path,user,{version:'',action:'save',changes:{[field]:value}})
    assert.equal(save.status,200,route)
    for(const peer of editors){
      const shared=await (await request(path,peer)).text()
      assert(shared.includes(value),route+' shared draft')
    }
    assert(!(await (await request(route)).text()).includes(value))
    const result=await request(path,user,{version:(await save.json()).version,action:'publish',changes:{}})
    assert.equal(result.status,200,route)
    const publicHtml=await (await request(route)).text()
    assert(publicHtml.includes(value),route)
    assert.doesNotMatch(publicHtml,/edit=1|data-edit-key|Page editor|copy-recovery:|modelContext|registerTool|toolname=/i,route)
    for(const peer of editors){
      assert((await (await request(path,peer)).text()).includes(value),route+' shared publication')
      assert.equal(await (await request(route,peer)).text(),publicHtml,route+' normal view')
    }
  }
  assert.deepEqual(reached,new Set(pages))
}
console.log('All nine pages passed navigation, draft, permissions and publication checks')
store.clear()
const draftList='/?edit=1&drafts=1'
assert.equal((await request(draftList,'visitor@example.invalid')).status,403)
const receipt=await (await request(edit,env.COPY_EDITOR,input)).json()
assert.deepEqual(receipt,{version:'1',verified:true,action:'save',draft:true})
for(const user of editors)assert.deepEqual(await (await request(draftList,user)).json(),['/'])
assert.equal((await request(draftList,alternate,undefined,url,false)).status,403)
assert.deepEqual(await snapshot(),{})
const clear=await request(edit,owner,{version:'1',action:'save',changes:{[key]:''}})
assert.equal(clear.status,200)
const originalPut=env.BUCKET.put
env.BUCKET.put=async()=>({etag:'3'})
assert.equal((await request(edit,env.COPY_EDITOR,{version:'2',action:'publish',changes:{}})).status,503)
env.BUCKET.put=originalPut
assert.deepEqual(await snapshot(),{})
console.log('Verified draft list privacy, empty field edits and detection of failed persistence')

// Older linked answers may include removed links and leftover punctuation.
store.clear()
const faqPath='/faq/?edit=1'
const feeService='/services/emergency-medicine-expert-reports/'
const oldFee={'0fbeaa7ffd1503511c-1':'Test fee question?','07b6f32b94d359d8b5-1':'Original hourly rate.',
  'f648eb7220471f0f6a-1':'to request details.\u00a0','8f3379fa39c04209a4-1':'','119840423f6d4e277b-1':'.'}
const write=async(path,version,changes,action='publish')=>{
  const result=await request(path,env.COPY_EDITOR,{version,changes,action})
  assert.equal(result.status,200)
  const r=await result.json()
  assert(r.verified)
  return r.version
}
const read=async path=>(await request(path)).text()
// Simulate saved copy from before the profile link was retired.
store.set('copy/v1/faq/page.json',{etag:'1',json:()=>({live:{...oldFee},draft:null})})
let rev='1'
assert.equal((await request('/assets/charlotte-crosbie-profile.pdf')).status,404)
for(const route of ['/faq/',feeService]){
  const html=await read(route)
  assert(html.includes('Test fee question?'))
  assert(html.includes('Original hourly rate.'))
  assert(html.includes('to request details.\u00a0</p>'))
  assert(!/profile\.pdf|service=cv/.test(html))
}
const form=await (await request(faqPath,env.COPY_EDITOR)).text()
const fields=[...form.matchAll(/<details id="[\w-]+"><summary><span data-edit-key="([^"]+)">.*?<\/summary><p><span data-edit-key="([^"]+)">/gs)]
assert.equal(fields.length,20)
const all=Object.fromEntries(fields.flatMap(([,q,a],i)=>[[q,'Review Q '+i],[a,'Review A '+i+' <script>alert("x")</script>']]))
rev=await write(faqPath,rev,all,'save')
assert((await read(feeService)).includes('Test fee question?'))
assert.equal((await request(faqPath,owner,{action:'publish',version:'1',changes:{}})).status,409)
rev=await write(faqPath,rev,{})
const html=await read('/faq/')
assert(!html.includes('<script>alert('))
const schema=JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1])
const main=schema['@graph'].find(x=>x['@type']?.includes('FAQPage')).mainEntity
assert.equal(main.length,20)
for(const [i,entry] of main.entries()){
  assert.equal(entry.name,'Review Q '+i)
  assert.equal(entry.acceptedAnswer.text,all[fields[i][2]])
}
assert.equal((await Promise.all(pages.slice(-3).map(read))).join('').match(/<summary>Review Q /g).length,13)
await write(feeService+'?edit=1','',{'answer-fees':'Local service edit'})
await write(faqPath,rev,{'answer-fees':'New general wording'})
assert((await read(feeService)).includes('Local service edit'))
assert((await read('/faq/')).includes('New general wording'))
console.log('FAQ migration, stale edits, structured data, publishing, shared copies and local overrides passed')

store.clear()
// Restore the three hidden pairs in test storage, then exercise hiding
// and restoring rows without changing the 20 editor slots.
const baseline=await read('/faq/')
assert.equal((baseline.match(/<details\b/g)||[]).length,17)
const restored={}
for(const index of [13,17,19]){
  restored[fields[index][1]]='Test question '+index
  restored[fields[index][2]]='Test answer '+index
}
const restoredVersion=await write(faqPath,'',restored)
const cleared={}
for(const index of [13,17]){
  cleared[fields[index][1]]=''
  cleared[fields[index][2]]=String.fromCharCode(32,8203,32)
}
const draftRev=await write(faqPath,restoredVersion,cleared,'save')
const countRows=s=>(s.match(/<details\b/g)||[]).length
assert.equal(countRows(await read('/faq/')),20)
const hiddenRev=await write(faqPath,draftRev,{})
const reduced=await read('/faq/')
assert.equal(countRows(reduced),18)
assert.equal(countRows(await read(feeService)),3)
assert.equal(countRows(await (await request(faqPath,owner)).text()),20)
assert(reduced.includes('id="records-location"'))
const json=JSON.parse(reduced.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1])
const questions=json['@graph'].find(x=>x['@type']?.includes('FAQPage')).mainEntity
assert.equal(questions.length,18)
assert(questions.every(item=>item.name.trim()&&item.acceptedAnswer.text.trim()))
const partial=await write(faqPath,hiddenRev,{[fields[13][1]]:'Restored?'})
assert.equal(countRows(await read('/faq/')),18)
await write(faqPath,partial,{[fields[13][2]]:'Yes.'})
assert.equal(countRows(await read('/faq/')),19)
assert.equal(countRows(await read(feeService)),4)
console.log('Hidden rows, draft isolation, editor slots, structured data and restoration passed')
for(const path of ['/resources','/resources/','/resources/index.html','/resources/?edit=1']){
  assert.equal((await request(path,owner)).status,404)
}
for(const path of [...pages,'/sitemap.xml']){
  assert(!(await read(path)).includes('/resources/'))
  assert(!(await (await request(path+'?edit=1',owner)).text()).includes('/resources/'))
}
store.clear()
store.set('copy/v1/faq/page.json',{etag:'1',json:()=>({live:{[fields[19][1]]:'Records?', '40ba71326f5f24d4d9-1':'Saved records answer.'},draft:null})})
assert((await read('/faq/')).includes('Saved records answer.'))
assert.equal((await snapshot())['/faq/']['answer-records'],'Saved records answer.')
console.log('Retired routes, links, editor, sitemap and records answer verified')

// A public checkout, unavailable storage and restored published data
// must all serve identical copy, including shared FAQ answers and metadata.
import {publishedCopy} from './published-copy.mjs'
store.clear()
const offline={BUCKET:{get:async()=>{throw Error('offline')}}}
for(const [route,live] of Object.entries(publishedCopy)){
  store.set('copy/v1'+route+'page.json',{etag:'1',json:()=>({live:{...live},draft:null})})
}
assert.deepEqual(await snapshot(),publishedCopy)
for(const route of pages){
  const expected=fs.readFileSync('dist'+route+'index.html','utf8')
  assert.equal(await read(route),expected,route+' with live overrides')
  const fallback=await worker.fetch(new Request(url+route),offline)
  assert.equal(await fallback.text(),expected,route+' without storage')
}
console.log('Published copy matches the repository on all nine pages, with and without hosted storage')

const apex=await worker.fetch(new Request('https://crosbiemedicolegal.com/contact/?service=expert'),env)
assert.equal(apex.status,301)
assert.equal(apex.headers.get('location'),'https://www.crosbiemedicolegal.com/contact/?service=expert')
assert.equal((await worker.fetch(new Request(apex.headers.get('location')),env)).status,200)
console.log('Verified apex redirects to www with the same path and query')
