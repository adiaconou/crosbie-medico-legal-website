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
