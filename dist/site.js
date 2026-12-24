import {composeInquiry, inquiryType, emailDraft, canDeliver, submitInquiry} from './inquiry.js?v=review2';

const byId = id => document.getElementById(id);
const menu = document.querySelector('.menu');
function showMenu(open){
  document.body.classList.toggle('open',open);
  menu.setAttribute('aria-expanded',String(open));
  if(open)byId('navigation').querySelector('a').focus();
  menu.setAttribute('aria-label',open?'Close menu':'Open menu');
}
menu.addEventListener('click',()=>showMenu(!document.body.classList.contains('open')));
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && document.body.classList.contains('open')){showMenu(false);menu.focus()}
});
document.addEventListener('click',e=>{if(!e.target.closest('header'))showMenu(false)});
document.addEventListener('focusin',e=>{if(!e.target.closest('header'))showMenu(false)});
// The build writes the year. Update it in the browser so the footer stays current between rebuilds.
for(const year of document.querySelectorAll('[data-year]'))year.textContent=String(new Date().getFullYear());
const reset=byId('reset');
if(reset){
  reset.hidden=false;
  reset.addEventListener('click',()=>{
    document.querySelectorAll('fieldset input').forEach(box=>{box.checked=false});
    document.querySelector('fieldset input').focus();
  });
}

// Keep the address usable without a mail handler or clipboard permission.

let hideFeedback;
function announce(message) {
  const feedback=byId('contact-dialog')?.open ? byId('inquiry-feedback') : byId('copy-feedback');
  clearTimeout(hideFeedback);
  byId('copy-feedback').textContent='';
  byId('inquiry-feedback').textContent='';
  feedback.textContent=message;
  hideFeedback=setTimeout(()=>{feedback.textContent=''},4000);
}
document.querySelectorAll('[data-copy]').forEach(button=>{
  button.hidden=false;
  const kind=button.dataset.copy;
  const field=button.closest('.direct-address')?.querySelector('.direct-mail') ??
    byId(kind);
  button.addEventListener('click',async()=>{
    try {
      const text=kind==='message' ? composeInquiry(fields()).message : field.value ?? field.textContent;
      await navigator.clipboard.writeText(text);
      button.classList.add('copied');
      announce(({address:'Email address',subject:'Subject',message:'Message'})[kind]+' copied');
      setTimeout(()=>button.classList.remove('copied'),2400);
    } catch {
      if(field.select){field.focus();field.select();announce("Select Copy to copy the message.");return}
      const selected=window.getSelection(),range=document.createRange();
      range.selectNodeContents(field);
      selected.removeAllRanges();
      selected.addRange(range);
      field.scrollIntoView({block:'nearest'});
      announce('Select Copy to copy the highlighted text.');
    }
  });
});

// Use the same form in the contact page and in the dialog on every other page.
const form=byId('inquiry');
const dialog=byId('contact-dialog');
const reply=byId('reply-email');
const nameField=byId('reply-name');
const service=byId('inquiry-service');
const message=byId('message');
const inputs={name:nameField,organization:byId('reply-organization'),phone:byId('reply-phone'),
  jurisdiction:byId('file-jurisdiction'),pages:byId('file-pages'),deadline:byId('file-deadline'),message};
function fields(){
  const values=Object.fromEntries(Object.entries(inputs).map(([key,field])=>[key,field.value.trim()]));
  return {...values,service:inquiryType(service.value),email:reply.value.trim(),website:byId('website').value};
}
const submit=byId('send-inquiry');
const submitText=submit.querySelector('span');
const deliveryStatus=byId('delivery-status');
const recipient=document.querySelector('.alternate-contact .direct-mail');
const email=recipient.textContent;
const params=new URLSearchParams(location.search);
const preview=params.get('preview')==='form';
const endpoint=form.dataset.endpoint;
const direct=preview || canDeliver(endpoint);
const sent=byId('inquiry-sent');
const copyMessage=form.querySelector('[data-copy="message"]');
const label=preview?'Preview inquiry':direct?'Send inquiry':'Open email draft';
let busy=false;
let fallback=false;
let lastService='other';

