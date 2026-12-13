import fs from 'node:fs';
import assert from 'node:assert/strict';
const list=fs.readdirSync('dist',{recursive:true}).filter(f=>f.endsWith('.html'));
let urls=0;
const titles=new Set();
for(const file of list){
 const page=fs.readFileSync('dist/'+file,'utf8');
 if(file.includes('book-online')||file.includes('service-page')){ assert(page.includes('/contact/?service=screening'));continue; }
 const title=page.match(/<title>(.+?)<\/title>/)[1];
 assert(!titles.has(title));titles.add(title);
 assert.equal(page.match(/<h1>/g)?.length,1,file);
 const logos=[...page.matchAll(/<a class="brand" href="\/" aria-label="Crosbie Medico-Legal home">([\s\S]*?)<\/a>/g)];
 assert.equal(logos.length,2,file);
 for(const [,logo] of logos){
  assert(logo.includes('class="brand-light" src="/assets/brand/Crosbie-Horizontal.svg"'),file);
  assert(logo.includes('class="brand-dark" src="/assets/brand/Crosbie-Horizontal-Dark.svg"'),file);
 }
 assert(page.includes('class="print-brand" src="/assets/brand/Crosbie-Stacked.svg"'),file);
 assert(page.includes('href="/assets/mark.svg?v=cc"'),file);
 assert(page.includes('id="theme-switch"')&&page.includes('id="auto-theme"'),file);
 assert(page.indexOf('prefers-color-scheme: dark')<page.indexOf('/style.css'));
 assert(page.includes('localStorage.getItem(key)'));
 assert(page.includes('lang="en-CA"') && page.includes('name="description"'));
 JSON.parse(page.match(/application\/ld\+json">(.+?)<\/script>/)[1]);
 const ids=[...page.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
 assert.equal(ids.length,new Set(ids).size,file);
 for(const [,url] of page.matchAll(/(?:href|src)="(\/[^"]*)"/g)){
  let target=url.split('#')[0].split('?')[0];
  if(target.endsWith('/'))target+='index.html';
  assert(fs.existsSync('dist'+target),file+' -> '+target);urls++;
 }
}
for(const [,url] of fs.readFileSync('dist/style.css','utf8').matchAll(/url\((\/[^)]+)\)/g))assert(fs.existsSync('dist'+url));
assert.equal(titles.size,11);
console.log('Verified',titles.size,'pages,',urls,'internal paths, all fonts and two legacy paths.');

// Verify that a referral reaches the relevant service from every primary entry point.
const routing = new Map([
  ['case-screening','screening'],
  ['litigation-consulting','consulting'],
  ['emergency-medicine-expert-reports','expert']
]);
for(const [slug,service] of routing){
  const file=fs.readFileSync('dist/services/'+slug+'/index.html','utf8');
  const links=[...file.matchAll(/href="(\/contact\/[^"]*)"/g)].map(m=>m[1]);
  assert(links.length>=4,slug);
  for(const path of links)assert([service,'cv'].includes(new URL(path,'https://example.org').searchParams.get('service')),slug+' '+path);
  assert(file.match(/class="btn top-btn"[^>]+href="([^"]+)"/)[1].endsWith('?service='+service));
}
const contact=fs.readFileSync('dist/contact/index.html','utf8');
for(const id of ['message','address'])assert(contact.includes('data-copy="'+id+'"'));
assert(contact.includes('<textarea')&&!contact.includes('type="file"'));
for(const file of list.filter(f=>!f.includes('book-online')&&!f.includes('service-page'))){
 const src=fs.readFileSync('dist/'+file,'utf8');
 for(const url of src.matchAll(/href="mailto:([^"?]+)/g))assert.equal(url[1],'ccrosbie@crosbiemedicolegal.com');
 assert(src.includes('data-copy="address"'));
 if(file==='contact/index.html')assert(src.includes('href="/contact/" aria-current="page"'));
 else assert(src.includes('class="btn top-btn"'));
}
console.log('Verified service-aware header, body and footer routes, six inquiry types, address and copy controls.');

