import {practice,services} from './content.mjs';

// Every answer links directly to its source on the site.
export const topics=[
  ['availability','Is Dr. Crosbie accepting new files?',`${practice.accepting?'Yes. Dr. Crosbie is accepting new files.':'Please contact Dr. Crosbie about new files.'} She replies to inquiries ${practice.response}. Review time depends on the size and scope of the file. She confirms a completion date with you separately.`,'Current availability','/faq/#availability','Discuss a file','/contact/'],
  ['timing','Can she meet our deadline?',`Include your approximate page count and target date when you contact Dr. Crosbie. ${practice.review}`,'Review timing','/faq/#timing','Ask about a deadline','/contact/'],
  ['side','Does she work with both sides?','Dr. Crosbie consults on active files and considers emergency medicine reports and testimony for both plaintiff and defence counsel. Case screening is for plaintiff firms.','Who she works with','/faq/#counsel','Discuss a file','/contact/'],
  ['expert','Which expert reports can she write?','Dr. Crosbie considers reports and testimony for plaintiff and defence counsel on a case-by-case basis. Her formal opinions are limited to emergency medicine. She can identify other specialists during a file review.','Reports and testimony','/services/emergency-medicine-expert-reports/','Ask about a report','/contact/?service=expert'],
  ['cv','How can I request a CV and fees?','Request a current CV and fees directly from Dr. Crosbie. For an estimate, include the type of work, jurisdiction, approximate page count and deadline. You can also download her <a class="inline" href="/assets/charlotte-crosbie-profile.pdf" download>one-page profile (PDF)</a>.','CV and fees','/faq/#fees','Request CV and fees','/contact/?service=cv'],
  ['first','What should I send first?','Start with the service you need, jurisdiction, approximate record volume and any deadline. Omit names, file numbers, medical details and attachments. Ask about conflicts and agree on a transfer method before sending records.','File checklist','/resources/','Contact Dr. Crosbie','/contact/'],
  ['contact','How do I contact Dr. Crosbie?',`Select “Contact Dr. Crosbie” to open the inquiry form or email <a class="inline" href="mailto:${practice.email}">${practice.email}</a>. She replies ${practice.response}. Please omit names, file numbers, medical details and attachments.`,'Contact instructions','/faq/#email-inquiry','Contact Dr. Crosbie','/contact/'],
  ['reply','When will I hear back?',`Dr. Crosbie replies to inquiries ${practice.response}. The time needed to complete a review depends on the size and scope of the file. She will confirm that date with you separately.`,'Response time','/faq/#availability','Discuss a file','/contact/'],
  ['services','Which service do I need?','Plaintiff counsel can request an initial screening to assess a potential claim. Counsel on either side can ask for help preparing for discovery or trial, or request an independent expert opinion in emergency medicine.','Compare services','/services/','Discuss a file','/contact/'],
  ['comments','Can I read testimonials from counsel?','The homepage includes comments from Raymond F. Wagner, K.C., Nick Hooper and Lauren Harper about their work with Dr. Crosbie.','Comments from counsel','/#comments-heading'],
  ['referrals','Can Dr. Crosbie refer us to another specialist?',practice.referralScope,'Specialist referrals','/faq/#specialist-referrals'],
  ['screening','What does a screening cover?','Dr. Crosbie screens potential claims for plaintiff counsel, including matters involving other specialties. She can consult or refer to a specialist during a review. Screening usually includes a call and written summary. Formal opinions are limited to emergency medicine.','Case screening','/services/case-screening/','Ask about screening','/contact/?service=screening'],
  ['consulting','Can she help with discovery?','Dr. Crosbie helps plaintiff and defence counsel prepare for discovery, depositions, mediation and trial, including questions for direct and cross-examination. She consults by phone or video. Discuss the format of any written work and your preparation deadline with her in advance.','Litigation consulting','/services/litigation-consulting/','Discuss consulting','/contact/?service=consulting'],
  ['area','Where does she work?',`${practice.clinicalPractice} ${practice.serviceArea} Include the jurisdiction when asking about a new file.`,'Service area','/faq/#location','Ask about location','/contact/'],
  ['profile','What are her qualifications?',`${practice.clinicalPractice} She holds Canadian and U.S. certification in emergency medicine. She earned her MD, JD and MHA at Dalhousie University and is a non-practising lawyer. ${practice.appointments}`,'Qualifications and teaching','/about/','Request her CV','/contact/?service=cv'],
  ['patients','Who can request a review?',practice.eligibility,'Who can request a review','/faq/#eligibility'],
  ['role','Can she act as an expert after screening?',practice.role,'Changing roles on a file','/faq/#expert-role','Discuss her role','/contact/?service=expert'],
  ['attendance','How do we check trial attendance and experience?',practice.attendance,'Trial availability and experience','/faq/#trial-attendance','Ask about testimony','/contact/?service=expert'],
  ['handling','Can records stay in Canada?',practice.handling,'Record access and storage','/faq/#records-location','Ask about records','/contact/'],
  ['findings','What do we receive after screening?',practice.findings,'Screening findings','/faq/#screening-findings','Ask about screening','/contact/?service=screening'],
  ['incomplete','What if records are missing?',practice.incomplete,'Incomplete records','/faq/#incomplete-records','Discuss a file','/contact/'],
  ['conflicts','How do we arrange a conflict check?','The guide cannot check for conflicts. Ask her what she needs and how to provide it. Omit names, file numbers, medical details and attachments from your first inquiry. Agree on a transfer method before sending records.','Conflict checks','/faq/#conflict-check','Prepare an inquiry','/contact/'],
  ['records','What records are needed for screening?',practice.records,'Records for review','/faq/#records','Ask about a file','/contact/?service=screening'],
  ['billing','Is screening billable if the claim is unlikely to be viable?',practice.screeningBilling,'Screening fees','/faq/#screening-fees','Ask about fees','/contact/?service=screening'],
  ['screening-cost','Can we request a screening estimate?','Contact Dr. Crosbie with the approximate page count, jurisdiction and decision deadline. Ask for a screening estimate before sending any records. Fees are discussed privately.','Fees and estimates','/faq/#fees','Request an estimate','/contact/?service=screening'],
  ['fees','Can we get a fee estimate?','Yes. Select “Contact Dr. Crosbie” to request a private estimate. Include the service, jurisdiction, approximate page count and any deadline.','Fees and estimates','/faq/#fees','Request an estimate','/contact/'],
  ['scope','How are timing and fees confirmed?','Fees are discussed privately. To request an estimate and confirm timing, include the service, jurisdiction, approximate page count and deadline. She replies to inquiries '+practice.response+'.','Timing and scope','/faq/#timing','Check timing and fees','/contact/'],
  ['limit','Can you assess my case?','This guide answers general questions about the practice. It cannot assess a claim or give medical or legal advice. Please leave out names and case details. Dr. Crosbie works with counsel and does not accept requests directly from patients or families.','Scope of practice','/faq/#advice'],
  ['privacy','Are my questions saved by this guide?','The guide matches questions to prepared answers in your browser. It does not send your questions to Dr. Crosbie or save a transcript. Closing the guide clears the selected topics. If you choose to send an inquiry, Formspree processes and stores the form separately.','Website privacy','/privacy-policy/','Contact Dr. Crosbie','/contact/'],
  ['experience','How long has she advised counsel?','Dr. Crosbie has advised counsel on medical malpractice files since 2021. For experience in a particular court or with a specific type of instruction, please ask her directly.','Professional background','/about/','Request her CV','/contact/?service=cv'],
  ['clinical','Does she treat adults and children?',`${practice.clinicalPractice} She treats adults and children. Her formal medico-legal opinions are limited to emergency medicine.`,'Clinical practice','/about/','Request her CV','/contact/?service=cv'],
  ['defence-screening','Can defence counsel request screening?','Case screening is for plaintiff counsel. Defence counsel can request litigation consulting on an active file or an independent emergency medicine opinion. Dr. Crosbie considers formal reports and testimony individually.','Services for each side','/faq/#counsel','Discuss defence work','/contact/'],
  ['compare','How does screening differ from an expert report?','Screening helps plaintiff counsel assess a potential claim. It usually includes a call and a written summary. A formal report is a separate, independent opinion in emergency medicine that either side may request.','Compare services','/services/','Discuss a file','/contact/'],
  ['drafting','Can she draft pleadings?','Dr. Crosbie can check draft claims and court documents for medical accuracy and identify missing medical facts. She does not draft legal documents or represent parties.','Litigation consulting','/services/litigation-consulting/','Discuss a draft','/contact/?service=consulting'],
  ['evidence','Does screening cover causation?','During screening, Dr. Crosbie considers both the care provided and whether it may have affected the outcome. Those questions may require different specialists. Her own formal expert opinions are limited to emergency medicine.','Scope of screening','/services/case-screening/','Ask about screening','/contact/?service=screening'],
  ['intro','How do I arrange an introductory call?',`Select “Contact Dr. Crosbie” to request a brief call. Add your email and, if helpful, a phone number. Dr. Crosbie replies ${practice.response}. Leave out names and case details.`,'Contact instructions','/faq/#email-inquiry','Request a call','/contact/'],
  ['terms','How do I confirm payment terms?','Fees and payment arrangements are discussed privately. Ask Dr. Crosbie to confirm the terms for the proposed work before proceeding. A screening is billable even if the claim appears unlikely to succeed.','Fees and estimates','/faq/#fees','Ask about fees','/contact/'],
  ['unknown','More information','I couldn’t find a published answer. Try another question. For other questions about working with Dr. Crosbie, counsel can use the contact form.','Questions from counsel','/faq/','Contact Dr. Crosbie','/contact/']
];

