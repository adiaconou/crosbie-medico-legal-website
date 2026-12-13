// Each inquiry type has a label for the service menu and an opening line for the email fallback.
export const drafts = {
  other: {
    label: 'General inquiry',
    subject: 'Medico-legal inquiry',
    request: 'Would you be available to discuss a medical malpractice file with our firm?'
  },
  intro: {
    label: 'Introductory call',
    subject: 'Medico-legal consulting inquiry',
    request: 'I’d like to learn more about your medico-legal practice. Would you be available for a brief call?'
  },
  screening: {
    label: 'Case screening',
    subject: 'Case screening',
    request: 'Would you be available to screen a potential medical malpractice claim for our firm?'
  },
  consulting: {
    label: 'Litigation consulting',
    subject: 'Litigation consulting',
    request: 'Would you be available to advise our team on the medical issues in a malpractice file?'
  },
  expert: {
    label: 'Expert report or testimony',
    subject: 'Emergency medicine expert inquiry',
    request: 'Could we discuss your availability to provide an independent emergency medicine opinion?'
  },
  cv: {
    label: 'CV and fee estimate',
    subject: 'CV and fees',
    request: 'Could you please send me your current CV and information about your fees for medico-legal work?'
  }
};
// The order of the service menu. The most common requests come first.
export const serviceOrder = ['screening','consulting','expert','cv','intro','other'];
export function inquiryType(value) {
  return Object.hasOwn(drafts,value) ? value : 'other';
}

// Single-line fields and their length limits. The message is the only multi-line field.
export const limits = {name:120, organization:160, phone:50, jurisdiction:120, pages:40, deadline:80, message:1500};
const clean = value => String(value ?? '').trim();

// The plain-text inquiry for the email fallback and the copy button.
export function composeInquiry(fields) {
  const draft = drafts[inquiryType(fields.service)];
  const details = [['Service',draft.label],['Jurisdiction',fields.jurisdiction],['Approximate pages',fields.pages],['Deadline',fields.deadline]]
    .map(([key,value])=>[key,clean(value)]).filter(([,value])=>value).map(([key,value])=>key+': '+value);
  const signature = [fields.name,fields.organization,fields.phone].map(clean).filter(Boolean);
  const parts = ['Dear Dr. Crosbie,', draft.request];
  if (clean(fields.message)) parts.push(clean(fields.message));
  parts.push(details.join('\n'));
  if (signature.length) parts.push(signature.join('\n'));
  return {subject: draft.subject, message: parts.join('\n\n')};
}
export function emailDraft(email,subject,message){
  return 'mailto:'+email+'?subject='+encodeURIComponent(subject)+
    '&body='+encodeURIComponent(message.replace(/\r?\n/g,'\r\n'));
}

// Use only the verified, public form link generated into the page. Never use a URL supplied by the visitor.
export function canDeliver(endpoint){
  return /^https:\/\/formspree\.io\/f\/[a-zA-Z0-9_-]{6,64}$/.test(endpoint);
}
export function validInquiry(fields) {
  const single = ['name','organization','phone','jurisdiction','pages','deadline'];
  const email = clean(fields.email);
  return !fields.website && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length<=254 &&
    clean(fields.name).length>0 && Object.hasOwn(drafts,fields.service) &&
    single.every(key=>{const value=String(fields[key] ?? '');return value.length<=limits[key] && !/[\r\n]/.test(value)}) &&
    String(fields.message ?? '').length<=limits.message;
}
export async function submitInquiry(endpoint,fields,send=fetch) {
  if(!canDeliver(endpoint))return 'unavailable';
  if(!validInquiry(fields))return 'invalid';
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),15000);
  try{
    const data=new FormData();
    const name=clean(fields.name), label=drafts[fields.service].label;
    data.set('name',name);
    data.set('email',clean(fields.email));
    for(const key of ['organization','phone'])if(clean(fields[key]))data.set(key,clean(fields[key]));
    data.set('service',label);
    for(const key of ['jurisdiction','pages','deadline'])if(clean(fields[key]))data.set(key,clean(fields[key]));
    if(clean(fields.message))data.set('message',clean(fields.message));
    data.set('_subject','Website inquiry: '+label+' ('+name+')');
    const response=await send(endpoint,{method:'POST',headers:{Accept:'application/json'},
      credentials:'omit',referrerPolicy:'origin',redirect:'error',body:data,signal:controller.signal});
    if(!response.ok)return 'unavailable';
    const result=await response.json();
    return result && (result.ok===true || result.success===true || typeof result.next==='string') &&
      result.ok!==false && !result.error && !result.errors?.length ? 'accepted' : 'unknown';
  }catch{
    return 'unknown';
  }finally{
    clearTimeout(timer);
  }
}
