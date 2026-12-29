// The static site and the hosted editor share this renderer. Keep it self-contained
// so the Worker can include it in its single-file build without any Node imports.
export function renderPage(pages,route,edits={},faqEdits={},editing=false){
  function resolve(page,overrides){
    const values={...page.defaults,...overrides}
    // A stored fragment from an older editor takes precedence over the
    // snapshot's full answer unless the editor also saved a full answer.
    for(const [key,parts] of Object.entries(page.answers)){
      if(!Object.hasOwn(overrides,key)&&parts.some(k=>Object.hasOwn(overrides,k)))delete values[key]
    }
    return values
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
  const page=pages[route]
  const values=resolve(page,edits)
  if(page.related.length){
    const shared=resolve(pages['/faq/'],faqEdits)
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
  return html
}
