// All requests are intercepted in this test. No form or test email is submitted.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {endpoint} from './inquiry-panel.mjs';
import {drafts, composeInquiry, canDeliver, submitInquiry, emailDraft} from './dist/inquiry.js';
import {practice} from './content.mjs';

const example='https://formspree.io/f/abcdefgh';
const data={name:'Jane Smith',email:'lawyer@example.com',service:'consulting',message:'Discovery is in May.',website:''};
const sentFields=extra=>({name:data.name,email:data.email,...extra.contact,service:drafts.consulting.label,...extra.file,
  message:data.message,_subject:'Website inquiry: Litigation consulting (Jane Smith)'});
let attempts=0;
const stub=(body,status=200,extra={})=>async (address,options)=>{
  attempts++;
  assert.equal(address,example);
  assert.equal(options.method,'POST');
  assert.equal(options.credentials,'omit');
  assert.equal(options.redirect,'error');
  assert.equal(options.headers.Accept,'application/json');
  const sent=[...options.body.entries()];
  assert.deepEqual(Object.fromEntries(sent),sentFields(extra));
  assert.deepEqual(sent.map(([key])=>key),Object.keys(sentFields(extra)));
  return Response.json(body,{status});
};
for(const url of ['', 'https://formspree.io@other.example/f/abcdefgh','https://formspree.io/f/abcdefgh?redirect=other','https://another.example/f/abcdefgh']){
  assert.equal(await submitInquiry(url,data,stub({ok:true})),'unavailable');
}
for(const invalid of [{website:'test'},{name:' '},{name:'x'.repeat(121)},{name:'Jane\nBcc: x'},{service:'referral'},{service:'__proto__'},
  {organization:'x'.repeat(161)},{phone:'x'.repeat(51)},{organization:'foo\nbar'},{phone:'555\r1234'},
  {jurisdiction:'x'.repeat(121)},{pages:'x'.repeat(41)},{deadline:'x'.repeat(81)},{deadline:'May\nJune'},
  {email:'a@firm'},{email:'test@example.com\r\nBcc:test@example.net'},{message:'x'.repeat(1501)}]){
  assert.equal(await submitInquiry(example,{...data,...invalid},stub({ok:true})),'invalid',JSON.stringify(invalid));
}
assert.equal(attempts,0);
assert.equal(await submitInquiry(example,data,stub({ok:true})),'accepted');
assert.equal(await submitInquiry(example,data,stub({error:'rejected'},422)),'unavailable');
assert.equal(await submitInquiry(example,data,stub({},429)),'unavailable');
assert.equal(await submitInquiry(example,data,stub({errors:[{}],ok:true})),'unknown');
assert.equal(await submitInquiry(example,data,stub({})),'unknown');
assert.equal(await submitInquiry(example,data,async()=>{throw new Error('offline')}),'unknown');
assert.equal(attempts,5);
// Optional details are trimmed, sent only when present, and kept in the email fallback.
const organization='Équipe A & B LLP',phone='+1 (604) 555-0100 ext. 27';
const file={jurisdiction:'British Columbia',pages:'1,200',deadline:'30 April'};
for(const [contact,details] of [[{organization},{}],[{phone},file],[{organization,phone},{pages:file.pages}],[{},{}]]){
  const padded=Object.fromEntries(Object.entries({...contact,...details}).map(([k,v])=>[k,'  '+v+' ']));
  assert.equal(await submitInquiry(example,{...data,...padded},stub({success:true},200,{contact,file:details})),'accepted');
  const backup=composeInquiry({...data,...padded});
  for(const value of Object.values({...contact,...details}))assert(backup.message.includes(value),value);
  const draft=new URL(emailDraft(practice.email,backup.subject,backup.message));
  assert.equal(draft.searchParams.get('body').replaceAll('\r\n','\n'),backup.message);
  assert.deepEqual([...draft.searchParams.keys()],['subject','body']);
}
assert.equal(attempts,9);
// Without a message, the form still sends the service and contact details.
const quiet={...data,message:''};
const noMessage=async(address,options)=>{attempts++;assert(!options.body.has('message'));assert.equal(options.body.get('name'),'Jane Smith');return Response.json({ok:true})};
assert.equal(await submitInquiry(example,quiet,noMessage),'accepted');
const edited='A & B\nrésumé? # = 9\n&bcc=other@example.com';
const mail=new URL(emailDraft(practice.email,drafts.consulting.subject,edited));
assert.equal(mail.searchParams.get('body').replaceAll('\r\n','\n'),edited);
assert.equal(mail.searchParams.has('bcc'),false);
for(const id of Object.keys(drafts)){
  const draft=composeInquiry({service:id});
  assert(draft.message.startsWith('Dear Dr. Crosbie,'));
  assert(draft.message.length<225);
}
assert.deepEqual(composeInquiry({service:'some arbitrary text'}),composeInquiry({service:'other'}));
assert(!endpoint || canDeliver(endpoint));
const read=file=>fs.readFileSync('dist/'+file,'utf8');
const controller=read('site.js');
assert(controller.indexOf('if(preview){',controller.indexOf("form.addEventListener('submit'"))<controller.indexOf('await submitInquiry('));
assert(!/localStorage|sessionStorage|innerHTML/.test(controller));
assert.equal(controller.match(/await submitInquiry\(/g)?.length,1);
assert.equal(read('contact/index.html').includes('data-endpoint="'+endpoint+'"'),true);
assert.equal(read('privacy-policy/index.html').includes('Formspree stores a copy'),canDeliver(endpoint));
if(endpoint)assert(read('privacy-policy/index.html').includes('your name, email address and chosen service'));
console.log('Verified the name, service and file detail fields, optional details, inquiry drafts, submission guards, simulated delivery and failure handling, and the active privacy notice.');
