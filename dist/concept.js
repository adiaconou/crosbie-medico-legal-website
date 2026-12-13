// Keep the complete original testimonials readable even without scripting.
const reader=document.getElementById('comment-reader');
if(typeof reader.showModal==='function'){
  const body=reader.querySelector('.reader-content');
  for(const article of document.querySelectorAll('.comments-list article')){
    const opener=article.querySelector('.read-comment');
    const full=article.querySelector('.comment-full');
    opener.addEventListener('click',()=>{
      reader.querySelector('#reader-name').textContent=article.querySelector('h3').textContent;
      reader.querySelector('#reader-role').textContent=article.querySelector('.byline').textContent;
      body.querySelector('blockquote').textContent=full.textContent;
      reader.showModal();
      body.scrollTop=0;
    });
    full.hidden=true;
    article.querySelector('.comment-short').hidden=false;
    opener.hidden=false;
  }
  reader.querySelector('#reader-close').addEventListener('click',()=>reader.close());
  reader.addEventListener('click',event=>{
    if(event.target!==reader)return;
    const bounds=reader.getBoundingClientRect();
    if(event.clientX<bounds.left||event.clientX>bounds.right||event.clientY<bounds.top||event.clientY>bounds.bottom)reader.close();
  });
  window.addEventListener('pagehide',()=>{if(reader.open)reader.close()});
}
