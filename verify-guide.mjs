import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolveQuestion,selectTopic,followUps} from './dist/guide-topics.js';
import {draftInquiry} from './dist/inquiry.js';
import {topics} from './practice-guide.mjs';
import {services} from './content.mjs';

const read=path=>readFileSync('dist/'+path,'utf8');
const lookup=new Map(topics.map(t=>[t[0],t]));
assert.equal(lookup.size,topics.length);
for(const [id,title] of topics){
  assert.equal(resolveQuestion(title).id,id,title);
  for(const service of ['','screening','consulting','expert']){
    const state=selectTopic(id,{service});
    for(const other of followUps(state)){
      assert(lookup.has(other),other);
      assert.notEqual(id,other);
      assert(followUps(state,other).length>0);
    }
  }
}
const cases=[
  ['How do we request a fee estimate?','fees'],
  ['How much will a report cost?','fees'],
  ['What is your hourly rate?','fees'],
  ['Do you accept new files?','availability'],
  ['Can I request a CV?','cv'],
  ['Can you screen for defense counsel?','defence-screening'],
  ['Does she do preliminary reviews for defendants?','defence-screening'],
  ['Is screening the same as a formal report?','compare'],
  ['How do I retain Charlotte?','first'],
  ['What should our first email include?','first'],
  ['Does she do initial reviews of potential claims?','screening'],
  ['Can she assist with cross examination?','consulting'],
  ['Could our team schedule a meeting?','intro'],
  ['Could you call me?','intro'],
  ['Can you pass along a message?','contact'],
  ['How do we get started?','first'],
  ['What is the cost of a screning?','screening-cost'],
  ['How much does screening cost and how soon?','scope'],
  ['How do I get a CV and fees for an expert report?','cv'],
  ['Do you accept contingency fees?','terms'],
  ['Is the first consultation free?','terms'],
  ['How long has Dr. Crosbie been doing this?','experience'],
  ['Does she see children?','clinical'],
  ['Do we need the entire chart?','records'],
  ['Can we start without a complete chart?','incomplete'],
  ['Does she review draft pleadings?','drafting'],
  ['Do you draft court documents?','drafting'],
  ['Can she assess causation during screening?','evidence'],
  ['Can she assist with discoveries?','consulting'],
  ['What about a case in New Brunswick?','area'],
  ['What about confidentiality?','first'],
  ['Can you keep the records in Canada?','handling'],
  ['Are you a chatbot?','privacy'],
  ['Will my questions be saved?','privacy'],
  ['Can she testify in French?','unknown'],
  ['Will the patient win?','limit'],
  ['Should I sue my doctor?','limit'],
  ['Does she handle my case?','limit'],
  ['I need legal representation','limit'],
  ['Can I speak to a lawyer without a lawyer?','patients'],
  ['Can my mother have a review?','limit'],
  ['Please send a CV to counsel@example.invalid','limit'],
  ['Can you help with my claim? My number is 555-555-0100','limit'],
  ['Does she provide a sports training program for patients?','patients'],
  ['What language does she speak?','unknown'],
  ['Are you taking new matters in BC?','availability'],
  ['Can she do a report urgently?','timing'],
  ['Do you work on Zoom?','area'],
  ['Can she take ED cases?','expert'],
  ['How much notice will you need?','timing'],
  ['Can you recommend someone for a surgical opinion?','referrals']
];
for(const [q,id] of cases)assert.equal(resolveQuestion(q).id,id,q);
const sequence=(turns,start={})=>{
  let state=start;
  for(const [q,id,service=''] of turns){
    state=resolveQuestion(q,state);
    assert.deepEqual(state,{id,service},q);
    assert(!JSON.stringify(state).includes(q));
  }
  return state;
};
const screen=sequence([
  ['Can she screen a claim?','screening','screening'],
  ['What would that cost?','screening-cost','screening'],
  ['And if there is no merit?','billing','screening'],
  ['What would we receive?','findings','screening']
]);
sequence([['And for defence counsel?','defence-screening']],screen);
sequence([['Can she then testify?','role','expert']],screen);
sequence([['Was my doctor negligent?','limit'],['How much?','fees']],screen);
sequence([['How about a referral?','referrals'],['How much?','fees']],screen);
sequence([['What about litigation consulting?','consulting','consulting'],['What about fees?','fees','consulting']],screen);
for(const [id,work] of [['expert','emergency medicine report'],['consulting','litigation consulting'],['screening','screening']]){
  const state=sequence([['How soon?','timing',id],['How much and how long?','scope',id]],{service:id});
  const inquiry=draftInquiry(state.service,state.id);
  assert(inquiry.message.includes(work) && inquiry.message.includes('fees'));
  assert(draftInquiry(id,'timing').message.includes(work));
  assert(!inquiry.message.includes('How much and how long?'));
}
for(const service of ['other','expert','consulting','screening']){
  const request=draftInquiry(service,'fees');
  assert(!/\bCV\b/i.test(request.subject+request.message));
  assert(request.message.includes('fee estimate'));
}
for(const id of ['limit','patients','referrals'])assert(!lookup.get(id)[6]);
for(const path of ['','homepage-preview/','faq/','resources/','services/','about/',...services.map(s=>'services/'+s.slug+'/')]){
  const page=read(path+'index.html');
  const entry=page.match(/<dialog id="guide".*?data-service="([^"]*)" data-home="([^"]*)"/);
  assert(entry,path);
  assert(!page.includes('guide-reset')&&!page.includes('data-action='),path);
  assert(!/Select “(?:Request an estimate|Request a call)”/.test(page),path);
  const link=entry[1]?'/contact/?service='+entry[1]:'/contact/';
  assert(page.includes('<a id="guide-contact" href="'+link+'" class="btn" aria-haspopup="dialog">Contact Dr. Crosbie</a>'),path);
  assert(page.includes('<h2 id="guide-title">Ask a question</h2>'),path);
  const launcher=page.match(/<button [^>]*id="guide-open"[^>]*>([\s\S]*?)<\/button>/);
  assert(launcher && launcher[0].includes('aria-label="Ask a question"'),path);
  assert(!launcher[0].includes('title='),path);
  assert.match(launcher[1],/^<svg\b[^>]*>[\s\S]*<\/svg>$/,path);
  assert.equal(launcher[1].replace(/<[^>]+>/g,'').trim(),'',path);
  assert(!/practice guide/i.test(page),path);
  assert.equal(entry[1],services.find(s=>path.includes(s.slug))?.id||'');
  const starters=entry[2].split(' ');
  assert(!starters.includes('availability')&&!starters.includes('cv'));
  if(!path)assert(starters.includes('fees'));
  assert.equal(starters.length,new Set(starters).size);
  for(const id of starters)assert(lookup.has(id));
  for(const id of lookup.keys()){
    assert(page.includes('id="question-'+id+'" aria-controls="answer-'+id+'" aria-expanded="false"'));
    assert(page.includes('id="answer-'+id+'" role="region" aria-labelledby="question-'+id+'" hidden'));
  }
  for(const id of lookup.keys())assert(page.includes('id="response-'+id+'"'));
  for(const s of services)assert(page.includes('id="specific-'+s.id+'"') && page.includes(s.request));
}
for(const path of ['contact/','privacy-policy/'])assert(!read(path+'index.html').includes('id="guide-open"'));
assert(!/fetch\(|sendBeacon|localStorage|sessionStorage|innerHTML|\.cookie|XMLHttpRequest|WebSocket/.test(read('guide.js')+read('guide-topics.js')));
assert(!/guide-reset|action\.(?:hidden|href|textContent|dataset)\b/.test(read('guide.js')));
assert(!/guide-input/.test(read('site.js')+read('inquiry.js')));
console.log('Verified',lookup.size,'guide topics,',cases.length,'additional questions, follow-ups, private routing and page-specific actions.');

