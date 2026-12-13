// The public domain. Canonical links, the sitemap, social previews, structured data and the PDFs use it.
export const site='https://www.crosbiemedicolegal.com';
export const links={ubc:'https://emergency.med.ubc.ca/2022/11/09/charlotte-crosbie/',pubmed:'https://pubmed.ncbi.nlm.nih.gov/35042693/'};
// Update current capacity in one place when the practice changes.
export const practice={
  email:'ccrosbie@crosbiemedicolegal.com',
  accepting:true,
  response:'within one business day',
  referralNote:'As part of a file review, Dr. Crosbie can refer counsel to another medical specialist when needed.',
  referralScope:'Dr. Crosbie makes specialist referrals only as part of her work on a file. During screening, she can consult a specialist colleague informally or refer counsel for a formal opinion when needed.',
  clinicalPractice:'Dr. Crosbie practises emergency medicine primarily in Seattle, with periodic shifts in Vancouver, British Columbia.',
  appointments:'She is a clinical assistant professor in UBC’s Department of Emergency Medicine and serves on the clinical faculty in emergency medicine at the University of Washington.',
  eligibility:'Dr. Crosbie works with law firms and other organizations representing plaintiffs or defendants. She does not accept requests directly from patients or families.',
  fees:'Dr. Crosbie bills hourly. For an estimate, include the service, jurisdiction, approximate page count and any deadline.',
  screeningBilling:'Yes. Screening is billed hourly, even if Dr. Crosbie concludes that the claim is unlikely to be viable. This includes the time spent reviewing the records and explaining her findings.',
  serviceArea:'She consults with firms across Canada and in all U.S. states by phone or video. Records can be shared electronically once you have agreed on a transfer method.',
  records:'A complete set of relevant records is preferable. A detail that seems unrelated at first may change the assessment. Flag any missing records and agree on a transfer method with Dr. Crosbie before sending documents.',
  consultingArea:'She consults with law firms across Canada and the United States by phone and video.',
  location:'Based in Seattle, Dr. Crosbie works with law firms across Canada and the United States by phone and video.',
  handling:'If your firm requires records to stay in Canada, mention that in your first inquiry. Confirm where records may be accessed and stored with Dr. Crosbie before sending any identifying information or documents.',
  role:'A screening or consultation does not commit Dr. Crosbie to a later expert role. If you may need a report or testimony on the same file, raise that before the initial review. Dr. Crosbie considers each request individually and limits formal opinions to emergency medicine.',
  attendance:'Ask Dr. Crosbie directly about her experience in a particular court and her availability to testify. Include the jurisdiction, hearing or trial date and whether attendance would be in person or by video. She considers requests for testimony on a case-by-case basis.',
  findings:'Dr. Crosbie usually discusses her findings with counsel by phone and provides a written summary. She assesses whether the available medical evidence supports the claim. A formal expert report is a separate request.',
  incomplete:'You can inquire while records are outstanding. Flag the gaps without sending documents. Dr. Crosbie can review the material available to her. A complete record is preferable. Additional records may change the assessment.',
  review:'Timing depends on the size of the file and the scope of the review. Dr. Crosbie will work with you to agree on a completion date that meets your needs.'
};
export const services=[
{slug:'case-screening',id:'screening',title:'Case screening',meta:'Medical Malpractice Case Screening for Plaintiff Lawyers',short:'An initial review for plaintiff counsel, usually followed by a call and a written summary.',intro:'Before investing in formal reports, plaintiff counsel can ask Dr. Crosbie to assess the medical basis of a potential malpractice claim.',question:'Should we invest in a formal opinion?',answer:'Discuss concerns about care, causation and gaps in the records. Screening usually includes a call and a written summary.',
sections:[
['What you receive',practice.findings],
['Standard of care and causation','Dr. Crosbie considers concerns about the care provided and whether they may have affected the outcome. These questions may require opinions from different specialists. Screening helps counsel decide whether to obtain those opinions.'],
['Identifying the appropriate specialist','During screening, Dr. Crosbie can consult a specialist colleague informally. If a question requires a formal opinion in another field, she can refer counsel to an appropriate specialist. Her own <a class="inline" href="/services/emergency-medicine-expert-reports/">formal expert reports</a> are limited to emergency medicine.']],
note:['Records for screening','A complete set of relevant records is preferable. A detail that seems unrelated at first may change the assessment.','What records will be needed?','/faq/#records'],who:'Plaintiff counsel assessing a potential claim.',request:'Include the jurisdiction, approximate page count and any deadline for deciding whether to proceed.',faq:[16,1,19,14,4]},
{slug:'litigation-consulting',id:'consulting',title:'Litigation consulting',meta:'Medical Malpractice Litigation Consulting for Lawyers',short:'Review of medical evidence for plaintiff and defence counsel preparing for discovery, mediation or trial.',intro:'Dr. Crosbie helps plaintiff and defence counsel interpret clinical records, assess new evidence and prepare questions for discovery, mediation or trial.',question:'How should we approach a witness about the chart?',answer:'Check the medical accuracy of draft materials, discuss new evidence and prepare questions for discovery or trial.',
sections:[
['Review of claims and court documents','Dr. Crosbie reviews claims and court documents for medical accuracy and clarity. She can suggest corrections and identify missing medical facts. She does not draft legal documents.'],
['Prepare for examination','Dr. Crosbie helps counsel prepare questions for discovery, direct examination and cross-examination. She can explain the medical terminology behind a question and help counsel identify the information they need from a witness.'],
['Revisit the evidence as it changes','Dr. Crosbie can discuss unexpected medical issues as they arise, assess new evidence and help counsel focus on the key medical questions for mediation or trial. If the file calls for another opinion, she can refer counsel to a specialist. For a formal emergency medicine opinion, see <a class="inline" href="/services/emergency-medicine-expert-reports/">expert reports and testimony</a>.']],
note:['Preparing for discovery','Dr. Crosbie offers flexible scheduling for phone or video consultations. Include your preparation dates and any deadlines in your inquiry.','Arranging a preparation call','/faq/#discovery-preparation'],who:'Plaintiff and defence counsel working on an active file.',request:'Include your side, the jurisdiction, stage of litigation, estimated page count and next deadline.',faq:[18,4,14,11]},
{slug:'emergency-medicine-expert-reports',id:'expert',title:'Expert reports and testimony',meta:'Emergency Medicine Expert Witness and Reports in Canada and the U.S.',short:'Independent emergency medicine opinions and testimony for plaintiff and defence counsel.',intro:'Dr. Crosbie considers requests for independent expert reports and testimony in emergency medicine from both plaintiff and defence counsel in Canada and the United States.',question:'Do we need a formal emergency medicine opinion?',answer:'Request an independent report or testimony on emergency care. Dr. Crosbie considers each request individually.',
sections:[
['Is the question within emergency medicine?','Dr. Crosbie limits formal expert opinions to emergency medicine. If the file involves several specialties, she can identify questions that require a different expert and refer counsel to a specialist colleague.'],
['An independent assessment','Dr. Crosbie assesses the evidence independently, regardless of which party requests the opinion. Her experience in both large referral hospitals and settings with fewer resources informs her assessment of the care available in each setting.'],
['Reports and testimony','Please indicate whether you need a written report, testimony or both. Include the report deadline and any hearing or trial date when checking availability. Please confirm the scope of any report or testimony separately from <a class="inline" href="/services/case-screening/">case screening</a> or <a class="inline" href="/services/litigation-consulting/">litigation consulting</a>.']],
note:['After a screening','Dr. Crosbie considers requests for formal opinions and testimony on a case-by-case basis.','Expert work after a review','/faq/#expert-role'],who:'Plaintiff and defence lawyers seeking an emergency medicine expert.',request:'Include your side, the jurisdiction, estimated page count and any report or hearing dates.',faq:[14,15,8,4]}
];
export const questions=[
['Who can request a review?',practice.eligibility],
['Can screening cover other medical specialties?','Yes. <a class="inline" href="/services/case-screening/">Case screening</a> can identify concerns across several areas of medicine and help counsel decide which specialists to consult. Formal reports by Dr. Crosbie are limited to emergency medicine.'],
['Does Dr. Crosbie work with both sides?','Yes. Dr. Crosbie provides <a class="inline" href="/services/litigation-consulting/">litigation consulting</a> to both plaintiff and defence counsel and considers requests for <a class="inline" href="/services/emergency-medicine-expert-reports/">expert reports and testimony</a> from either side. <a class="inline" href="/services/case-screening/">Case screening</a> is for plaintiff firms. All opinions are independent.'],
['What records will be needed?',practice.records+' Include the surrounding encounters, nursing observations, orders, results and follow-up where relevant. The <a class="inline" href="/resources/">case review checklist</a> can help your team prepare.'],
['How long does a review take?',`${practice.review} Include the approximate page count and any upcoming limitation date, hearing or other deadline in your first inquiry.`],
['Is Dr. Crosbie accepting new files?',`${practice.accepting?'Yes. Dr. Crosbie is currently accepting new files.':'Please check with Dr. Crosbie about new files.'} She replies to inquiries ${practice.response}. For a review, she will confirm the completion date with you separately.`],
['How do I contact Dr. Crosbie?','Email <a href="mailto:ccrosbie@crosbiemedicolegal.com" class="inline">ccrosbie@crosbiemedicolegal.com</a> or <a class="inline" href="/contact/">start an inquiry</a> with the service, jurisdiction and timing. Omit names, file numbers, medical details and attachments. Ask Dr. Crosbie about conflicts and how to transfer records before sharing a file.'],
['Where does Dr. Crosbie practise and offer consultations?',`${practice.clinicalPractice} ${practice.serviceArea} Please include the jurisdiction when asking about a file.`],
['How are fees charged, and how do I request a CV?',practice.fees+' <a class="inline" href="/contact/?service=cv">Contact Dr. Crosbie</a> to request an estimate or a current CV. You can also <a class="inline" href="/assets/charlotte-crosbie-profile.pdf">download the one-page professional profile</a> to share with your team.'],
['Does Dr. Crosbie provide legal advice?','No. She is a non-practising lawyer and provides medical consulting. She can review the medical accuracy of draft materials and help counsel prepare questions. She does not represent parties or draft legal documents.'],
['Can I request a specialist referral without a file review?',practice.referralScope],
['How do we arrange a conflict check?', 'Start with a <a class="inline" href="/contact/">brief inquiry</a> about scope and timing. Ask Dr. Crosbie what she needs to check for conflicts and how to provide it. Agree on a transfer method before sending records.'],
['Which service fits our file?', 'For a potential plaintiff claim, start with a preliminary screening. For help with existing litigation, ask about consulting. For an independent opinion on emergency care, ask about an expert report or testimony. <a class="inline" href="/services/">Compare the three services</a>.'],
['Can our records stay in Canada?',`${practice.location} ${practice.handling}`],
['Could Dr. Crosbie act as an expert after screening or consulting?',practice.role],
['How do we check trial availability and prior testimony experience?',practice.attendance],
['Can we inquire with incomplete records?',practice.incomplete],
['What will we receive after screening?',practice.findings],
['Can we arrange a call to prepare for discovery?', 'Dr. Crosbie offers flexible scheduling for phone or video calls to prepare for discovery or a deposition. Include the litigation stage and the dates for preparation and questioning in your inquiry. If you need written questions or comments on draft materials, agree on the scope and format with her in advance.'],
['Is screening billable if the claim is unlikely to be viable?',practice.screeningBilling]
];
export const groups=[
['Before you inquire',[
'Choose a preliminary screening, litigation consultation or emergency medicine opinion.',
'Note the jurisdiction, side represented and stage of the matter.',
'Estimate the volume of records and identify the date you need a response or report.']],
['After agreeing on scope and transfer',[
'Set out the question for review. Separate issues about the care provided from questions about its effect on the outcome.',
'Collect the relevant encounters before and after the event, including ambulance, triage and nursing notes where applicable.',
'Include orders, medications, investigations, consultation notes, discharge instructions and follow-up records as relevant.',
'Index the material by date and source. Flag missing pages, pending records and any gaps in the chronology.']],
['For a report or upcoming examination',[
'Identify prior opinions, pleadings or transcripts relevant to the specific instruction.',
'Confirm the questions, format, deadline and any hearing dates with Dr. Crosbie.']]
];
