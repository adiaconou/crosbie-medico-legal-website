// Each inquiry type suggests a short opening message that the visitor can edit.
export const drafts = {
  other: {
    subject: 'Medico-legal inquiry',
    request: 'Would you be available to discuss a medical malpractice file with our firm?'
  },
  intro: {
    subject: 'Medico-legal consulting inquiry',
    request: 'I’d like to learn more about your medico-legal practice. Would you be available for a brief call?'
  },
  screening: {
    subject: 'Case screening',
    request: 'Would you be available to screen a potential medical malpractice claim for our firm?'
  },
  consulting: {
    subject: 'Litigation consulting',
    request: 'Would you be available to advise our team on the medical issues in a malpractice file?'
  },
  expert: {
    subject: 'Emergency medicine expert inquiry',
    request: 'Could we discuss your availability to provide an independent emergency medicine opinion?'
  },
  cv: {
    subject: 'CV and fees',
    request: 'Could you please send me your current CV and information about your fees for medico-legal work?'
  }
};
export function inquiryType(value) {
  return Object.hasOwn(drafts,value) ? value : 'other';
}

export function draftInquiry(service) {
  const draft=drafts[inquiryType(service)];
  return {subject:draft.subject, message:['Dear Dr. Crosbie,', draft.request, 'Thank you.'].join('\n\n')};
}
// Keep optional contact details with the message when a visitor uses the email fallback.
export function messageWithContact(message,{organization='',phone=''}={}){
  const details=[];
  if(organization.trim())details.push('Firm or organization: '+organization.trim());
  if(phone.trim())details.push('Phone: '+phone.trim());
  return details.length ? message.trimEnd()+'\n\n'+details.join('\n') : message;
}
export function emailDraft(email,subject,message){
  return 'mailto:'+email+'?subject='+encodeURIComponent(subject)+
    '&body='+encodeURIComponent(message.replace(/\r?\n/g,'\r\n'));
}

// Use only the verified, public form link generated into the page. Never use a URL supplied by the visitor.
export function canDeliver(endpoint){
  return /^https:\/\/formspree\.io\/f\/[a-zA-Z0-9_-]{6,64}$/.test(endpoint);
}
export async function submitInquiry(endpoint,{email,message,subject,website,organization='',phone=''},send=fetch) {
  if(!canDeliver(endpoint))return 'unavailable';
  if(website || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length>254 ||
    organization.length>160 || phone.length>50 || /[\r\n]/.test(organization+phone) ||
    !message.trim() || message.length>1500 || /[\r\n]/.test(subject))return 'invalid';
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),15000);
  try{
    const data=new FormData();
    data.set('email',email);
    if(organization.trim())data.set('organization',organization.trim());
    if(phone.trim())data.set('phone',phone.trim());
    data.set('message',message);
    data.set('subject',subject);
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
