const host=document.createElement('div')
document.body.append(host)
const panel=host.attachShadow({mode:'open'})
panel.innerHTML='<style>'+
':host{position:fixed;bottom:12px;left:50%;transform:translateX(-50%);width:max-content;max-width:96vw;z-index:9999;font:14px/1.35 system-ui;color:#fff}div{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:6px;padding:10px;background:#102d3b;border:1px solid #70858e;box-shadow:0 5px 24px #0003;border-radius:14px}button,select,a{font:inherit;color:white;text-decoration:none;border:1px solid #78909c;border-radius:7px;background:#153848;padding:9px;cursor:pointer}select{max-width:180px}button:hover,a:hover{background:#275569}button:disabled{opacity:.48;cursor:default}button:last-of-type{background:#efd496;color:#102d3b;font-weight:bold}output{width:100%;text-align:center;padding:1px 4px 4px;color:#f6e6bf} @media(max-width:600px){button,select,a{padding:8px;font-size:13px}select{max-width:46vw}}@media print{:host{display:none}}</style>'+
'<div role="region" aria-label="Page editor"><output aria-live="polite"></output><label for="page">Edit page</label><select id="page" aria-label="Page"></select><button id="preview">Preview</button><button id="discard">Discard</button><button id="save">Save draft</button><button id="publish">Publish</button><a>Exit</a></div>'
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
let preview=false,busy=false,dirty=false
function edits(){return Object.fromEntries(nodes.filter(n=>baseline.get(n)!==n.textContent).map(n=>[n.dataset.editKey,n.textContent]))}
function refresh(message){
  dirty=!!Object.keys(edits()).length
  for(const n of nodes){
    if(preview||busy)n.removeAttribute('contenteditable')
    else if(!n.isContentEditable)n.contentEditable='plaintext-only'
  }
  $('#preview').textContent=preview?'Edit text':'Preview'
  $('#preview').disabled=select.disabled=busy
  $('#save').disabled=busy||!dirty
  $('#publish').disabled=$('#discard').disabled=busy||(!dirty&&!initial.draft)
  status.textContent=message||(preview?'Preview · ': 'Click outlined text to edit · ')+(dirty?'Unsaved changes':initial.draft?'Shared draft':'Published copy')
}
for(const n of nodes){
  n.oninput=()=>refresh()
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
  if(action==='discard'&&!confirm('Discard all draft changes on this page and restore the published copy?'))return
  if(action==='publish'&&!confirm('Publish these changes on this page for all visitors?'))return
  const changes=edits()
  if(action!=='discard'&&Object.values(changes).some(v=>!v.trim()||v.length>5000))return refresh('Each outlined section needs 1–5,000 characters.')
  busy=true;refresh('Saving…')
  try{
    const result=await fetch(initial.route+'?edit=1',{method:'POST',headers:{'Content-Type':'application/json','X-Copy-Edit':'1'},body:JSON.stringify({changes,action,version:initial.version})})
    if(!result.ok)throw Error(result.status===409?'Newer edits exist. Copy your changes before reloading.':result.status===403?'Sign in again in another tab, then retry.':'Could not save. Please retry.')
    initial.version=(await result.json()).version
    initial.draft=action==='save'
    for(const n of nodes)baseline.set(n,n.textContent)
    busy=false
    if(action==='discard')return location.reload()
    refresh(initial.draft?'Draft saved · Visible to both editors':'Published · This page is live')
  }catch(error){busy=false;refresh(error.message)}
}
$('#preview').onclick=()=>{preview=!preview;refresh()}
for(const action of ['discard','save','publish'])$('#'+action).onclick=()=>submit(action)
refresh()
