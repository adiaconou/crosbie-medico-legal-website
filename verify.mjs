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
 const logos=[...page.matchAll(/<a class="brand" href="\/" aria-label="Crosbie MD·JD Medico-Legal home">([\s\S]*?)<\/a>/g)];
 assert.equal(logos.length,2,file);
 for(const [,logo] of logos){
  assert(logo.includes('class="brand-light" src="/assets/brand/Crosbie-Horizontal.svg?v=mdjd"'),file);
  assert(logo.includes('class="brand-dark" src="/assets/brand/Crosbie-Horizontal-Dark.svg?v=mdjd"'),file);
 }
 assert(page.includes('class="print-brand" src="/assets/brand/Crosbie-Stacked.svg?v=mdjd"'),file);
 assert(page.includes('href="/assets/mark.svg?v=mdjd"'),file);
 assert(page.includes('id="theme-switch"') && !/auto-theme|Use device theme/.test(page),file);
 const footer=page.split('<footer>')[1].split('</footer>')[0];
 const links=footer.split('class="footlinks"')[1].split('</div>')[0];
 assert.deepEqual([...links.matchAll(/href="([^"]+)"/g)].map(m=>m[1].split('?')[0]),
   ['/services/','/about/','/faq/','/contact/'],file);
 assert(!footer.includes('Medico-legal consulting for law firms'),file);
 assert(footer.includes('data-year') && footer.includes('href="/privacy-policy/">Privacy</a>'),file);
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
 for(const [,set] of page.matchAll(/srcset="([^"]+)"/g))for(const entry of set.split(', ')){
  assert(fs.existsSync('dist'+entry.split(' ')[0]),file+' -> '+entry);urls++;
 }
}
for(const [,url] of fs.readFileSync('dist/style.css','utf8').matchAll(/url\((\/[^)]+)\)/g))assert(fs.existsSync('dist'+url));
assert.equal(titles.size,9);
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
  assert(links.length>=3,slug);
  for(const path of links)assert.equal(service,new URL(path,'https://example.org').searchParams.get('service'),slug+' '+path);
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
console.log('Verified service-aware header, body and footer routes, five inquiry types, address and copy controls.');

