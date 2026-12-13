import {resolveQuestion,selectTopic,followUps} from './guide-topics.js?v=4';

const get=id=>document.getElementById(id);
const guide=get('guide');
const openGuide=get('guide-open');
const input=get('guide-input');
const suggestions=get('guide-suggest');
const extra=get('guide-extra');
const container=guide.querySelector('.guide-body');
const action=get('guide-contact');
const home=guide.dataset.home.split(' ');
const page={service:guide.dataset.service};
const template=id=>get('response-'+id);
const labels={screening:'Case screening',expert:'Expert reports',consulting:'Litigation consulting'};
const history=[];
let active=page;
const rowFor=id=>get('question-'+id);
const panelFor=id=>get('answer-'+id);

// Only approved topic names go into the list. Keep existing rows and their focus
// targets in place, including when someone types a follow-up.
function addRow(id,list){
  if(!rowFor(id))list.append(template(id).content.cloneNode(true));
  return rowFor(id);
}
function updateControls(){
  const {id}=active;
  get('guide-back').hidden=!history.length;
  get('guide-more').hidden=!extra.childElementCount;
  input.placeholder=id?'Ask a follow-up…':'Type your question…';
  input.setAttribute('aria-label',id?'Ask a follow-up':'Your question');
}
function collapse(){
  if(!active.id)return;
  rowFor(active.id).setAttribute('aria-expanded','false');
  panelFor(active.id).hidden=true;
  active=page;
}
function revealRow(button){
  // Scroll only the answer area, and only as far as necessary. If an answer
  // exceeds the viewport, keep its question and first line together.
  const region=container.getBoundingClientRect();
  const row=button.parentElement.getBoundingClientRect();
  const top=row.top-region.top-3;
  const bottom=row.bottom-region.bottom+3;
  if(top<0||bottom>0)container.scrollTop+=Math.min(top,Math.max(0,bottom));
}
function expand(item,{back=false,typed=false}={}){
  const {id,service}=item;
  const previous=active;
  if(!back&&previous.id&&previous.id!==id){
    history.push(previous);
    if(history.length>12)history.shift();
  }
  const button=addRow(id,extra);
  const panel=panelFor(id);
  collapse();
  active=item;
  const contents=template(id).content.querySelector('.guide-answer').cloneNode(true);
  if(labels[service] && ['scope','fees','timing','availability','cv','terms','first'].includes(id)){
    const detail=get('specific-'+service).content.querySelector('[data-for="'+id+'"]');
    if(detail)contents.querySelector('p').replaceWith(detail.cloneNode(true));
    const context=document.createElement('span');
    context.textContent=labels[service];
    contents.prepend(context);
  }
  panel.replaceChildren(...contents.childNodes);
  // The footer link stays fixed. Only the separate form uses the chosen topic.
  button.dataset.inquiryService=id==='intro'?'intro':service||template(id).dataset.service||'';
  button.setAttribute('aria-expanded','true');
  panel.hidden=false;
  // Keep visited follow-ups available, without accumulating unused suggestions.
  button.dataset.visited='true';
  for(const old of extra.querySelectorAll('button:not([data-visited])'))old.parentElement.remove();
  for(const next of followUps(item,previous.id))addRow(next,extra);
  updateControls();
  if(typed)input.value='';
  button.focus({preventScroll:true});
  revealRow(button);
}
function clearQuestions(){
  collapse();
  history.length=0;
  extra.replaceChildren();
  for(const key of home)addRow(key,suggestions);
  get('guide-caption').textContent=labels[page.service]||homeCaption;
  input.value='';
  updateControls();
  container.scrollTop=0;
  guide.scrollTop=0;
}
const homeCaption=get('guide-caption').textContent;
get('guide-back').addEventListener('click',()=>{if(history.length)expand(history.pop(),{back:true})});
container.addEventListener('click',event=>{
  const button=event.target.closest('[data-practice]');
  if(!button)return;
  const id=button.dataset.practice;
  if(active.id===id){
    collapse();
    updateControls();
    button.focus({preventScroll:true});
  }else expand(selectTopic(id,active));
});
get('guide-form').addEventListener('submit',event=>{
  event.preventDefault();
  if(!input.value.trim()){input.focus();return}
  expand(resolveQuestion(input.value,active),{typed:true});
});

