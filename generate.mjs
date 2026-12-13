import {practiceGuide} from './practice-guide.mjs';
import {inquiryPanel,endpoint} from './inquiry-panel.mjs';
import {conceptPage} from './concept.mjs';
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs';
import {services,questions,groups,practice} from './content.mjs';
const email=practice.email;
const base='https://crosbie-medico-legal.adiaconou.chatgpt.site';
const ubc='https://emergency.med.ubc.ca/2022/11/09/charlotte-crosbie/';
const pub='https://pubmed.ncbi.nlm.nih.gov/35042693/';
const paths=[];
// Keep the favicon square. Browser chrome can use a different colour scheme than the page.
const emblem = readFileSync('dist/assets/brand/Crosbie-Emblem.svg','utf8');
const darkEmblem = readFileSync('dist/assets/brand/Crosbie-Emblem-Dark.svg','utf8');
const darkColours = Array.from(darkEmblem.matchAll(/<g id="([^"]+)" fill="(#[0-9A-F]+)"/gi),
  ([,id,fill]) => '#'+id+'{fill:'+fill+'}').join('');
const mark = emblem.replace('width="600" height="632" viewBox="0 0 600 632"','width="632" height="632" viewBox="-16 0 632 632"')
  .replace('</title>', '</title><style>@media (prefers-color-scheme: dark){'+darkColours+'}</style>');