import {practice,questions} from './content.mjs';
import {publishedCopy} from './published-copy.mjs';
const publicFAQ=publishedCopy['/faq/'];
const read=path=>fs.readFileSync('dist/'+path,'utf8');
const concept=read('index.html');
assert(!fs.existsSync('dist/homepage-preview'));
for(const file of ['index.html','contact/index.html','faq/index.html']){
 const page=read(file);
 assert(page.includes(practice.response),file);
 if(practice.accepting)assert(/accepting new files/i.test(page),file);
 assert(!/\$\s*\d|flat fee/i.test(page),file);
}
assert(read('faq/index.html').includes(publicFAQ['answer-fees']));
for(const slug of routing.keys())assert(read('services/'+slug+'/index.html').includes('Billed hourly'),slug);
assert(read('faq/index.html').includes(publicFAQ['554340fd558ed66907-1']));
const contactSide=contact.split('<div class="contact-side">')[1].split('<div class="correspondence"')[0];
assert.match(contactSide,/<figure class="contact-photo">[\s\S]*?<img /);
assert.doesNotMatch(contactSide,/<a\b|<h2\b|contact-prep|reach-links/);
assert.doesNotMatch(contact,/href="\/faq\/#(?:timing|records-location)"/);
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
const rootHome=concept;
assert(!rootHome.includes('noindex') && rootHome.includes('href="/concept.css?v=title2"'));
for(const [,url] of read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g))assert(url.startsWith('https://www.crosbiemedicolegal.com/'),url);
assert(rootHome.includes('<link rel="canonical" href="https://www.crosbiemedicolegal.com/">'));
for(const file of list)assert(!read(file).includes('chatgpt.site'),file);
assert(rootHome.includes('<meta property="og:image" content="https://www.crosbiemedicolegal.com/assets/social-card.png?v=mdjd">') && rootHome.includes('content="summary_large_image"'));
assert(fs.existsSync('dist/assets/social-card.png') && !fs.existsSync('dist/assets/practice.webp'));
for(const pdf of ['case-review-checklist.pdf']){
 const bytes=fs.readFileSync('dist/assets/'+pdf,'latin1');
 assert(!bytes.includes('chatgpt.site') && bytes.includes('(https://www.crosbiemedicolegal.com/)'),pdf);
 assert.equal(bytes.match(/\/Type\s*\/Page\b/g)?.length,1,pdf);
}
assert(rootHome.includes('© <span data-year>'));
const mainHome=rootHome.split('<main id="main">')[1].split('</main>')[0];
for (const target of ['/faq/','/services/','/about/']){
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
for(const file of ['index.html','about/index.html','faq/index.html','services/emergency-medicine-expert-reports/index.html']){
 const main=read(file).split('<main id="main">')[1].split('</main>')[0];
 assert(/Seattle.*Vancouver/.test(main),file+' missing clinical practice locations');
}
// Clinical locations appear once on the homepage, in the qualifications section.
assert.equal(mainHome.split('Seattle and Metro Vancouver').length,2);
assert(qualifications.includes('certified by the Royal College'));
assert.equal((summary.match(/class="service-title"><svg aria-hidden="true"/g)||[]).length,3);
assert(new Set([...summary.matchAll(/class="service-title">(<svg.*?<\/svg>)/g)].map(m=>m[1])).size===3);
for(const [,svg] of summary.matchAll(/class="service-title">(<svg.*?<\/svg>)/g))assert(read('services/index.html').includes(svg));
const topicLinks=read('faq/index.html').split('class="faq-topics"')[1].split('</ul>')[0];
assert.equal((topicLinks.match(/href="#/g)||[]).length,4);
assert(!fs.existsSync('dist/assets/charlotte-crosbie-profile.pdf'));
for(const path of [...list,'inquiry.js']){
 assert(!/charlotte-crosbie-profile|download profile|service=cv|value="cv"|request CV|CV and fee/i.test(read(path)),path);
}
assert(read('about/index.html').includes('consult with law firms across Canada and the United States by phone and video.'));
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
for(const href of ['/about/'])assert(qualifications.includes('href="'+href+'"'),href);
const hero=mainHome.split('</section>')[0];
assert(!hero.includes('Seattle') && hero.includes('non-practising lawyer') && hero.includes('Canada and the United States'));
assert(qualifications.includes('Seattle and Metro Vancouver') && qualifications.includes('American Academy of Emergency Medicine'));
assert(hero.includes('class="btn outline" href="#services">View services'));
assert(!hero.includes('id="guide-open"') && !hero.includes('Ask about the practice'));
assert(!hero.includes(practice.email) && !hero.includes('data-copy="address"'));
for(const file of list)assert(!/id="guide|guide\.(js|css)|Ask a question/.test(read(file)),file);
for(const file of ['guide.js','guide.css','guide-topics.js'])assert(!fs.existsSync('dist/'+file),file);
const homeFooter=rootHome.split('<footer>')[1].split('</footer>')[0];
assert(homeFooter.includes('href="mailto:'+practice.email+'"'));
assert.equal(homeFooter.match(/data-copy="address"/g)?.length,1);
assert(hero.includes('Contact Dr. Crosbie'));
assert(hero.includes('Accepting new files')===practice.accepting);
assert(hero.includes(practice.response));
assert.equal((hero.match(/class="btn"/g)||[]).length,1);
assert(hero.includes('data-draft="intro"') && hero.includes('href="/contact/?service=intro"'));
assert(!/<(?:input|form|textarea|dialog)\b/.test(hero));
assert(summary.includes(publishedCopy['/']['a126f7421e1184620f-1']));
assert(read('services/index.html').includes(practice.referralNote));
assert(read('faq/index.html').includes(practice.referralScope));
assert(!contact.includes('value="referral"') && !read('site.js').includes('referral:'));
for(const file of list)assert(!/service=referral|Ask about a referral/.test(read(file)),file);
assert(!/fetch\(|XMLHttpRequest|sendBeacon|localStorage|sessionStorage|innerHTML|\.cookie|WebSocket|location\./.test(read('concept.js')));
// Verify every published field, including text split by trusted inline links.
for(const [route,copy] of Object.entries(publishedCopy)){
  const html=read(route.slice(1)+'index.html');
  const main=html.split('<main id="main">')[1].split('</main>')[0];
  const plain=main.replace(/<[^>]*>/g,'').replaceAll('&amp;','&').replaceAll('&lt;','<').replaceAll('&gt;','>');
  for(const [key,value] of Object.entries(copy))assert(plain.includes(value),route+' '+key);
}
const visibleFAQ=[...read('faq/index.html').matchAll(/<details id="([\w-]+)"><summary>(.*?)<\/summary><p>(.*?)<\/p><\/details>/gs)];
const hiddenFAQ=['trial-attendance','records-location','records'];
for(const id of hiddenFAQ)assert(read('faq/index.html').includes('<span id="'+id+'" aria-hidden="true"></span>'),id);
assert.equal(visibleFAQ.length,questions.length-hiddenFAQ.length);
console.log('Checked published wording and all',visibleFAQ.length,'visible FAQ answers.');

// The emblem paths must stay the same in every lockup and colour scheme.
const pathsOf=svg=>Array.from(svg.matchAll(/<path [^>]*?\bd="([^"]+)"/g),m=>m[1]);
const emblemPaths=pathsOf(read('assets/brand/Crosbie-Emblem.svg'));
assert(emblemPaths.length>0);
for (const path of ['mark.svg',...['Emblem-Dark','Horizontal','Horizontal-Dark','Stacked'].map(name=>'brand/Crosbie-'+name+'.svg')]){
 const paths=pathsOf(read('assets/'+path));
 assert.deepEqual(paths.slice(0,emblemPaths.length),emblemPaths,path);
}
assert(read('assets/mark.svg').includes('#initials-and-serpent{fill:#E6BE74}'));
console.log('Verified matching emblem geometry across the brand set and browser icon.');

// Follow fragment links including FAQ answers. Exclude the two old contact redirects.
const pageList=list.filter(file=>!file.includes('book-online')&&!file.includes('service-page'));
let fragments=0;
for(const file of pageList){
 const source=read(file);
 assert(source.includes('href="/" aria-label="Crosbie MD·JD Medico-Legal home"'));
 assert(!/href="\/homepage-preview/.test(source));
 for(const [,href] of source.matchAll(/href="([/#][^"]*)"/g)){
  const url=new URL(href,'https://example.org/'+file);
  if(url.searchParams.has('service')){
    assert.equal(url.pathname,'/contact/');
    assert(['other','intro',...routing.values()].includes(url.searchParams.get('service')));
  }
  if(!url.hash)continue;
  const target=url.pathname.slice(1)+(url.pathname.endsWith('/')?'index.html':'');
  assert(read(target).includes('id="'+url.hash.slice(1)+'"'),file+' broken anchor '+href);
  fragments++;
 }
}
console.log('Checked',fragments,'fragment links, all home links and inquiry selections.');

import {composeInquiry, drafts, serviceOrder, emailDraft, inquiryType} from './dist/inquiry.js';
const addresses=['other','intro','screening','consulting','expert'];
assert.deepEqual(Object.keys(drafts),addresses);
assert.deepEqual([...serviceOrder].sort(),[...addresses].sort());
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
 assert(!/\[|\]|attachment|medical record|patient name|file number|conflict check/i.test(body));
 return {subject,body};
}
for(const id of addresses){
 assert.equal(inquiryType(id),id);
 const draft=composeInquiry({service:id});
 const {subject,body}=readEmail(emailDraft(practice.email,draft.subject,draft.message));
 assert.equal(subject,drafts[id].subject);
 assert.equal(body,draft.message);
 assert(body.includes(drafts[id].request) && body.endsWith('Service: '+drafts[id].label),id);
 assert(body.split(/\s+/).length<=35,id);
}
for(const id of [null,'','bad','__proto__','constructor','expert&cc=other','referral']){
 assert.deepEqual(composeInquiry({service:id}),composeInquiry({service:'other'}));
}
const full=composeInquiry({service:'screening',name:'Jane Smith',organization:'Smith LLP',phone:'604 555 0100',
 jurisdiction:'British Columbia',pages:'800',deadline:'30 April',message:'Emergency department discharge.'}).message;
assert.equal(full,['Dear Dr. Crosbie,',drafts.screening.request,'Emergency department discharge.',
 'Service: Case screening\nJurisdiction: British Columbia\nApproximate pages: 800\nDeadline: 30 April',
 'Jane Smith\nSmith LLP\n604 555 0100'].join('\n\n'));
assert(drafts.intro.request.includes('medico-legal practice') && drafts.intro.request.includes('brief call'));
assert(contact.includes('id="draft"') && contact.includes('autocomplete="email"'));
assert.equal(inquiryType('cv'),'other');
const byPage=new Map([...routing.entries()].map(([slug,service])=>['services/'+slug+'/index.html',service]));
let draftsChecked=0;
for(const file of pageList){
 const src=read(file);
 const direct=[...src.matchAll(/<a class="btn" data-draft="([^"]+)"[^>]*? href="([^"]+)"/g)];
 const homepage=file==='index.html';
 if(byPage.has(file)||homepage)assert.equal(direct.length,2,file);
 if(file==='contact/index.html')assert.equal(direct.length,0);
 else assert(src.includes('id="contact-dialog"'));
 assert.equal(src.match(/id="inquiry"/g).length,1);
 assert(!src.includes('type="file"'));
 const inquiry=src.match(/<form id="inquiry"[^>]*>([\s\S]*?)<\/form>/)[1];
 const fields=[...inquiry.matchAll(/<(?:input|textarea) [^>]+>/g)].map(match=>match[0]);
 assert.deepEqual(fields.filter(field=>field.includes('required')).map(field=>field.match(/id="([^"]+)"/)[1]),['reply-name','reply-email']);
 assert(fields.find(field=>field.includes('id="reply-name"')).includes('autocomplete="name"'),file);
 const options=[...inquiry.split('<select id="inquiry-service">')[1].split('</select>')[0].matchAll(/<option value="([^"]+)">/g)].map(m=>m[1]);
 assert.deepEqual(options,serviceOrder,file);
 for(const id of ['file-jurisdiction','file-pages','file-deadline'])assert(inquiry.includes('<label for="'+id+'">'),file+' '+id);
 assert(inquiry.includes('About the file <span>(optional)</span>') && inquiry.includes('Message <span>(optional)</span>'),file);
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
console.log('Verified',draftsChecked,'contextual inquiry links, five inquiry types, the name and file detail fields and safe fallback for unknown links.');
assert(read('services/case-screening/index.html').includes(practice.findings));
assert(read('privacy-policy/index.html').includes(practice.handling));
for(const file of ['concept.js'])assert(!/fetch|XMLHttpRequest|sendBeacon|WebSocket/.test(read(file)));
console.log('Checked privacy wording and confirmed questions stay local.');
// Accuracy checks against the original /about, /services and /faq and approved updates.
const about=read('about/index.html');
for(const term of ['Schulich School of Law','George O. Forsyth Essay Prize for Excellence in Legal Research and Writing','Alistair Fraser Scholarship in Law','Stewart McKelvey in Halifax from 2011 to 2012','Vancouver General Hospital','June 2021','continues to teach and lecture on medico-legal topics at UBC','University of Washington School of Medicine','Society for Academic Emergency Medicine Award for Excellence in Emergency Medicine','Canadian Medical Protective Association','CMAJ Open','quaternary care','assisted counsel on medical malpractice files since 2021'])assert(about.includes(term),term);
for(const t of [about,qualifications]){
 assert(t.includes('serves on the clinical faculty')&&t.includes('University of Washington'));
}
for(const [topic,answer] of [['billing',publicFAQ['30d6b90b900cfd0ff4-1']],['records',publicFAQ['724c76611525b164b2-1']],['patients',publicFAQ['376cd9d46717677ed5-1']],['area',publicFAQ['bc7ffbc4aafc1af473-1']]]){
 assert(read('faq/index.html').includes(answer),topic);
}
for(const slug of ['index.html','services/index.html','services/emergency-medicine-expert-reports/index.html','contact/index.html','inquiry.js','about/index.html','faq/index.html']){
 assert(!/previously served|has also served|fee schedule|review of another|review another expert|value="review"|cancellation terms|provides her CV|illustrative question/i.test(read(slug)),slug);
}
assert.equal((read('faq/index.html').match(/<details /g)||[]).length,visibleFAQ.length);
assert(read('services/case-screening/index.html').includes('consult a specialist colleague informally'));
assert(read('services/litigation-consulting/index.html').includes('She does not draft legal documents.'));
console.log('Verified restored biography, scope limits and all',visibleFAQ.length,'visible FAQ entries.');

// Structured data: every page shares the practice, person and website, and adds its own nodes.
import {services as serviceList,site} from './content.mjs';
let nodes=0;
for(const file of pageList){
 const graph=JSON.parse(read(file).match(/application\/ld\+json">(.+?)<\/script>/)[1])['@graph'];
 const ids=new Set(graph.map(node=>node['@id']));
 for(const name of ['practice','charlotte','website'])assert(ids.has(site+'/#'+name),file+' '+name);
 const walk=value=>{
  if(Array.isArray(value))return value.forEach(walk);
  if(!value||typeof value!=='object')return;
  const keys=Object.keys(value);
  if(keys.length===1&&keys[0]==='@id')assert(ids.has(value['@id']),file+' dangling '+value['@id']);
  for(const item of Object.values(value)){
   if(typeof item==='string'&&item.includes('crosbiemedicolegal.com/'))assert(item.startsWith(site+'/')||item.startsWith('ccrosbie@'),item);
   walk(item);
  }
 };
 graph.forEach(walk);
 const path='/'+file.replace(/index\.html$/,'');
 const pageNode=graph.find(node=>node['@id']===site+path+'#webpage');
 assert(pageNode && pageNode.url===site+path,file);
 const crumbs=graph.find(node=>node['@type']==='BreadcrumbList');
 if(path==='/')assert(!crumbs);
 else assert.equal(crumbs.itemListElement.at(-1).item,site+path,file);
 const service=serviceList.find(s=>path==='/services/'+s.slug+'/');
 if(service)assert.equal(graph.find(node=>node['@type']==='Service')?.name,service.title,file);
 if(path==='/about/')assert(pageNode['@type'].includes('ProfilePage'));
 if(path==='/faq/'){
  assert(pageNode['@type'].includes('FAQPage'));
  assert.equal(pageNode.mainEntity.length,visibleFAQ.length);
  for(const [i,[,id,q,a]] of visibleFAQ.entries()){
    const entry=pageNode.mainEntity[i];
    assert.equal(entry.name,q,id);
    assert.equal(entry.acceptedAnswer.text,a.replace(/<[^>]*>/g,''),id);
  }
  for(const q of pageNode.mainEntity)assert(!/[<>]/.test(q.acceptedAnswer.text),q.name);
 }
 nodes+=graph.length;
}
const sitemap=read('sitemap.xml');
assert.equal((sitemap.match(/<url>/g)||[]).length,(sitemap.match(/<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/g)||[]).length);
console.log('Verified',nodes,'structured data nodes across',pageList.length,'pages and a dated sitemap.');
