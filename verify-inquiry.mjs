// All requests are intercepted in this test. No form or test email is submitted.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {endpoint} from './inquiry-panel.mjs';
import {draftInquiry, canDeliver, submitInquiry, emailDraft, messageWithContact} from './dist/inquiry.js';
import {practice} from './content.mjs';

const example='https://formspree.io/f/abcdefgh';
const data={...draftInquiry('consulting'),email:'lawyer@example.com',website:''};
let attempts=0;
const stub=(body,status=200,extra={})=>async (address,options)=>{
  attempts++;
  assert.equal(address,example);
  assert.equal(options.method,'POST');
  assert.equal(options.credentials,'omit');
  assert.equal(options.redirect,'error');
  assert.equal(options.headers.Accept,'application/json');
  assert.deepEqual(Object.fromEntries(options.body),{email:data.email,subject:data.subject,message:data.message,...extra});
  return Response.json(body,{status});
};
for(const url of ['', 'https://formspree.io@other.example/f/abcdefgh','https://formspree.io/f/abcdefgh?redirect=other','https://another.example/f/abcdefgh']){
  assert.equal(await submitInquiry(url,data,stub({ok:true})),'unavailable');
}
for(const invalid of [{website:'test'},{organization:'x'.repeat(161)},{phone:'x'.repeat(51)},{organization:'foo\nbar'},{phone:'555\r1234'},{email:'a@firm'},{email:'test@example.com\r\nBcc:test@example.net'},{message:' '},{message:'x'.repeat(1501)},{subject:'Subject\nBcc: test'}]){
  assert.equal(await submitInquiry(example,{...data,...invalid},stub({ok:true})),'invalid');
}
assert.equal(attempts,0);
assert.equal(await submitInquiry(example,data,stub({ok:true})),'accepted');
assert.equal(await submitInquiry(example,data,stub({error:'rejected'},422)),'unavailable');
assert.equal(await submitInquiry(example,data,stub({},429)),'unavailable');
assert.equal(await submitInquiry(example,data,stub({errors:[{}],ok:true})),'unknown');
assert.equal(await submitInquiry(example,data,stub({})),'unknown');
assert.equal(await submitInquiry(example,data,async()=>{throw new Error('offline')}),'unknown');
assert.equal(attempts,5);
const organization='Équipe A & B LLP',phone='+1 (604) 555-0100 ext. 27';
for(const details of [{organization},{phone},{organization,phone},{}]){
  const fields={organization:'  '+(details.organization||'')+'  ',phone:' '+(details.phone||'')+' '};
  assert.equal(await submitInquiry(example,{...data,...fields},stub({success:true},200,details)),'accepted');
  const backup=messageWithContact(data.message,fields);
  const expected=[details.organization&&'Firm or organization: '+organization,details.phone&&'Phone: '+phone].filter(Boolean);
  assert.equal(backup,expected.length?data.message+'\n\n'+expected.join('\n'):data.message);
  const draft=new URL(emailDraft(practice.email,data.subject,backup));
  assert.equal(draft.searchParams.get('body').replaceAll('\r\n','\n'),backup);
  assert.deepEqual([...draft.searchParams.keys()],['subject','body']);
}
assert.equal(attempts,9);
const edited='A & B\nrésumé? # = 9\n&bcc=other@example.com';
const mail=new URL(emailDraft(practice.email,data.subject,edited));
assert.equal(mail.searchParams.get('body').replaceAll('\r\n','\n'),edited);
assert.equal(mail.searchParams.has('bcc'),false);
for(const id of ['other','intro','screening','consulting','expert','cv']){
  const draft=draftInquiry(id);
  assert(draft.message.startsWith('Dear Dr. Crosbie,'));
  assert(draft.message.length<225);
}
assert.deepEqual(draftInquiry('some arbitrary text'),draftInquiry('other'));
assert(!endpoint || canDeliver(endpoint));
const read=file=>fs.readFileSync('dist/'+file,'utf8');
const controller=read('site.js');
assert(controller.indexOf('if(preview){',controller.indexOf("form.addEventListener('submit'"))<controller.indexOf('await submitInquiry('));
assert(!/localStorage|sessionStorage|innerHTML/.test(controller));
assert.equal(controller.match(/await submitInquiry\(/g)?.length,1);
assert.equal(read('contact/index.html').includes('data-endpoint="'+endpoint+'"'),true);
assert.equal(read('privacy-policy/index.html').includes('Formspree stores a copy'),canDeliver(endpoint));
if(endpoint)assert(read('privacy-policy/index.html').includes('firm or organization name and phone number'));
console.log('Verified optional phone and organization details, message editing, inquiry drafts, submission guards, simulated delivery and failure handling, and the active privacy notice.');
