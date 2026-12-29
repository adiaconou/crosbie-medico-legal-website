import fs from 'node:fs'
import {createHash} from 'node:crypto'
// Retain the existing editor keys for the fee question and the text after
// its contact link. Both are shared with the expert reports page.
const preservedKeys=new Map([
  ['summary:How are fees charged?', '0fbeaa7ffd1503511c'],
  ['p:to request an estimate.', 'f648eb7220471f0f6a']
])
const files={}, pages={}
for(const path of fs.readdirSync('dist',{recursive:true})){
  if(/^(server|\.openai)\//.test(path)||!fs.statSync('dist/'+path).isFile())continue
  const data=fs.readFileSync('dist/'+path)
  if(!path.endsWith('index.html')){files['/'+path]=data.toString('base64');continue}
  const keys=[], counts={}
  const html=data.toString().replace(/<main\b[^>]*>[\s\S]*?<\/main>/,main=>main.replace(
    /<(dialog|form|script|noscript|blockquote)\b[^>]*>[\s\S]*?<\/\1>|<(h[1-6]|p|summary|li|dt|dd|small|div(?= class="(?:eyebrow|availability)"))\b([^>]*)>([\s\S]*?)<\/\2>/g,
    (block,skip,tag,attrs,inner)=>{
      if(skip||/byline|privacy-note|delivery-|preview-label|group-label|contact-response/.test(attrs)||/<(button|input|select)\b/.test(inner))return block
      return block.replace(/>[^<>]+</g,chunk=>chunk.replace(/^>(\s*)(.*?)(\s*)<$/s,(all,left,value,right)=>{
        if(!/[\p{L}\p{N}]/u.test(value)||/@/.test(value))return all
        const field=tag+':'+value
        const hash=preservedKeys.get(field)??createHash('sha256').update(field).digest('hex').slice(0,18)
        const key=hash+'-'+(counts[hash]=(counts[hash]||0)+1)
        keys.push(key)
        return '>'+left+'<!--copy:'+key+'-->'+value+'<!--endcopy-->'+right+'<'
      }))
    }))
  let template=html
  if(path==='faq/index.html'){
    const id=html.match(/<details id="records"><summary>.*?<\/summary><p><!--copy:([\w-]+)-->/s)[1]
    template=html.replace('<!--copy:'+id+'-->','<!--copy:answer-records-->')
    keys[keys.indexOf(id)]='answer-records'
  }
  pages['/'+path.slice(0,-10)]={html:template,keys,answers:{},related:[]}
}
// Map repeated service questions to the FAQ by their original question key.
// Preserve the original per-page keys and URL targets.
const questions=new Map()
function entries(page){
  return [...page.html.matchAll(/<details(?: id="([\w-]+)")?><summary><!--copy:([\w-]+)-->.*?<\/summary><p>(.*?)<\/p><\/details>/gs)]
}
function parts(body){return [...body.matchAll(/<!--copy:([\w-]+)-->/g)].map(m=>m[1])}
for(const [,id,q,body] of entries(pages['/faq/']))questions.set(q,{id,fields:parts(body)})
for(const [route,page] of Object.entries(pages)){
  for(const [,id,q,body] of entries(page)){
    const source=questions.get(q)
    if(!source)continue
    const key='answer-'+source.id, fields=parts(body)
    if(fields.length!==source.fields.length)throw Error('Check FAQ mapping '+q)
    if(body.includes('<a ')){
      page.answers[key]=fields
      page.keys.push(key)
    }
    if(!id)page.related.push({q,key,fields,from:source.fields})
  }
}
const client=fs.readFileSync('editor.mjs','utf8')
fs.mkdirSync('dist/server',{recursive:true})
fs.mkdirSync('dist/.openai',{recursive:true})
fs.copyFileSync('.openai/hosting.json','dist/.openai/hosting.json')
fs.writeFileSync('dist/server/index.js','const {files,pages,client}='+JSON.stringify({files,pages,client})+';\n'+fs.readFileSync('copy-worker.mjs','utf8'))