writeFileSync('dist/assets/mark.svg',mark);
const brand=`<a class="brand" href="/" aria-label="Crosbie Medico-Legal home">
<img class="brand-light" src="/assets/brand/Crosbie-Horizontal.svg" width="1776" height="632" alt="">
<img class="brand-dark" src="/assets/brand/Crosbie-Horizontal-Dark.svg" width="1776" height="632" alt=""></a>`;
const printBrand=`<img class="print-brand" src="/assets/brand/Crosbie-Stacked.svg" width="1440" height="924" alt="Dr. Charlotte Crosbie, MD, JD — Medico-Legal Consulting" fetchpriority="low">`;
const line=(body,v='0 0 48 48')=>`<svg aria-hidden="true" fill="none" viewBox="${v}" stroke-linejoin="round" stroke-linecap="round" stroke="currentColor" stroke-width="1.6">${body}</svg>`;
const mail=line('<rect x="2" y="4.5" width="20" height="15" rx="2"/><path d="m3 6 9 7L21 6"/>','0 0 24 24');
const icons=[
line('<path d="M25 41H7V6h6m13 0h6v11M14 3h11v6H14zM13 16h12m-12 6h7m-7 6h5"/><g stroke="var(--brass)"><circle cx="31" cy="30" r="9.5"/><path d="m38 37 7 7m-19-14h3l2-4 2 8 1.8-4H37"/></g>'),
line('<path d="M16 42h16M11 45h26M24 9v33M7 13c6 0 10-4 17-4s11 4 17 4M3 13h4m34 0h4"/><circle cx="24" cy="6" r="2.7"/><g stroke="var(--brass)"><path d="M1 30 9 13l8 17m14 0 8-17 8 17M1 30h16Q9 40 1 30Zm30 0h16q-8 10-16 0Z"/></g>'),
line('<path d="M34 36v7H6V4h20l8 8v4M26 4v9h8M12 18h12m-12 6h8m-8 6h5m-5 7q3-5 4-1t4-1"/><g stroke="var(--brass)"><path d="m24 37 1-7L40 15q2-2 4 0t0 4L29 34zm1-7 4 4m8-16 4 4m-6 6 8-8 2 2-7 7"/></g>')];
const profilePDF='/assets/charlotte-crosbie-profile.pdf';
const briefPDF='/assets/case-review-checklist.pdf';
const nav=[['/','Home'],['/services/','Services'],['/about/','About Dr. Crosbie'],['/resources/','Resources'],['/faq/','FAQ']];
const themeToggle=`<button id="theme-switch" type="button" aria-label="Switch to dark mode" title="Switch to dark mode">
<svg class="moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 14.6A9.2 9.2 0 0 1 9.4 3.2a9.15 9.15 0 1 0 11.4 11.4Z"/></svg>
<svg class="sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.3"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4.2 4.2l2.1 2.1m11.4 11.4 2.1 2.1m0-15.6-2.1 2.1M6.3 17.7l-2.1 2.1"/></svg>
</button>`;
const copyIcon=line('<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15.5 5V4.5a2 2 0 0 0-2-2h-9a2 2 0 0 0-2 2V15a2 2 0 0 0 2 2H5"/>','0 0 24 24');
const lock=line('<rect x="4.5" y="10" width="15" height="11" rx="2"/><path d="M7.5 10V7a4.5 4.5 0 0 1 9 0v3M12 14v3"/>','0 0 24 24');
const checkIcon=line('<path d="m4 12 5 5L20 6"/>','0 0 24 24');
const copyButton=(target,label,compact=false)=>`<button type="button" class="copy-btn${compact?' compact':''}" aria-label="Copy ${label}" title="Copy ${label}" data-copy="${target}" hidden>${copyIcon}${checkIcon}<span>Copy${target==='address'?'':' '+target}</span></button>`;
const address=(where,compact=true)=>`<div class="direct-address ${where}"><a href="mailto:${email}" class="direct-mail">${email}</a>${copyButton('address','email address',compact)}</div>`;
const contactUrl=id=>'/contact/'+(id?'?service='+id:'');
function header(path,id){
if(path==='/homepage-preview/')path='/';
const isContact=path==='/contact/';
const action=isContact?'':`<a class="btn top-btn" aria-label="Contact Dr. Crosbie" href="${contactUrl(id)}">Contact<span> Dr. Crosbie</span></a>`;
return `<a href="#main" class="skip">Skip to content</a><header><div class="wrap mast">${brand}
<nav aria-label="Main navigation" id="navigation">${(isContact?[...nav,['/contact/','Contact']]:nav).map(([url,name])=>`<a href="${url}"${(url==='/'?path===url:path.startsWith(url))?' aria-current="'+(url===path?'page':'true')+'"':''}>${name}</a>`).join('')}</nav>
<div class="header-tools">${themeToggle}${action}</div>
<button class="menu" aria-expanded="false" aria-label="Open menu" aria-controls="navigation"><span></span><span></span></button></div></header>${printBrand}`;
}
const footer=id=>`<footer><div class="wrap"><div class="footmain">${brand}<div class="footlinks">${nav.slice(1).map(([raw,label])=>`<a href="${raw}">${label}</a>`).join('')}<a href="${contactUrl(id)}">Contact</a></div>${address('foot-address')}</div><div class="footfine"><span>© 2026 Dr. Charlotte Crosbie</span><span>Medico-legal consulting for law firms</span><span class="foot-pref"><button id="auto-theme" type="button" hidden>Use device theme</button><a href="/privacy-policy/">Privacy</a></span></div></div></footer><div id="copy-feedback" role="status" aria-live="polite" aria-atomic="true"></div>`;
const contact=(id='other')=>`<a class="btn" data-draft="${id||'other'}" href="${contactUrl(id)}">${mail}<span>Contact Dr. Crosbie</span></a>`;
const panel=modal=>inquiryPanel({address,copyButton,lock,mail,line,practice},modal);
const availability=`<div class="availability"><span class="capacity">${practice.accepting?'Accepting new files':'Ask about availability'}</span><span>Replies ${practice.response}</span></div>`;
const callout=(id='')=>`<section class="callout"><div class="wrap"><div><h2>${practice.accepting?'Accepting new files':'Discuss your timeline'}</h2><p>Dr. Crosbie replies ${practice.response}. Include the approximate page count and any deadline. Please omit names, medical details and attachments.</p></div><div class="callout-mail">${contact(id)}</div></div></section>`;
function page(url,title,desc,body,extra={},call=true){
const concept=url==='/homepage-preview/';
const homepage=concept||url==='/';
const hasGuide=!['/contact/','/privacy-policy/'].includes(url);
if(!concept)paths.push(url);
const canonical=concept?base+'/':base+url;
const serviceId=services.find(s=>url==='/services/'+s.slug+'/')?.id;
const schema={'@context':'https://schema.org','@type':'ProfessionalService',name:'Crosbie Medico-Legal Consulting',url:base+'/',email,areaServed:['Canada','United States'],founder:{'@type':'Person',name:'Charlotte Crosbie',honorificPrefix:'Dr.',jobTitle:'Emergency physician and medico-legal consultant',sameAs:[ubc]},...extra};
const head=`<!DOCTYPE html><html lang="en-CA"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>${concept?'<meta name="robots" content="noindex,nofollow">':''}<meta name="description" content="${desc}"><link rel="canonical" href="${canonical}"><link rel="icon" type="image/svg+xml" href="/assets/mark.svg?v=cc"><link rel="apple-touch-icon" sizes="180x180" href="/assets/brand/touch-icon.png">
<meta name="theme-color" content="#123e35"><meta name="referrer" content="strict-origin-when-cross-origin"><meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:type" content="website"><meta property="og:url" content="${canonical}"><meta property="og:image" content="${base}/assets/charlotte-crosbie.jpg"><meta property="og:locale" content="en_CA">
<script>
(()=>{
 const root=document.documentElement,device=window.matchMedia('(prefers-color-scheme: dark)');
 const key='crosbie-appearance';
 let setting;
 try{setting=localStorage.getItem(key)}catch{}
 function apply(){
   const manual=setting==='dark'||setting==='light';
   const dark=manual?setting==='dark':device.matches;
   root.dataset.theme=dark?'dark':'light';
   document.querySelector('meta[name="theme-color"]').content=dark?'#0b1f1b':'#fdfefe';
   const switcher=document.getElementById('theme-switch');
   if(!switcher)return;
   const description=dark?'Switch to light mode':'Switch to dark mode';
   switcher.title=description;
   switcher.setAttribute('aria-label',description);
   document.getElementById('auto-theme').hidden=!manual;
 }
 function choose(next){
   setting=next;
   try{if(next)localStorage.setItem(key,next);else localStorage.removeItem(key)}catch{}
   apply();
 }
 apply();
 document.addEventListener('DOMContentLoaded',()=>{
   apply();
   document.getElementById('theme-switch').addEventListener('click',()=>choose(root.dataset.theme==='dark'?'light':'dark'));
   document.getElementById('auto-theme').addEventListener('click',()=>choose(null));
 });
 device.addEventListener('change',apply);
 window.addEventListener('pageshow',()=>{try{setting=localStorage.getItem(key)}catch{}apply()});
 window.addEventListener('storage',event=>{if(event.key===key||event.key===null){setting=event.newValue;apply()}});
})();
</script>
<link rel="preload" href="/assets/display.woff" as="font" type="font/woff" crossorigin><link rel="stylesheet" href="/style.css?v=contact2">${homepage?'<link rel="stylesheet" href="/concept.css?v=guide2">':''}${hasGuide?'<link rel="stylesheet" href="/guide.css?v=5">':''}<script type="module" src="/site.js?v=questions5"></script><script type="application/ld+json">${JSON.stringify(schema)}</script></head>`;
mkdirSync('dist'+url,{recursive:true});
writeFileSync('dist'+url+'index.html',`${head}<body>${header(url,serviceId)}<main id="main">${body}${call?callout(serviceId):''}</main>${hasGuide?practiceGuide({line,url,serviceId}):''}${footer(serviceId)}${url==='/contact/'?'':panel(true)}</body></html>`);
}
const eyebrow=label=>`<div class="eyebrow">${label}</div>`;
const simpleHead=(label,h,para)=>`<section class="intro"><div class="wrap">${eyebrow(label)}<h1>${h}</h1><p>${para}</p></div></section>`;
const servicesList=`<section class="wrap services" id="services" aria-label="Consulting services">${services.map((s,i)=>`<article><div class="symbol">${icons[i]}</div><h2><a href="/services/${s.slug}/">${s.title}</a></h2><p>${s.who}</p><p>${s.answer}</p><a class="textlink" href="/services/${s.slug}/" aria-label="Read more about ${s.title.toLowerCase()}">Read more</a></article>`).join('')}</section>`;
const portrait=`<img class="portrait" loading="lazy" width="1204" height="1418" src="/assets/charlotte-crosbie.jpg" alt="Dr. Charlotte Crosbie">`;
const faqKeys=['eligibility','specialties','counsel','records','timing','availability','email-inquiry','location','fees','advice','specialist-referrals','conflict-check','choosing-a-service','records-location','expert-role','trial-attendance','incomplete-records','screening-findings','discovery-preparation','screening-fees'];
const acc=(arr,id,linked=false)=>arr.map(([q,a])=>`<details${linked?' id="'+faqKeys[questions.findIndex(pair=>pair[0]===q)]+'"':''}><summary>${q}</summary><p>${a.replaceAll('href="/contact/"','href="'+contactUrl(id)+'"')}</p></details>`).join('');
// Keep earlier links to the new design working. All home links return to the same page.
const homepageBody=conceptPage({eyebrow,contact,availability,profilePDF,line,icons});
const homepageDescription='Case screening for plaintiff lawyers, litigation consulting and emergency medicine expert reports for plaintiff and defence counsel across Canada.';
page('/','Medical Malpractice Consulting for Lawyers | Dr. Charlotte Crosbie',homepageDescription,homepageBody,{},false);
page('/homepage-preview/','For Canadian Malpractice Counsel | Dr. Charlotte Crosbie',homepageDescription,homepageBody,{},false);
page('/services/','Medico-Legal Services for Counsel | Dr. Charlotte Crosbie','Compare medical malpractice screening, litigation consulting and formal emergency medicine expert opinions for Canadian law firms.',`
${simpleHead('For law firms across Canada','Medico-legal services','Dr. Crosbie reviews potential claims, advises counsel during litigation and provides independent expert opinions in emergency medicine.')}
${servicesList}
<section class="wash"><div class="wrap service-followup"><div id="specialist-referrals"><h2>Specialist referrals</h2><p>${practice.referralNote} Referrals are not offered separately.</p></div><div><h2>Before sending records</h2><p>Use the <a class="inline" href="/resources/">case review checklist</a> to prepare an inquiry. Ask Dr. Crosbie about <a class="inline" href="/faq/#conflict-check">checking for conflicts</a> before sharing identifying information.</p></div></div></section>`);
for(const [i,s] of services.entries()){
page('/services/'+s.slug+'/',s.meta+' | Dr. Charlotte Crosbie',s.short,`
<section class="intro"><div class="wrap">${eyebrow('<a href="/services/">All services</a>')}<h1>${s.title}</h1><p>${s.intro}</p><div class="service-email">${contact(s.id)}</div><p class="mail-safety">Please omit names, file numbers, medical details and attachments.</p></div></section>
<div class="wrap body-grid"><article class="prose">${s.sections.map(([t,p])=>`<h2>${t}</h2><p>${p}</p>`).join('')}
<div class="example"><small>${s.note[0]}</small><p>${s.note[1]}</p><a class="section-link" href="${s.note[3]}">${s.note[2]}</a></div></article>
<aside><div class="symbol">${icons[i]}</div><h2>At a glance</h2><h3>Who it’s for</h3><p>${s.who}</p>${s.id==='expert'?`<h3>Clinical practice</h3><p>${practice.clinicalPractice} <a href="/about/" class="inline">View qualifications</a></p>`:''}<h3>First inquiry</h3><p>${s.request} Omit names, file numbers, medical details and attachments.</p><div class="aside-links"><a href="/resources/" class="section-link">Case review checklist</a><a href="/contact/?service=cv" class="section-link">Request CV and fees</a></div></aside></div>
<section class="wash"><div class="wrap duo"><div class="related"><h2>Related questions</h2><a href="/faq/" class="section-link">All frequently asked questions</a></div><div>${acc(s.faq.map(n=>questions[n]),s.id)}</div></div></section>`);
}
page('/about/','Dr. Charlotte Crosbie | Emergency Physician and Medico-Legal Consultant','Meet Dr. Crosbie, a Canadian-trained emergency physician, educator and non-practising lawyer consulting on medical malpractice files.',`
<section class="wash"><div class="wrap split about">${portrait.replace('lazy','eager')}<div>${eyebrow('Professional profile')}<h1>Dr. Charlotte Crosbie</h1><p class="degrees">JD, MHA, MD, FRCPC, FAAEM</p>
<p>${practice.clinicalPractice} She treats adults and children.</p>
<p>A non-practising lawyer, Dr. Crosbie founded and runs her medico-legal practice. She has advised counsel on medical malpractice files since 2021. ${practice.consultingArea}</p>
<div class="actions"><a class="btn" href="${profilePDF}" download>Download profile (PDF)</a><a class="textlink" href="/contact/?service=cv">Request CV and fees</a></div></div></div></section>
<div class="wrap body-grid"><article class="prose"><h2>From law to emergency medicine</h2>
<p>Dr. Crosbie earned her Juris Doctor from Dalhousie University’s Schulich School of Law in Halifax in 2011, alongside a Master of Health Administration. She studied health law and medical malpractice and received the George O. Forsyth Essay Prize for Excellence in Legal Research and Writing and the Alistair Fraser Scholarship in Law.</p>
<p>She articled with Stewart McKelvey in Halifax from 2011 to 2012 and was called to the Nova Scotia Bar in 2012.</p>
<p>She returned to Dalhousie to study medicine, earning her MD in 2016 and receiving the Society for Academic Emergency Medicine Award for Excellence in Emergency Medicine. She completed her five-year emergency medicine training through the University of British Columbia at Vancouver General Hospital. She received Royal College certification in June 2021. She is also certified by the American Board of Emergency Medicine.</p>
<h2>Teaching and research</h2>
<p>Dr. Crosbie is a clinical assistant professor in UBC’s Department of Emergency Medicine and serves on the clinical faculty in the Department of Emergency Medicine at the University of Washington School of Medicine.</p>
<p>At UBC, she designed the medico-legal curricula for junior and senior residents in the Royal College emergency medicine program. She has also presented on medico-legal topics at grand rounds.</p>
<p>She was first author of a 2022 study in <em>CMAJ Open</em> examining Canadian medical regulatory complaints involving residents and fellows, using Canadian Medical Protective Association data.</p>
<div class="actions"><a class="textlink" href="${ubc}">UBC faculty profile</a><a class="textlink" href="${pub}">Read the study on PubMed</a></div>
<h2>Approach to file review</h2>
<p>Dr. Crosbie has worked in quaternary care hospitals and in settings with fewer resources. That experience informs her assessment of how access to care and local resources may affect the standard of care.</p>
<p>She communicates directly with counsel and considers the strengths and weaknesses of the claim from both the plaintiff’s and the defence’s perspectives.</p></article>
<aside><h2>Qualifications</h2><h3>Emergency medicine</h3><p>Royal College of Physicians and Surgeons of Canada<br><br>American Board of Emergency Medicine</p><h3>Medicine</h3><p>MD, Dalhousie University</p><h3>Law and administration</h3><p>JD and MHA, Dalhousie University</p><p>Called to the Nova Scotia Bar in 2012. Non-practising.</p><div class="aside-links"><a class="section-link" href="/services/">Medico-legal services</a><a class="section-link" href="/#comments-heading">Comments from counsel</a></div></aside></div>`);
const faqSections=[
  ['availability-and-fees','Availability and fees','Fees and timing',[5,4,8,19,7]],
  ['services-and-scope','Services and scope','Services and scope',[12,2,1,17,18,10,9]],
  ['expert-reports','Expert reports and testimony','Expert reports',[14,15]],
  ['preparing-a-file','Preparing a file','Preparing a file',[0,6,11,13,16,3]]
];
page('/faq/','Frequently Asked Questions for Lawyers | Dr. Charlotte Crosbie','Answers on eligibility, medical records, fees, deadlines and expert reports for Canadian malpractice lawyers.',`
<section class="intro faq-intro"><div class="wrap">${eyebrow('FAQ')}<h1>Questions from counsel</h1>
<ul class="faq-topics" aria-label="FAQ topics" role="list">${faqSections.map(([id,,short])=>`<li><a class="section-link" href="#${id}">${short}</a></li>`).join('')}</ul>
</div></section>
${faqSections.map(([id,label,,nums])=>`<section class="wrap duo faq-group" aria-labelledby="${id}"><h2 tabindex="-1" id="${id}">${label}</h2><div>${acc(nums.map(n=>questions[n]),'',true)}</div></section>`).join('')}`);
page('/resources/','Medical Malpractice Case Review Checklist for Counsel | Dr. Charlotte Crosbie','A printable case review checklist for lawyers preparing medical records, and a one-page professional profile for referrals.',`
<section class="intro"><div class="wrap">${eyebrow('Resources for counsel')}<h1>Case review checklist</h1><p>Prepare for a review with your team. No case details are needed here. Selections reset when you reload the page.</p><div class="actions"><a class="btn" href="${briefPDF}" download>Download checklist (PDF)</a><a class="textlink" href="${profilePDF}" download>Download profile (PDF)</a></div></div></section>
<div class="wrap body-grid checklist"><article>${groups.map(([name,items])=>`<fieldset><legend>${name}</legend>${items.map(t=>`<label><input type="checkbox" autocomplete="off"><span>${t}</span></label>`).join('')}</fieldset>`).join('')}
<div class="actions">${contact()}<button class="textlink" id="reset" hidden>Reset checklist</button></div></article>
<aside><h2>For your team</h2><p>Review Dr. Crosbie’s <a href="/about/" class="inline">qualifications</a> and <a class="inline" href="/services/">compare services</a> with the lawyer handling the file.</p><a class="textlink" href="/contact/?service=cv">Request CV and fees</a><h3>Privacy reminder</h3><p>Use the initial inquiry for scope and timing only. Ask about <a class="inline" href="/faq/#conflict-check">conflicts</a> and confirm <a class="inline" href="/faq/#records-location">where records may be accessed and stored</a> before transfer.</p></aside></div>`);