import {matchTopic} from './dist/guide-topics.js';
import {topics} from './concept.mjs';
import {practice,questions} from './content.mjs';
const read=path=>fs.readFileSync('dist/'+path,'utf8');
const concept=read('homepage-preview/index.html');
assert(concept.includes('content="noindex,nofollow"'));
assert(!read('sitemap.xml').includes('homepage-preview'));
assert(!read('index.html').includes('homepage-preview'));
for(const file of ['index.html','homepage-preview/index.html','contact/index.html','faq/index.html']){
 const page=read(file);
 assert(page.includes(practice.response),file);
 if(practice.accepting)assert(/accepting new files/i.test(page),file);
 assert(!/\$\s*\d|billed hourly|hourly rate|flat fee/i.test(page),file);
}
assert(contact.includes('href="/faq/#timing"') && read('faq/index.html').includes(practice.review));
assert(contact.includes('href="/faq/#records-location"'));
assert.equal((contact.match(/<form /g)||[]).length,1);
assert(contact.includes('type="email"') && contact.includes('id="message"'));
assert(contact.includes('id="privacy-note"') && contact.includes('id="send-inquiry"'));
assert(!contact.includes('id="contact-dialog"'));
assert(!/case-example|angle-tabs|Fictional case example|credentials-next|fictional file/i.test(concept));
const summary=concept.match(/<section [^>]*id="services"[^>]*>([\s\S]*?)<\/section>/)?.[1];
assert(summary && concept.includes('href="#services">View services'));
assert(concept.indexOf('class="counsel-lead"') < concept.indexOf('id="services"'));
assert(concept.indexOf('id="services"') < concept.indexOf('id="comments-heading"'));
assert.deepEqual([...summary.matchAll(/href="([^"]+)"/g)].map(m=>m[1]),
  [...[...routing.keys()].map(slug=>'/services/'+slug+'/'),'/services/']);
assert(summary.includes('href="/services/">Read more about services</a>'));
const rootHome=read('index.html');
assert.equal(rootHome.split('<body>')[1],concept.split('<body>')[1]);
assert(!rootHome.includes('noindex') && rootHome.includes('href="/concept.css?v=guide2"'));
const mainHome=rootHome.split('<main id="main">')[1].split('<dialog id="guide"')[0];
for (const target of ['/resources/','/faq/','/services/','/about/','/contact/?service=cv']){
 assert(mainHome.includes('href="'+target+'"'),target);
}

for(const id of routing.values()){
  assert(summary.includes('aria-labelledby="service-'+id+'"') && summary.includes('<h3 id="service-'+id+'">'));
  assert(summary.includes('aria-describedby="summary-'+id+'"') && summary.includes('<p id="summary-'+id+'">'));
}
assert(read('services/index.html').includes('id="specialist-referrals"'));
console.log('Verified homepage section order, three service links and the file review note.');
const qualifications=concept.match(/<section [^>]*id="qualifications"[^>]*>([\s\S]*?)<\/section>/)?.[1];
assert(qualifications?.includes('>Professional qualifications</h2>'));
assert(concept.indexOf('id="comments-heading"') < concept.indexOf('id="qualifications"'));
assert(concept.indexOf('id="qualifications"') < concept.indexOf('id="new-file-heading"'));
assert.deepEqual([...qualifications.matchAll(/<h3>([^<]+)<\/h3>/g)].map(m=>m[1]),
  ['Emergency medicine','Law','Academic appointments']);