export function practiceGuide({line,url,serviceId}){
  const speech=line('<path d="M5.3 3.5h13.4a2.8 2.8 0 0 1 2.8 2.8v9a2.8 2.8 0 0 1-2.8 2.8H10l-5.5 3v-3.15a2.8 2.8 0 0 1-2-2.65v-9a2.8 2.8 0 0 1 2.8-2.8Z"/><path d="M9.65 8.55a2.4 2.4 0 1 1 3.64 2.07c-.85.49-1.29.94-1.29 1.74"/><circle cx="12" cy="14.95" r=".9" stroke="none" fill="currentColor"/>','0 0 24 24');
  const home = {
    screening:['findings','screening-cost','incomplete','referrals','role'],
    consulting:['consulting','drafting','timing','fees','side'],
    expert:['expert','role','attendance','timing','fees'],
    '/about/':['profile','area','experience','comments','side'],
    '/resources/':['first','records','incomplete','conflicts','handling'],
    '/services/':['compare','side','referrals','timing','fees'],
    '/faq/':['fees','timing','first','handling','conflicts']
  }[serviceId||url] || ['services','fees','timing','incomplete','handling'];
  const caption={
    '/about/':'Dr. Crosbie’s background',
    '/resources/':'Preparing a file',
    '/services/':'Choosing a service'
  }[url]||'Questions from counsel';
  const serviceLink=serviceId?'/contact/?service='+serviceId:'/contact/';
  return `<button type="button" id="guide-open" aria-haspopup="dialog" aria-controls="guide" aria-label="Ask a question" hidden>${speech}</button>
  <dialog id="guide" aria-labelledby="guide-title" data-service="${serviceId||''}" data-home="${home.join(' ')}">
    <div class="guide-head">
      ${speech}<h2 id="guide-title">Ask a question</h2>
      <button type="button" id="guide-close" aria-label="Close question panel" autofocus>${line('<path d="m5 5 14 14M5 19 19 5"/>','0 0 24 24')}</button>
    </div>
    <div class="guide-body">
      <div id="guide-controls">
        <h3 id="guide-caption">${caption}</h3>
        <button id="guide-back" type="button" hidden>Back</button>
      </div>
      <div id="guide-suggest" role="group" aria-labelledby="guide-caption"></div>
      <div id="guide-more" hidden>
        <h3>More questions</h3>
        <div id="guide-extra"></div>
      </div>
    </div>
    <form id="guide-form" autocomplete="off">
      <div><input type="text" id="guide-input" maxlength="180" aria-label="Your question" autocapitalize="sentences" autocorrect="off" placeholder="Type your question…" aria-describedby="guide-disclosure" autocomplete="off" spellcheck="false" enterkeyhint="go" required><button class="btn" type="submit">Ask</button></div>
      <p id="guide-disclosure">Answers come from this site. Questions stay in your browser. Omit names and case details.</p>
    </form>
    <div class="guide-foot"><a class="textlink" id="guide-faq" href="/faq/">All FAQs</a><a id="guide-contact" href="${serviceLink}" class="btn" aria-haspopup="dialog">Contact Dr. Crosbie</a></div>
    ${services.map(({id,request})=>`<template id="specific-${id}"><p data-for="fees">Yes. Select “Contact Dr. Crosbie” to request a private estimate. ${request}</p><p data-for="scope">Fees are discussed privately. ${request} Dr. Crosbie replies ${practice.response} and will confirm the completion date separately.</p><p data-for="timing">${request} ${practice.review}</p></template>`).join('')}
    ${topics.map(([id,q,a,label,source,,href])=>`<template id="response-${id}" data-service="${(href||'').split('=')[1]||''}"><div class="guide-row">
      <button type="button" data-practice="${id}" id="question-${id}" aria-controls="answer-${id}" aria-expanded="false"><span>${q}</span></button>
      <div class="guide-answer" id="answer-${id}" role="region" aria-labelledby="question-${id}" hidden><p>${a}</p><a href="${source}" class="guide-reference inline">${label}</a></div>
    </div></template>`).join('')}
  </dialog>
  <script type="module" src="/guide.js?v=5"></script>`;
}