page('/contact/','Contact Dr. Crosbie | Medico-Legal Inquiries for Lawyers','Contact Dr. Charlotte Crosbie about a file, availability, a CV or fees. Please omit patient information.',`
<section class="contact-hero">
<div class="wrap reach">
  <div class="contact-intro">
    ${eyebrow('For lawyers and legal teams')}
    <h1>Contact Dr. Crosbie</h1>
    ${availability}
  </div>
  <figure class="contact-photo"><img src="/assets/charlotte-crosbie.jpg" width="1204" height="1418" alt="Dr. Charlotte Crosbie"></figure>
  <div class="correspondence" id="contact">
    ${panel(false)}
    <div class="reach-links"><a class="section-link" href="/faq/#timing">Review timing</a><a class="section-link" href="/faq/#records-location">Sharing records</a></div>
  </div>
</div>
</section>`,{},false);
page('/privacy-policy/','Website Privacy | Crosbie Medico-Legal Consulting','How the website handles inquiries, drafts and checklist selections.',`
<div class="wrap prose privacy">${eyebrow('Site information')}<h1>Website privacy</h1><h2>Using this website</h2><p>The <a class="inline" href="/resources/">case review checklist</a>, <a class="inline" href="/contact/">inquiry draft</a> and “Ask a question” tool operate in your browser. The tool matches questions to prepared answers without sending your questions to a server. This site does not submit your selections to a case database. If you choose a light or dark theme, this site saves that preference in your browser. Select “Use device theme” in the footer to remove the saved choice. The site’s own code includes no advertising pixels or third-party analytics. The hosting provider may process technical information such as IP addresses and access logs to deliver the site.</p>
<h2>Contacting Dr. Crosbie</h2><p>${endpoint?'When you select “Send inquiry”, your browser sends your email address and message to Formspree, along with any firm or organization name and phone number you provide. Both of those details are optional. Formspree stores a copy and forwards your inquiry to Dr. Crosbie by email. See <a class="inline" href="https://formspree.io/legal/privacy-policy/" rel="noopener">Formspree’s privacy policy</a>. You can also email Dr. Crosbie directly.':'“Open email draft” opens your email application. Review and send the message there. You can also copy the message and address into your preferred email service. The website does not receive a copy of your draft.'} Email providers process messages sent by email.</p><p>Do not send confidential information, patient or party names, or medical records with an initial inquiry. Ask Dr. Crosbie about <a class="inline" href="/faq/#conflict-check">conflicts</a> and agree on a method of transferring records first. An inquiry alone does not confirm an engagement.</p>
<h2>Access to case records</h2><p>${practice.location} ${practice.handling}</p>
<h2>Communication preferences</h2><p>Text messages are used only when requested as a preferred way to communicate. Dr. Crosbie does not send marketing texts or share or sell your information to third parties for marketing purposes.</p><p>For questions about your information, contact <a class="inline" href="mailto:${email}">${email}</a>.</p></div>`,{},false);
for(const path of ['/book-online/','/service-page/medical-malpractice-case-evaluation/']){
mkdirSync('dist'+path,{recursive:true});writeFileSync('dist'+path+'index.html','<!DOCTYPE html><html lang="en-CA"><head><meta charset="utf-8"><title>Contact Dr. Crosbie</title><meta http-equiv="refresh" content="0; url=/contact/?service=screening"><link rel="canonical" href="'+base+'/contact/"></head><body><a href="/contact/?service=screening">Discuss a case with Dr. Crosbie</a></body></html>')}
writeFileSync('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+paths.map(p=>'\n  <url><loc>'+base+p+'</loc></url>').join('')+'\n</urlset>\n');
writeFileSync('dist/robots.txt','User-agent: *\nAllow: /\nSitemap: '+base+'/sitemap.xml\n');