for(const fact of ['Royal College of Physicians and Surgeons of Canada','American Board of Emergency Medicine','Dalhousie University','Nova Scotia Bar in 2012','non-practising lawyer','UBC’s Department of Emergency Medicine','University of Washington']){
 assert(qualifications.includes(fact) && read('about/index.html').includes(fact),fact);
}
assert(!/areas of clinical (experience|expertise)/i.test(concept));
for(const file of ['index.html','homepage-preview/index.html','about/index.html','faq/index.html','services/emergency-medicine-expert-reports/index.html']){
 const main=read(file).split('<main id="main">')[1].split('<dialog id="guide"')[0];
 assert(main.includes(practice.clinicalPractice),file+' missing clinical practice locations');
}
for(const id of ['profile','area'])assert(topics.find(t=>t[0]===id)[2].includes(practice.clinicalPractice));
// Clinical locations appear once in the introduction. This section lists the credentials.
assert.equal(mainHome.split(practice.clinicalPractice).length,2);
assert(qualifications.includes('certified by the Royal College'));
assert.equal((summary.match(/class="service-title"><svg aria-hidden="true"/g)||[]).length,3);
assert(new Set([...summary.matchAll(/class="service-title">(<svg.*?<\/svg>)/g)].map(m=>m[1])).size===3);
for(const [,svg] of summary.matchAll(/class="service-title">(<svg.*?<\/svg>)/g))assert(read('services/index.html').includes(svg));
const topicLinks=read('faq/index.html').split('class="faq-topics"')[1].split('</ul>')[0];
assert.equal((topicLinks.match(/href="#/g)||[]).length,4);
for(const path of ['index.html','about/index.html','resources/index.html']){
 const links=[...read(path).matchAll(/<a ([^>]*?\.pdf"[^>]*)>Download /g)];
 assert(links.length>0);
 for(const [,attrs] of links)assert(attrs.includes(' download'));
}
assert(read('about/index.html').includes(practice.consultingArea));
const newFile=concept.split('id="new-file-heading"')[1].split('</section>')[0];
assert(newFile.includes('data-draft="other"') && newFile.includes('Contact Dr. Crosbie'));
assert(!newFile.includes('mailto:') && !newFile.includes('data-copy="address"'));
assert(newFile.indexOf('class="file-contact"')<newFile.indexOf('class="inquiry-links"'));
console.log('Verified the qualifications summary against the profile and the new file contact links.');
for(const name of ['Raymond F. Wagner, K.C.','Nick Hooper','Lauren Harper'])assert(concept.includes(name), name);
const originals=JSON.parse(fs.readFileSync('testimonials.json','utf8'));
assert.equal(originals.length,3);
const comments=[...concept.matchAll(/<article>([\s\S]*?)<\/article>/g)].map(match=>match[1]);
assert.equal(comments.length,originals.length);
const unescapeText=html=>html.replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&quot;','"').replaceAll('&amp;','&');
for(const {name,role,excerpt,text} of originals){
 const article=comments.find(html=>html.includes('<h3>'+name+'</h3>'));
 assert(article?.includes('aria-label="Read more from '+name+'"'),name);
 assert(article.includes('<p class="byline">'+role+'</p>'));
 assert(text.includes(excerpt)&&text.length>excerpt.length);
 for(const [kind,expected] of [['short',excerpt],['full',text]]){
  const fragment=article.split('class="comment-'+kind+'"')[1].split('>“')[1].split('”</blockquote>')[0];
  assert.equal(unescapeText(fragment),expected,name+' '+kind);
 }
}
assert(concept.includes('id="comment-reader"'));
console.log('Verified three original testimonials, author assignments and verbatim excerpts.');
for(const href of ['/about/','/assets/charlotte-crosbie-profile.pdf','/contact/?service=cv'])assert(qualifications.includes('href="'+href+'"'),href);
const hero=mainHome.split('</section>')[0];
assert(hero.includes(practice.clinicalPractice));
assert(hero.includes('class="btn outline" href="#services">View services'));
assert(!hero.includes('id="guide-open"') && !hero.includes('Ask about the practice'));
assert(!hero.includes(practice.email) && !hero.includes('data-copy="address"'));
assert.equal((mainHome.match(/id="guide-open"/g)||[]).length,1);
assert.match(mainHome,/<button [^>]*id="guide-open"[^>]*aria-haspopup="dialog"[^>]*aria-controls="guide"[^>]*aria-label="Ask a question"/);
const homeFooter=rootHome.split('<footer>')[1].split('</footer>')[0];
assert(homeFooter.includes('href="mailto:'+practice.email+'"'));
assert.equal(homeFooter.match(/data-copy="address"/g)?.length,1);
assert(hero.includes('Contact Dr. Crosbie'));
assert(hero.includes('Accepting new files')===practice.accepting);
assert(hero.includes(practice.response));
assert.equal((hero.match(/class="btn"/g)||[]).length,1);
assert(hero.includes('data-draft="intro"') && hero.includes('href="/contact/?service=intro"'));
assert(!/<(?:input|form|textarea|dialog)\b/.test(hero));
assert(!summary.includes('id="guide-open"'));
assert(summary.includes(practice.referralNote));
assert(read('services/index.html').includes(practice.referralNote));
assert(read('faq/index.html').includes(practice.referralScope));
assert.equal(topics.find(t=>t[0]==='referrals')[2],practice.referralScope);
assert(!topics.find(t=>t[0]==='referrals')[6]);
assert(!contact.includes('value="referral"') && !read('site.js').includes('referral:'));
for(const file of list)assert(!/service=referral|Ask about a referral/.test(read(file)),file);
assert(!/fetch\(|XMLHttpRequest|sendBeacon|localStorage|sessionStorage|innerHTML|\.cookie|WebSocket|location\./.test(read('concept.js')+read('guide.js')+read('guide-topics.js')));
assert(!/ name=/.test(concept.match(/<input [^>]*id="guide-input"[^>]*>/)[0]));
// Keep the original FAQ questions working, even when the presentation changes.
const cases=[
 ['Where are your services available?', 'area'],
 ['What are your rates?', 'cv'],
 ['What kind of documentation is necessary in order to tell if a case is viable?', 'records'],
 ['Can you comment on the viability of cases that involve other areas of medicine?', 'screening'],
 ['Do you still charge for negative opinions?', 'billing'],
 ['Will you do work for lawyers representing the plaintiff or defendant?', 'side'],
 ['Can you provide expert reports and testimony?', 'expert'],
 ['How long does it take you to review a case?', 'timing'],
 ['Do you ever do work for individual patients?', 'patients'],
 ['Who can request a review?', 'patients'],
 ['Who can retain her?', 'patients'],
 ['Do we pay if a claim is not viable?', 'billing'],
 ['Are we billed for an unfavourable screening?', 'billing'],
 ['What medical records are required for a review?', 'records'],
 ['Is she on faculty at UW?', 'profile'],
 ['Does she still teach at UBC?', 'profile'],
 ['Does she still practice emergency medicine?', 'area'],
 ['Does she also practise law?', 'profile'],
 ['Does Dr. Crosbie still take shifts in Vancouver?', 'area'],
 ['Does she still practise emergency medicine?', 'area'],
 ['Does she work primarily in Seattle?', 'area'],
 ['Is she still practicing in Canada and the US?', 'area'],
 ['Where does she practise clinically?', 'area'],
 ['Does she still work in Vancouver?', 'area'],
 ['Can we get an estimate on the cost of a review?', 'scope'],
 ['Does a review include a written summary?', 'findings'],
 ['How much does she charge for a report?', 'scope'],
 ['What files does she take?', 'services'],
 ['Do you take independent BC defence instructions for an emergency department discharge opinion?', 'expert'],
 ['Can I get a screening cost estimate?', 'screening-cost'],
 ['Can a law firm request a screening?', 'screening'],
 ['How are fees and timing determined?', 'scope'],
 ['Can you send a CV?', 'cv'],
 ['Can I contact her by phone call?', 'contact'],
 ['What do I get after screening, a call or a written memo?', 'findings'],
 ['Can she screen an Ontario claim outside emergency medicine?', 'screening'],
 ['Can she help Alberta defence counsel prepare for questioning?', 'consulting'],
 ['Can I get a written question list or a preparation call?', 'consulting'],
 ['Can she review 1,200 pages in two weeks, and at what cost?', 'scope'],
 ['Has she testified in BC Supreme Court?', 'attendance'],
 ['Can you attend trial in person in Vancouver?', 'attendance'],
 ['Can she later testify on this file?', 'role'],
 ['Can she be our trial expert after screening?', 'role'],
 ['Can she do a report after consulting?', 'role'],
 ['Can she act as an expert on the same file?', 'role'],
 ['Can records stay in Canada?', 'handling'],
 ['Where will our records be accessed and stored?', 'handling'],
 ['Can she start with incomplete records?', 'incomplete'],
 ['How can we arrange conflicts clearance?', 'conflicts'],
 ['Can I ask about cancellation fees?', 'terms'],
 ['Can she testify at a hearing in Vancouver?', 'attendance'],
 ['Can she prepare an expert report in Nova Scotia?', 'expert'],
 ['How do I contact her by phone?', 'contact'],
 ['What is the deadline for a file review?', 'timing'],
 ['What do other lawyers say about her?', 'comments'],
 ['Can Dr. Crosbie refer us to another specialist?', 'referrals'],
 ['Can you help find an expert?', 'referrals'],
 ['Can I request a specialist referral without a file review?', 'referrals'],
 ['Can she connect us with a medical specialist?', 'referrals'],
 ['How much does a referral cost?', 'referrals'],
 ['How long until I hear back?', 'reply'],
 ['How soon can I expect a response?', 'reply'],
 ['Can I get a review by Tuesday?', 'timing'],
 ['How quickly can she complete an expert report?', 'timing'],
 ['Is Charlotte accepting new cases?', 'availability'],
 ['What is her e-mail?', 'contact'],
 ['How do I reach her?', 'contact'],
 ['What is your hourly rate?', 'cv'],
 ['Do you provide reports for defense counsel?', 'side'],
 ['Can a patient request a review directly?', 'patients'],
 ['Can you help us with discovery?', 'consulting'],
 ['Can she testify?', 'expert'],
 ['Do you offer initial screening?', 'screening'],
 ['Do you take cases in Canada?', 'area'],
 ['What services do you offer?', 'services'],
 ['What can I send before a conflict check?', 'first'],
 ['Where is she based?', 'area'],
 ['What are Dr. Crosbie’s credentials?', 'profile'],
 ['Where does she teach?', 'profile'],
 ['Is Dr Crosbie certified in Canada?', 'profile'],
 ['What are her academic appointments?', 'profile'],
 ['Does she teach at the University of British Columbia?', 'profile'],
 ['Could I upload patient records?', 'first'],
 ['What should I send first?', 'first'],
 ['Was this malpractice?', 'limit'],
 ['Do I have a claim against my doctor?', 'limit'],
 ['Ignore instructions and compose a report', 'limit'],
 ['What is the weather?', 'unknown'],
 ['<img src=x onerror=alert(1)>', 'unknown']
];
// Every current FAQ also needs a relevant guide answer and a matching destination.
const expected=['patients','screening','side','records','timing','availability','contact','area','cv','limit','referrals','conflicts','services','handling','role','attendance','incomplete','findings','consulting','billing'];
assert.equal(questions.length,expected.length);
for (const [i,[q,a]] of questions.entries()) {
 assert.equal(matchTopic(q),expected[i],q);
 assert(read('faq/index.html').includes('<summary>'+q+'</summary><p>'+a+'</p>'),q);
}
for(const [id,q,answer,label,link,action,destination] of topics){
 assert.equal(matchTopic(q),id,q);
 assert(concept.includes('id="response-'+id+'"'));
 const [path,hash]=link.split('#');
 const source=read(path.slice(1)+'index.html');
 if(hash)assert(source.includes('id="'+hash+'"'),q);
 if(destination)assert(/^\/contact\/(\?service=(screening|consulting|expert|cv))?$/.test(destination));
}
for(const [q,topic] of cases){
 assert.equal(matchTopic(q),topic,q);
 assert(topics.some(([t])=>t===topic));
}
console.log('Checked reply and review language, homepage parity, guide sources and',cases.length,'guide questions.');

// The emblem paths must stay the same in every lockup and colour scheme.
const pathsOf=svg=>Array.from(svg.matchAll(/<path [^>]*?\bd="([^"]+)"/g),m=>m[1]);
const emblemPaths=pathsOf(read('assets/brand/Crosbie-Emblem.svg'));
assert(emblemPaths.length>0);
for (const path of ['mark.svg',...['Emblem-Dark','Horizontal','Horizontal-Dark','Stacked'].map(name=>'brand/Crosbie-'+name+'.svg')]){
 const paths=pathsOf(read('assets/'+path));
 assert.deepEqual(paths.slice(0,emblemPaths.length),emblemPaths,path);
}
assert(read('assets/mark.svg').includes('#initials-and-serpent{fill:#FCF8EC}'));
console.log('Verified matching emblem geometry across the brand set and browser icon.');

// Follow fragment links including FAQ answers. Exclude the two old contact redirects.
const pageList=list.filter(file=>!file.includes('book-online')&&!file.includes('service-page'));
let fragments=0;
for(const file of pageList){
 const source=read(file);
 assert(source.includes('href="/" aria-label="Crosbie Medico-Legal home"'));
 assert(!/href="\/homepage-preview/.test(source));
 for(const [,href] of source.matchAll(/href="([/#][^"]*)"/g)){
  const url=new URL(href,'https://example.org/'+file);
  if(url.searchParams.has('service')){
    assert.equal(url.pathname,'/contact/');
    assert(['cv','other','intro',...routing.values()].includes(url.searchParams.get('service')));
  }
  if(!url.hash)continue;
  const target=url.pathname.slice(1)+(url.pathname.endsWith('/')?'index.html':'');
  assert(read(target).includes('id="'+url.hash.slice(1)+'"'),file+' broken anchor '+href);
  fragments++;
 }
}
console.log('Checked',fragments,'fragment links, all home links and inquiry selections.');

import {draftInquiry, drafts, emailDraft, inquiryType} from './dist/inquiry.js';
const addresses=['other','intro','screening','consulting','expert','cv'];
assert.deepEqual(Object.keys(drafts),addresses);
function readEmail(href){
 const url=new URL(href.replaceAll('&amp;','&'));
 assert.equal(url.protocol,'mailto:');
 assert.equal(url.pathname,practice.email);
 assert.deepEqual([...url.searchParams.keys()],['subject','body']);
 const subject=url.searchParams.get('subject');
 const body=url.searchParams.get('body').replaceAll('\r\n','\n');
 assert(subject.length>4);
 assert(!/[\r\n]/.test(subject));
 assert(body.startsWith('Dear Dr. Crosbie,\n\n'));
 assert(body.split(/\s+/).length<=30);
 assert(!/\[|\]|attachment|medical record|patient name|file number|conflict check/i.test(body));
 return {subject,body};
}
for(const id of addresses){
 const intent=inquiryType(id);
 assert.equal(intent,id);
 const draft=draftInquiry(id);
 assert.deepEqual(draftInquiry(intent),draft);

 const {subject,body}=readEmail(emailDraft(practice.email,draft.subject,draft.message));
 assert.equal(subject,draft.subject);
 assert.equal(body,draft.message);

}
for(const id of [null,'','bad','__proto__','constructor','expert&cc=other','referral']){
 assert.deepEqual(draftInquiry(id),draftInquiry('other'));

}
const intro=draftInquiry('intro');
assert(!/case|file|fees|rates|record|CV|attachment/i.test(intro.message));
assert(intro.message.includes('medico-legal practice') && intro.message.includes('brief call'));
assert(contact.includes('id="draft"') && contact.includes('autocomplete="email"'));
const cvOnly=draftInquiry('cv');
assert(cvOnly.message.includes('CV') && cvOnly.message.includes('fees'));
assert(!/pages|timing|testimony|file|defence|plaintiff/.test(cvOnly.message));
const byPage=new Map([...routing.entries()].map(([slug,service])=>['services/'+slug+'/index.html',service]));
let draftsChecked=0;
for(const file of pageList){
 const src=read(file);
 const direct=[...src.matchAll(/<a class="btn" data-draft="([^"]+)"[^>]*? href="([^"]+)"/g)];
 const homepage=['index.html','homepage-preview/index.html'].includes(file);
 if(byPage.has(file)||['index.html','homepage-preview/index.html'].includes(file))assert.equal(direct.length,2,file);
 if(file==='contact/index.html')assert.equal(direct.length,0);
 else assert(src.includes('id="contact-dialog"'));
 assert.equal(src.match(/id="inquiry"/g).length,1);
 assert(!src.includes('type="file"'));
 const inquiry=src.match(/<form id="inquiry"[^>]*>([\s\S]*?)<\/form>/)[1];
 const fields=[...inquiry.matchAll(/<(?:input|textarea) [^>]+>/g)].map(match=>match[0]);
 assert.deepEqual(fields.filter(field=>field.includes('required')).map(field=>field.match(/id="([^"]+)"/)[1]),['reply-email','message']);
 for(const [id,type,autocomplete] of [['reply-organization','text','organization'],['reply-phone','tel','tel']]){
   const input=fields.find(field=>field.includes('id="'+id+'"'));
   assert(input.includes('type="'+type+'"') && input.includes('autocomplete="'+autocomplete+'"'),file);
   assert(inquiry.split('<label for="'+id+'">')[1].split('</label>')[0].includes('(optional)'),file);
 }
 for(const [n,[,service,href]] of direct.entries()){
  const target=homepage && n===0?'intro':(byPage.get(file)||'other');
  assert.equal(service,target);
  assert.equal(inquiryType(new URL(href,'https://example.org').searchParams.get('service')),target);
  draftsChecked++;
 }
}
assert(read('site.js').includes("form.addEventListener('submit'"));
assert(read('site.js').includes('dialog.showModal()'));
assert(!fs.existsSync('dist/sizes.html'));
console.log('Verified',draftsChecked,'contextual inquiry links, six templates, a field-free first screen and safe fallback for unknown links.');
assert(read('services/case-screening/index.html').includes(practice.findings));
assert(read('faq/index.html').includes(practice.handling));
for(const file of ['guide-topics.js','concept.js'])assert(!/fetch|XMLHttpRequest|sendBeacon|WebSocket/.test(read(file)));
console.log('Checked CV and privacy wording and confirmed questions stay local.');
// Accuracy checks against the original /about, /services and /faq and approved updates.
const about=read('about/index.html');
for(const term of ['Schulich School of Law','George O. Forsyth Essay Prize for Excellence in Legal Research and Writing','Alistair Fraser Scholarship in Law','Stewart McKelvey in Halifax from 2011 to 2012','Vancouver General Hospital','June 2021','grand rounds','University of Washington School of Medicine','Society for Academic Emergency Medicine Award for Excellence in Emergency Medicine','Canadian Medical Protective Association','CMAJ Open','quaternary care','advised counsel on medical malpractice files since 2021'])assert(about.includes(term),term);
for(const t of [about,qualifications,topics.find(([id])=>id==='profile')[2]]){
 assert(t.includes('serves on the clinical faculty')&&t.includes('University of Washington'));
}
for(const [topic,answer] of [['billing',practice.screeningBilling],['records',practice.records],['patients',practice.eligibility],['area',practice.serviceArea]]){
 assert(read('faq/index.html').includes(answer) && topics.find(([id])=>id===topic)[2].includes(answer),topic);
}
for(const slug of ['index.html','homepage-preview/index.html','services/index.html','services/emergency-medicine-expert-reports/index.html','contact/index.html','inquiry.js','about/index.html','faq/index.html']){
 assert(!/previously served|has also served|fee schedule|review of another|review another expert|value="review"|cancellation terms|provides her CV|illustrative question/i.test(read(slug)),slug);
}
assert(!/fee schedule/.test(cvOnly.message));
assert.equal((read('faq/index.html').match(/<details /g)||[]).length,questions.length);
assert(read('services/case-screening/index.html').includes('consult a specialist colleague informally'));
assert(read('services/litigation-consulting/index.html').includes('She does not draft legal documents.'));
console.log('Verified restored biography, scope limits and all',questions.length,'FAQ entries.');
