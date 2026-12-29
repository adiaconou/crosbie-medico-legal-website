const types={js:'text/javascript',css:'text/css',pdf:'application/pdf',jpg:'image/jpeg',webp:'image/webp',png:'image/png',svg:'image/svg+xml',woff:'font/woff',xml:'application/xml',txt:'text/plain'}
function send(body,status=200,type='text/plain; charset=utf-8',extra={}){
  return new Response(body,{status,headers:{'Content-Type':type,'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff',...extra}})
}
function escape(s){return s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')}
function render(page,values,editing){
  let html=page.html.replace(/<!--copy:([\w-]+)-->(.*?)<!--endcopy-->/gs,(_,key,base)=>{
    const value=Object.hasOwn(values,key)?escape(values[key]):base
    return editing?'<span data-edit-key="'+key+'">'+value+'</span>':value
  })
  if(!Object.keys(page.answers).length)return html
  let n=0
  return html.replace(/(<details(?: id="([\w-]+)")?><summary>.*?<\/summary><p>)(.*?)(<\/p><\/details>)/gs,(_,start,id,body,end)=>{
    const key=id?'answer-'+id:page.related[n++]?.key
    if(!page.answers[key])return start+body+end
    // Resolve previous fragment edits first, then reuse only trusted template links.
    body=body.replace(/<span data-edit-key="[\w-]+">|<\/span>/g,'')
    // Older edits could leave an empty link and a stranded second full stop.
    body=body.replace(/([.!?])[\s\u00a0]*<a [^>]+><\/a>\s*\.$/,'$1').replace(/<a [^>]+><\/a>/g,'')
    if(Object.hasOwn(values,key)){
      let rest=escape(values[key]),out=''
      for(const [link,label] of body.matchAll(/<a [^>]+>(.*?)<\/a>/gs)){
        if(!label)continue
        const at=rest.indexOf(label)
        if(at<0)continue
        out+=rest.slice(0,at)+link
        rest=rest.slice(at+label.length)
      }
      body=out+rest
    }
    return start+(editing?'<span data-edit-key="'+key+'">'+body+'</span>':body)+end
  })
}
// Read the original records paragraph when the editor has no full-answer override.
function normalizeCopy(route,values){
  if(route==='/faq/'&&values&&Object.hasOwn(values,'40ba71326f5f24d4d9-1')){
    values['answer-records']??=values['40ba71326f5f24d4d9-1']
  }
  return values
}
export default {async fetch(req,env){
  const url=new URL(req.url), path=url.pathname
  const read=['GET','HEAD'].includes(req.method)
  const email=req.headers.get('oai-authenticated-user-email')?.toLowerCase()
  const editorIndex=[env.COPY_OWNER,env.COPY_EDITOR,env.COPY_EDITOR_ALT].findIndex(value=>value&&value.toLowerCase()===email)
  const canEdit=editorIndex>=0 && !!req.headers.get('oai-authenticated-user-id')
  if(read&&path==='/published-copy.json'){
    const published={}
    await Promise.all(Object.entries(pages).map(async ([route,page])=>{
      if(!page.keys.length)return
      const record=await env.BUCKET.get('copy/v1'+route+'page.json')
      if(!record)return
      const {live}=await record.json()
      normalizeCopy(route,live)
      const visible=Object.fromEntries(page.keys.filter(k=>Object.hasOwn(live,k)).map(k=>[k,live[k]]))
      for(const [key,parts] of Object.entries(page.answers)){
        if(Object.hasOwn(visible,key))for(const part of parts)delete visible[part]
      }
      if(Object.keys(visible).length)published[route]=visible
    }))
    return send(JSON.stringify(published,null,2),200,'application/json',{'X-Robots-Tag':'noindex'})
  }
  if(path==='/edit'||path==='/edit/'){
    if(!canEdit&&req.headers.has('oai-authenticated-user-id'))return send('This account does not have editing access.',403)
    return send(null,302,undefined,{Location:canEdit?'/?edit=1':'/signin-with-chatgpt?return_to=%2Fedit%2F'})
  }
  if(read&&Object.hasOwn(files,path)){
    return send(Uint8Array.from(atob(files[path]),c=>c.charCodeAt(0)),200,types[path.split('.').pop()],{'Cache-Control':'public, max-age=600'})
  }
  const route=path.replace(/index\.html$/,'')
  if(!Object.hasOwn(pages,route)){
    if(Object.hasOwn(pages,route+'/'))return send(null,301,undefined,{Location:route+'/'+url.search})
    return send('Page not found',404)
  }
  const page=pages[route], editing=url.searchParams.get('edit')==='1'
  if((editing||!read)&&!canEdit)return send('Sign in at /edit/ with an authorized account.',403)
  if(!read&&(!editing||req.method!=='POST'||req.headers.get('origin')!==url.origin||req.headers.get('content-type')!=='application/json'||req.headers.get('x-copy-edit')!=='1'))return send('Invalid request',403)
  if(!page.keys.length)return send(page.html,200,'text/html; charset=utf-8')
  if(read&&editing&&url.searchParams.has('drafts')){
    const drafts=[]
    await Promise.all(Object.entries(pages).map(async ([path,p])=>{
      if(!p.keys.length)return
      const obj=await env.BUCKET.get('copy/v1'+path+'page.json')
      if(obj&&(await obj.json()).draft)drafts.push(path)
    }))
    return send(JSON.stringify(drafts),200,'application/json')
  }
  const key='copy/v1'+route+'page.json'
  let record
  try{record=await env.BUCKET.get(key)}catch{
    if(editing)return send('Storage unavailable. Please retry.',503)
    return send(render(page,{},false),200,'text/html; charset=utf-8')
  }
  const state=record?await record.json():{live:{},draft:null}
  const version=record?.etag||''
  if(!read){
    if(Number(req.headers.get('content-length'))>200000)return send('Page too large',413)
    const data=await req.json().catch(()=>null)
    if(!data||!['save','publish','discard'].includes(data.action))return send('Invalid edit',400)
    if(data.version!==version)return send('This page changed in another tab. Reload before editing.',409)
    if(data.action==='discard')state.draft=null
    else{
      if(!data.changes||typeof data.changes!=='object'||Array.isArray(data.changes))return send('Invalid changes',400)
      const next={...state.draft||state.live}
      for(const [k,v] of Object.entries(data.changes)){
        if(!page.keys.includes(k)||typeof v!=='string'||v.length>5000)return send('Check the edited section and its length.',400)
        next[k]=v
      }
      if(data.action==='save')state.draft=next
      else {state.live=next;state.draft=null}
    }
    try{
    const saved=await env.BUCKET.put(key,JSON.stringify(state),{onlyIf:version?{etagMatches:version}:{etagDoesNotMatch:'*'}})
    if(!saved)return send('Another edit was saved. Reload this page.',409)
    const check=await env.BUCKET.get(key)
    if(!check||check.etag!==saved.etag||JSON.stringify(await check.json())!==JSON.stringify(state)){
      return send('Could not verify saved text.',503)
    }
    console.info('Verified editor action',route,data.action)
    return send(JSON.stringify({version:saved.etag,verified:true,action:data.action,draft:!!state.draft}),200,'application/json')
    }catch{
      console.error('Editor storage failure',route,data.action)
      return send('Could not verify saved text.',503)
    }
  }
  const values={...normalizeCopy(route,editing&&state.draft?state.draft:state.live)}
  if(page.related.length){
    const faq=await env.BUCKET.get('copy/v1/faq/page.json')
    const shared=faq?(await faq.json()).live:{}
    for(const {q,key,fields,from} of page.related){
      if(!Object.hasOwn(values,q)&&Object.hasOwn(shared,q))values[q]=shared[q]
      if([key,...fields].some(k=>Object.hasOwn(values,k)))continue
      if(Object.hasOwn(shared,key))values[key]=shared[key]
      for(const [i,k] of from.entries())if(Object.hasOwn(shared,k))values[fields[i]]=shared[k]
    }
  }
  let html=render(page,values,editing)
  // Filter after applying saved text and inherited answers. Keep fragment
  // targets for existing links, without a disclosure button or a blank row.
  if(!editing&&html.includes('<details')){
    const present=s=>s.replace(/<[^>]*>|&nbsp;|[\s\u200b-\u200d\ufeff]/gi,'').length>0
    html=html.replace(/<details(?: id="([\w-]+)")?><summary>(.*?)<\/summary><p>(.*?)<\/p><\/details>/gs,
      (row,id,q,a)=>present(q)&&present(a)?row:(id?'<span id="'+id+'" aria-hidden="true"></span>':''))
  }
  if(route==='/faq/'&&Object.keys(values).length&&!editing){
    const plain=s=>s.replace(/<[^>]*>/g,'').replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&amp;','&')
    const items=[...html.matchAll(/<details id="[\w-]+"><summary>(.*?)<\/summary><p>(.*?)<\/p><\/details>/gs)]
    html=html.replace(/<script type="application\/ld\+json">(.*?)<\/script>/s,(all,raw)=>{
      const graph=JSON.parse(raw)
      const entity=graph['@graph'].find(x=>x['@type']?.includes('FAQPage'))
      if(!entity)return all
      entity.mainEntity=entity.mainEntity.slice(0,items.length)
      items.forEach(([,q,a],i)=>{
        entity.mainEntity[i].name=plain(q)
        entity.mainEntity[i].acceptedAnswer.text=plain(a)
      })
      return '<script type="application/ld+json">'+JSON.stringify(graph).replaceAll('<','\\u003c')+'</script>'
    })
  }
  if(editing){
    const routes=Object.keys(pages).filter(p=>pages[p].keys.length)
    // Preserve editor mode across the normal menus, deep links and new tabs.
    html=html.replace(/(<a\b[^>]*?\bhref=")(\/[^"]*)"/gi,(match,prefix,href)=>{
      const dest=new URL(href.replaceAll('&amp;','&'),url)
      if(dest.origin!==url.origin||!routes.includes(dest.pathname))return match
      dest.searchParams.set('edit','1')
      return prefix+(dest.pathname+dest.search+dest.hash).replaceAll('&','&amp;')+'"'
    })
    html=html.replace('</body>',()=>'<script type="module">const initial='+JSON.stringify({version,draft:!!state.draft,routes,route,slot:'abc'[editorIndex]})+';\n'+client+'</script></body>')
  }
  return send(html,200,'text/html; charset=utf-8',editing?{'X-Robots-Tag':'noindex, nofollow','Content-Security-Policy':"frame-ancestors 'none'"}:{})
}}