function open(){
  if(guide.open||typeof guide.showModal!=='function')return;
  clearQuestions();
  guide.showModal();
  container.scrollTop=0;
}
openGuide.addEventListener('click',open);
get('guide-close').addEventListener('click',()=>guide.close());
guide.addEventListener('close',()=>{
  clearQuestions();
  if(!guide.open && document.activeElement===document.body && !openGuide.classList.contains('obstructs'))openGuide.focus({preventScroll:true});
});
guide.addEventListener('click',event=>{
  if(event.target===guide){
    const b=guide.getBoundingClientRect();
    if(event.clientX<b.left||event.clientX>b.right||event.clientY<b.top||event.clientY>b.bottom)guide.close();
    return;
  }
  // Keep same-page sources reachable, including an already-open FAQ fragment.
  const link=event.target.closest('a');
  if(!link||event.metaKey||event.ctrlKey||event.altKey||event.shiftKey||link===action)return;
  const pageURL=new URL(document.URL);
  if(link.origin!==pageURL.origin || link.pathname!==pageURL.pathname)return;
  guide.close();
  const section=link.hash && get(link.hash.slice(1));
  if(section?.tagName==='DETAILS')section.open=true;
  if(section || !link.hash){
    event.preventDefault();
    const target=section||get('main');
    const focus=target.querySelector('summary')||target;
    if(focus===target)focus.tabIndex=-1;
    focus.focus({preventScroll:true});
    target.scrollIntoView({block:'start'});
  }
});
window.addEventListener('pagehide',()=>{
  if(guide.open)guide.close();
  clearQuestions();
});
function openLinkedGuide(){
  if(new URL(document.URL).hash==='#practice-guide')open();
}
window.addEventListener('hashchange',openLinkedGuide);
openLinkedGuide();

// Leave the first actions and lower-page contact links clear on narrow screens.
openGuide.hidden=typeof guide.showModal!=='function';
const leadActions=document.querySelector('.lead-content .actions');
const stacked=window.matchMedia('(max-width:760px)');
const controls=Array.from(document.querySelectorAll(
  'main summary, main label, main .btn, main .inline, main .textlink, main .section-link, .lead-photo figcaption, .service-title h3, .service-foot a, .read-comment, .profile-links a, .file-contact, .inquiry-links a, footer a, footer button'
));
function placeGuide(){
  const bubble=openGuide.getBoundingClientRect();
  const coversAction=stacked.matches && leadActions && leadActions.getBoundingClientRect().bottom+8>bubble.top;
  const coversLink=controls.some(control=>{
    const rect=control.getBoundingClientRect();
    return rect.right+6>bubble.left && rect.bottom+6>bubble.top && rect.top<bubble.bottom+6;
  });
  openGuide.classList.toggle('obstructs',!!(coversAction||coversLink));
}
// On wide screens the page gutter has room for the entire button.
const narrow=window.matchMedia('(max-width:75rem)');
let pending=false;
function scheduleGuide(){
  if(pending)return;
  pending=true;
  requestAnimationFrame(()=>{pending=false;placeGuide()});
}
function watchGuide(){
  if(narrow.matches){
    placeGuide();
    window.addEventListener('scroll',scheduleGuide,{passive:true});
    window.addEventListener('resize',scheduleGuide);
  }else{
    window.removeEventListener('scroll',scheduleGuide);
    window.removeEventListener('resize',scheduleGuide);
    openGuide.classList.remove('obstructs');
  }
}
watchGuide();
narrow.addEventListener('change',watchGuide);
document.fonts.ready.then(watchGuide);
if(typeof ResizeObserver==='function')new ResizeObserver(()=>{if(narrow.matches)scheduleGuide()}).observe(get('main'));

