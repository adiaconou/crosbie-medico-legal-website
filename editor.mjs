const host=document.createElement('div')
document.body.append(host)
const panel=host.attachShadow({mode:'open'})
panel.innerHTML='<style>'+
':host{position:fixed;bottom:12px;left:50%;transform:translateX(-50%);width:max-content;max-width:96vw;z-index:9999;font:14px/1.35 system-ui;color:#fff}div{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:6px;padding:10px;background:#102d3b;border:1px solid #70858e;box-shadow:0 5px 24px #0003;border-radius:14px}button,select,a{font:inherit;color:white;text-decoration:none;border:1px solid #78909c;border-radius:7px;background:#153848;padding:9px;cursor:pointer}select{max-width:225px}button:hover,a:hover{background:#275569}button:disabled{opacity:.48;cursor:default}#publish{background:#efd496;color:#102d3b;font-weight:bold}output{width:100%;text-align:center;padding:1px 4px 4px;color:#f6e6bf} @media(max-width:600px){button,select,a{padding:8px;font-size:13px}select{max-width:46vw}}@media print{:host{display:none}}</style>'+
'<div role="region" aria-label="Page editor"><output aria-live="polite"></output><label for="page">Edit page</label><select id="page" aria-label="Page"></select><button id="preview">Preview</button><button id="discard">Discard</button><button id="save">Save draft</button><button id="publish">Publish page</button><button id="cancel" hidden>Cancel</button><a>Exit</a></div>'
const $=s=>panel.querySelector(s),status=$('output'),select=$('select')
$('a').href=initial.route
for(const path of initial.routes){
  const name=path==='/'?'Home':path==='/faq/'?'FAQ':path.split('/').at(-2).replaceAll('-',' ')
  select.add(new Option(name[0].toUpperCase()+name.slice(1),path,false,path===initial.route))
}
select.onchange=()=>{const path=select.value;select.value=initial.route;location.assign(path+'?edit=1')}
const style=document.createElement('style')
style.textContent='body{padding-bottom:180px!important} [data-edit-key][contenteditable]{cursor:text!important;outline:1px dashed #af904b99;outline-offset:2px;scroll-margin-block:25vh;overflow-wrap:anywhere} [data-edit-key][contenteditable]:focus{outline:2px solid #b68e39;background:#dcb34b24} [data-edit-key][contenteditable]:empty{display:inline-block;min-width:2em;min-height:1em}'
document.head.append(style)
const nodes=[...document.querySelectorAll('[data-edit-key]')]
const baseline=new Map(nodes.map(n=>[n,n.textContent]))
let preview=false,busy=false,dirty=false,pending=''
const recoveryKey='copy-recovery:'+initial.slot+':'+initial.route
const endpoint=initial.route+'?edit=1'
function backup(){
  try{
    if(dirty)sessionStorage.setItem(recoveryKey,JSON.stringify({version:initial.version,changes:edits()}))
    else sessionStorage.removeItem(recoveryKey)
  }catch{}
}
const pageLabels=[...select.options].map(o=>o.text)
const draftPages=new Set()
function labels(){
  for(const [i,o] of [...select.options].entries()){
    o.text=pageLabels[i]+((o.value===initial.route?initial.draft:draftPages.has(o.value))?' (draft)':'')
  }
}
labels()
fetch(endpoint+'&drafts=1',{cache:'no-store'}).then(r=>r.json()).then(paths=>{
  for(const path of paths)draftPages.add(path)
  labels()
}).catch(()=>{})
const faqForms=[]
function setupFAQ(){
  if(!document.querySelector('main details summary [data-edit-key]'))return
  style.textContent+='main .faq-fields{display:grid;gap:14px;padding:20px 0;border-top:1px solid var(--line);scroll-margin-top:100px}main .faq-fields label{display:grid;gap:5px;font-size:14px;font-weight:700}main .faq-fields textarea{display:block;width:100%;font:400 17px/1.5 system-ui;color:inherit;background:transparent;resize:vertical;min-height:52px;padding:10px;border:1px solid #95845e;border-radius:6px;scroll-margin-block:25vh}main .faq-fields small{font-size:14px}main .faq-fields[hidden],main details[hidden]{display:none!important}'
  for(const [i,detail] of [...document.querySelectorAll('main details')].entries()){
    const question=detail.querySelector('summary [data-edit-key]')
    const answer=detail.querySelector('p [data-edit-key]')
    if(!question||!answer)continue
    const box=document.createElement('div')
    box.className='faq-fields'
    if(initial.route!=='/faq/'&&i===0){
      const note=document.createElement('small')
      note.textContent='Changes here apply only to this service. '
      const shared=document.createElement('a')
      shared.href='/faq/?edit=1'
      shared.textContent='Edit the shared FAQ'
      note.append(shared)
      box.append(note)
    }
    const fields=[]
    for(const [node,title] of [[question,'Question'],[answer,'Answer']]){
      const label=document.createElement('label')
      label.textContent=title+' '+(i+1)
      const field=document.createElement('textarea')
      field.rows=title==='Question'?1:3
      field.maxLength=5000
      field.value=node.textContent
      const links=[...node.querySelectorAll('a')].map(a=>a.cloneNode(true))
      const resize=()=>{field.style.height='auto';field.style.height=(field.scrollHeight+4)+'px'}
      const update=()=>{
        let tail=field.value.replace(/[\r\n]+/g,' ')
        node.replaceChildren()
        for(const link of links){
          const at=tail.indexOf(link.textContent)
          if(at<0||!link.textContent)continue
          node.append(tail.slice(0,at),link.cloneNode(true))
          tail=tail.slice(at+link.textContent.length)
        }
        node.append(tail)
        resize()
      }
      field.oninput=()=>{update();pending='';refresh();backup()}
      label.append(field)
      box.append(label)
      if(links.length){
        const hint=document.createElement('small')
        hint.textContent='Keep these words to retain their links: '+links.map(a=>a.textContent).join(' · ')
        box.append(hint)
      }
      fields.push({node,field,resize,update})
    }
    detail.before(box)
    const id=detail.id||'related-'+(i+1)
    faqForms.push({detail,box,id,fields})
  }
}
function showFAQ(){
  for(const {detail,box,id,fields} of faqForms){
    const incomplete=fields.some(({field})=>!field.value.replace(/[\s\u200b-\u200d\ufeff]/g,''))
    detail.hidden=!preview||incomplete
    if(box.hidden!==preview||box.id!==id&&!preview){
      box.hidden=preview
      detail.id=preview?id:''
      box.id=preview?'':id
      if(!preview)for(const f of fields)f.resize()
    }
    for(const {field} of fields){
      field.readOnly=busy
      field.placeholder='Hidden until both question and answer are filled in'
    }
  }
}
function edits(){return Object.fromEntries(nodes.filter(n=>baseline.get(n)!==n.textContent).map(n=>[n.dataset.editKey,n.textContent]))}
function refresh(message){
  showFAQ()
  dirty=!!Object.keys(edits()).length
  for(const n of nodes){
    if(preview||busy||n.closest('details[hidden]'))n.removeAttribute('contenteditable')
    else if(!n.isContentEditable){
      try{n.contentEditable='plaintext-only'}catch{n.contentEditable='true'}
    }
  }
  $('#publish').textContent=pending==='publish'?'Confirm publish':'Publish page'
  $('#discard').textContent=pending==='discard'?'Confirm discard':'Discard'
  $('#cancel').hidden=!pending
  $('#preview').textContent=preview?'Edit text':'Preview'
  $('#preview').disabled=select.disabled=busy
  $('#save').disabled=busy||!dirty
  $('#publish').disabled=$('#discard').disabled=busy||(!dirty&&!initial.draft)
  status.textContent=message||(preview?'Preview · ': 'Click outlined text to edit · ')+(dirty?'Unsaved changes':initial.draft?'Draft saved. Publish page to make it public.':'Published copy')
}
for(const n of nodes){
  n.oninput=()=>{pending='';refresh();backup()}
  n.onpaste=e=>{
    e.preventDefault()
    document.execCommand('insertText',false,e.clipboardData.getData('text/plain').replace(/[\r\n]+/g,' '))
  }
  n.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();n.blur()}}
  n.ondrop=e=>e.preventDefault()
}
// In editor mode the Contact destination is a page, not the public inquiry dialog.
for(const link of document.querySelectorAll('a[href^="/contact/"]')){
  link.removeAttribute('aria-haspopup')
  link.addEventListener('click',e=>e.stopPropagation())
}
for(const answer of document.querySelectorAll('main details')){
  if(answer.querySelector('[data-edit-key]'))answer.open=true
}
document.addEventListener('click',e=>{
  if(!preview&&e.target.closest('[data-edit-key]')){e.preventDefault();e.stopImmediatePropagation()}
},true)
window.addEventListener('beforeunload',e=>{if(dirty||busy){e.preventDefault();e.returnValue=true}})
async function submit(action){
  if(busy)return
  if(action!=='save'&&pending!==action){
    pending=action
    return refresh(action==='publish'?'Publish all edits on this page for everyone?':'Discard the shared draft and your changes on this page?')
  }
  pending=''
  for(const group of faqForms)for(const f of group.fields)if(f.field.value!==f.node.textContent)f.update()
  const changes=edits()
  if(action!=='discard'){
    const long=nodes.find(n=>n.textContent.length>5000&&baseline.get(n)!==n.textContent)
    if(long){
      long.scrollIntoView({block:'center'})
      return refresh('Shorten this section to 5,000 characters or fewer.')
    }
  }
  backup()
  busy=true;refresh(action==='publish'?'Publishing…':'Saving…')
  try{
    const result=await fetch(endpoint,{method:'POST',cache:'no-store',signal:AbortSignal.timeout(20000),headers:{'Content-Type':'application/json','X-Copy-Edit':'1'},body:JSON.stringify({changes,action,version:initial.version})})
    if(!result.ok){
      const messages={409:'Another save exists. Keep this tab open and compare with a new editor tab.',403:'Sign in at /edit/ in a new tab, then retry here.',413:'Too much text for one save. Save smaller changes.'}
      busy=false
      return refresh(messages[result.status]||'Save unconfirmed. Keep this tab open and retry.')
    }
    const receipt=await result.json()
    if(!receipt.verified||!receipt.version||receipt.action!==action)throw Error()
    initial.version=receipt.version
    initial.draft=receipt.draft
    labels()
    for(const n of nodes)baseline.set(n,n.textContent)
    busy=dirty=false
    backup()
    if(action==='discard')return location.reload()
    refresh(initial.draft?'Draft saved. Click Publish page to make it public.':'Published and verified. This page is live.')
  }catch{busy=false;refresh('Save unconfirmed. Keep this tab open and check your connection before retrying.')}
}
$('#cancel').onclick=()=>{pending='';refresh()}
$('#preview').onclick=()=>{pending='';preview=!preview;refresh()}
for(const action of ['discard','save','publish'])$('#'+action).onclick=()=>submit(action)
document.addEventListener('keydown',e=>{
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='s'){
    e.preventDefault()
    if(dirty&&!busy)submit('save')
  }
})
window.addEventListener('pageshow',e=>{if(e.persisted&&!dirty&&!busy)location.reload()})
refresh()
try{
  const copy=JSON.parse(sessionStorage.getItem(recoveryKey))
  if(copy&&copy.version===initial.version){
    for(const n of nodes){
      const value=copy.changes[n.dataset.editKey]
      if(typeof value==='string')n.textContent=value
    }
    refresh('Recovered unsaved edits in this tab. Save draft to keep them.')
  }else if(copy){
    const download=document.createElement('a')
    download.textContent='Review prior edits'
    download.download='unsaved-edits.txt'
    download.href=URL.createObjectURL(new Blob([Object.values(copy.changes).join('\n\n')],{type:'text/plain'}))
    panel.querySelector('div').append(download)
    refresh('The server copy changed. Review prior edits before editing further.')
  }
}catch{}

setupFAQ()
showFAQ()
for(const form of faqForms)for(const f of form.fields)f.node.removeAttribute('contenteditable')
if(faqForms.length&&location.hash)document.getElementById(location.hash.slice(1))?.scrollIntoView()
