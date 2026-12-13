// Only prepared topics can suggest a message. Free text from the practice guide stays separate.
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

const topicRequests = {
  'defence-screening': ['Defence inquiry', 'Could we discuss litigation consulting or an independent emergency medicine opinion for our defence team?'],
  drafting: ['Medical accuracy of a draft', 'Could you review the medical accuracy of draft court materials for our firm?'],
  terms: ['Payment terms','Could you confirm the fees and payment terms for the work we have in mind?'],
  compare: ['Screening or expert report', 'Could we discuss whether screening or a formal emergency medicine opinion would suit our file?'],
  first: ['Starting a review', 'Could we discuss your availability and the next steps for a potential file?'],
  contact: ['Medico-legal inquiry', 'Would you be available for a brief call about your medico-legal services?'],
  timing: ['Review deadline', 'Could we discuss the scope of a review and whether you can meet our deadline?'],
  area: ['Jurisdiction', 'Could we confirm whether you can assist with a file in our jurisdiction?'],
  handling: ['Record access and storage', 'Could we discuss our firm’s requirements for where records are accessed and stored before we send any material?'],
  attendance: ['Trial availability', 'Could we discuss your availability for trial and your experience providing expert testimony?'],
  conflicts: ['Conflict check', 'What information do you need for a conflict check, and how should we provide it?'],
  incomplete: ['Incomplete records', 'Could we discuss whether you can start a review while our firm is still obtaining records?'],
  billing: ['Screening fees', 'How do you bill for screening if you conclude that a claim is unlikely to succeed?'],
  'screening-cost': ['Screening estimate', 'Could you let me know what you need to estimate the cost of screening a potential claim?'],
  fees: ['Fee estimate', 'Could you please provide a fee estimate for a medical malpractice file review?'],
  scope: ['Review timing and fees', 'Could we discuss the scope, timing and estimated fees for a file review?'],
  clinical: ['CV request', 'Could you please send me your current CV?'],
  experience: ['CV request', 'Could you please send me your current CV?'],
  profile: ['CV request', 'Could you please send me your current CV?'],
  role: ['Expert role', 'Could we discuss whether you could act as an expert on a file you previously screened?'],
  services: ['Medico-legal services', 'Could we discuss which of your services would be most appropriate for our file?'],
  records: ['Records for screening', 'Which records would you need for an initial screening, and how should we arrange their transfer?'],
  findings: ['Screening findings', 'Could we discuss the scope of a screening and how you would share your findings?']
};
export function draftInquiry(service, topic) {
  const type=inquiryType(service);
  const draft=drafts[type];
  const work=({screening:'an initial screening',expert:'an independent emergency medicine report',consulting:'litigation consulting'})[type];
  if(work && ['timing','scope','fees','cv','terms','availability','reply','first'].includes(topic)){
    const request={
      timing:'Could you confirm whether you can meet our deadline for '+work+'?',
      fees:'Could you please provide a fee estimate for '+work+'?',
      scope:'Could you confirm your availability and estimated fees for '+work+'?',
      cv:'Could you send your current CV and information about your fees for '+work+'?',
      terms:'Could you confirm your fees and payment terms for '+work+'?',
      availability:'Are you currently accepting requests for '+work+'?',
      reply:'Could we arrange a time to discuss '+work+'?',
      first:'Could we discuss the next steps for '+work+'?'
    }[topic];
    return {subject:draft.subject,message:['Dear Dr. Crosbie,',request,'Thank you.'].join('\n\n')};
  }
  const [subject,request]=Object.hasOwn(topicRequests,topic) ? topicRequests[topic] : [draft.subject,draft.request];
  return {subject, message:['Dear Dr. Crosbie,', request, 'Thank you.'].join('\n\n')};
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