function setSending(sending){
  busy=submit.disabled=service.disabled=sending;
  for(const field of [reply,...Object.values(inputs)])field.readOnly=sending;
  if(sending)form.setAttribute('aria-busy','true');
  else form.removeAttribute('aria-busy');
  submitText.textContent=sending?'Sending…':label;
}
function status(text){
  deliveryStatus.hidden=!text;
  deliveryStatus.textContent=text;
}
function untouched(){
  return Object.values(inputs).every(field=>!field.value.trim());
}
// A link names the service. Keep the visitor's own choice once they have started typing.
function showDraft(linkService){
  if(busy)return;
  const type=inquiryType(linkService);
  if(type!=='other' || untouched()){
    lastService=type;
    service.value=type;
  }
  form.hidden=false;
  sent.hidden=true;
  if(!fallback)status('');
}
function resetForm(){
  form.reset();
  fallback=false;
  copyMessage.hidden=direct;
  submitText.textContent=label;
  byId('delivery-note').hidden=!direct || preview;
  showDraft(lastService);
}
function mail(){
  const {subject,message:body}=composeInquiry(fields());
  return emailDraft(email,subject,body);
}
byId('preview-label').hidden=!preview;
byId('reply-field').hidden=!direct;
reply.disabled=!direct;
if(preview){
  for(const field of [reply,...Object.values(inputs)])field.autocomplete='off';
  reply.defaultValue='lawyer@example.com';
  nameField.defaultValue='Example Lawyer';
}
lastService=inquiryType(params.get('service'));
resetForm();
byId('new-inquiry').addEventListener('click',()=>{resetForm();nameField.focus()});
if(dialog && typeof dialog.showModal==='function'){
  for(const link of document.querySelectorAll('a[href^="/contact/"]'))link.setAttribute('aria-haspopup','dialog');
  document.addEventListener('click',event=>{
    const link=event.target.closest('a[href^="/contact/"]');
    if(!link || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey)return;
    event.preventDefault();
    if(!sent.hidden)resetForm();
    showDraft(new URL(link.href).searchParams.get('service'));
    dialog.showModal();
    dialog.scrollTop=0;
    if(!matchMedia('(pointer:coarse)').matches)nameField.focus({preventScroll:true});
  });
  byId('contact-close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{
    if(e.target!==dialog)return;
    const b=dialog.getBoundingClientRect();
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close();
  });
}
nameField.addEventListener('input',()=>nameField.setCustomValidity(''));
reply.addEventListener('input',()=>reply.setCustomValidity(''));
form.addEventListener('submit',async event=>{
  event.preventDefault();
  if(busy || form.hidden || byId('website').value)return;
  if(!nameField.value.trim()){
    nameField.setCustomValidity('Please enter your name.');
    nameField.reportValidity();
    return;
  }
  if(direct && !fallback && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(reply.value.trim())){
    reply.setCustomValidity('Enter a valid email address, including the domain.');
    reply.reportValidity();
    return;
  }
  if(preview){
    status('Preview complete. Nothing was sent. Replies would go to '+reply.value.trim()+'.');
    deliveryStatus.scrollIntoView({block:'nearest'});
    return;
  }
  if(!direct || fallback){
    location.href=mail();
    status('Send the draft in your email app. If it didn’t open, copy the message and email address below.');
    return;
  }
  status('');
  setSending(true);
  const result=await submitInquiry(endpoint,fields());
  setSending(false);
  if(result==='accepted'){
    form.hidden=true;
    form.reset();
    sent.hidden=false;
    if(!dialog||dialog.open)sent.focus();
  }else{
    fallback=true;
    byId('reply-field').hidden=reply.disabled=true;
    copyMessage.hidden=false;
    submitText.textContent='Open email draft';
    byId('delivery-note').hidden=true;
    status((result==='unknown'?'We couldn’t confirm delivery.':'Your inquiry could not be sent.')+
      ' Your message is still here. You can send it from your email app or copy it below.');
    if(!dialog || dialog.open)deliveryStatus.scrollIntoView({block:'nearest'});
  }
});

// Links to an FAQ answer open that question.
function revealQuestion(){
  const question=byId(location.hash.slice(1));
  if(question?.tagName==='DETAILS' && question.closest('.faq-group')){
    question.open=true;
    question.scrollIntoView({block:'start',behavior:'instant'});
  }
}
window.addEventListener('hashchange',revealQuestion);
revealQuestion();

// Print every answer, then close the ones the visitor had closed.
let closedAnswers=[];
window.addEventListener('beforeprint',()=>{
  closedAnswers=[...document.querySelectorAll('details:not([open])')];
  for(const answer of closedAnswers)answer.open=true;
});
window.addEventListener('afterprint',()=>{
  for(const answer of closedAnswers)answer.open=false;
  closedAnswers=[];
});
