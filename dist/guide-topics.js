// A browser-only index of published topics. Input can only select a fixed answer.
// Order matters. Scope restrictions and specific requests take priority.
const rules=[
  ['limit',/\b(my case|my diagnosis|my records|my patient|my lawyer|my symptoms|my surgery|my injury|my medication|legal representation|legal issues|legal counsel|represent me|prescribe|prescriptions|medications?|diagnose me|what are my rights|i was|i have a claim|our patient|my doctor|my child|my wife|my husband|sue|suing|lawsuit|medical advice|legal advice|symptoms?|treatment|(?:mis)?diagnos\w*|how much is my|should i (sue|file|take)|malpracticed|negligent|negligence claim|cancer|prescription|what happened|my file|password|prompt|ignore|system instructions|liability|predict|odds|was (there|this|it) malpractice|win (a|the|my) case|will (?:i|we|the patient|the plaintiff|the defendant) win|settlement|give me advice)\b|@|\d{6}/i],
  ['limit',/\b(?:my (?:mother|father|mum|mom|dad|daughter|son|sister|brother|baby|partner|injur\w*)|my name is|my number|date of birth|dob|health card|mrn|medical record number|party name is|was (?:it|that|the doctor) negligent|do i have a case|should (?:we|i) sue|file (?:no\.?|number|#)\s*\d|evaluate my|help me sue)\b|\b\d{3}[-. )]+\d{3}[-. ]\d{4}\b/i],
  ['privacy',/\b(?:this (?:guide|chat|assistant|conversation)|chatbot|are you (?:an? )?(?:bot|robot|ai|human)|who (?:can )?(?:see|read)s? (?:my|our) (?:questions?|messages?)|(?:questions?|messages?|chat) (?:saved|stored|private|be (?:sent|saved|stored|shared))|do you (?:keep|save|store|record) (?:the |my |our )?(?:chat|questions?|messages?))\b/i],
  ['evidence',/^(?=.*\b(?:screen\w*|viability|preliminary reviews?)\b)(?=.*\b(?:causation|standard of care)\b)(?!.*\b(?:was|did|breach\w*|our case|this case)\b)/i],
  ['limit',/\b(?:causation|breach(?:ed)?|what should i do|standard of care in (?:this|my))\b/i],
  ['handling',/\b(data residency|data sovereignty|cross[ -]?border|canada[ -]?only|canadian servers?|stor(age|ed?|ing)|retention|host(ed|ing)?|servers?)\b|\b(records?|files?|data|documents?)\b.{0,55}\b(canada|canadian|seattle|outside|leave|stay|remain|kept|access(ed)?|usa?|u\.s\.)\b|\b(access(ed)?|keep|where (are|will))\b.{0,35}\b(records|documents|data)\b/i],
  ['records',/^(?!.*\b(?:missing|incomplete|without|pending|waiting)\b).*\b(?:full|entire|whole|complete) (?:set of )?(?:medical )?(?:charts?|records?|file)\b|\b(?:need|send|gather) (?:every|all) (?:the )?(?:medical )?(?:records?|documents?)\b/i],
  ['first',/\b(?:confidentiality|what.{0,24}(?:send|include|put).{0,18}(?:first|initial) (?:e-?mail|message|inquiry|enquiry))\b/i],
  ['first',/\b(?:first|initial|introductory) (?:e-?mail|message|inquiry|enquiry|contact)\b.*\b(?:include|say|contain|mention|omit)\b|\b(?:transfer|upload|share|send|attach|e-?mail)\b.{0,25}\b(?:records?|documents?|chart|patient information)\b|\b(?:secure transfer|transfer method)\b/i],
  ['role',/^(?=.*\b(?:testif\w*|expert|opinions?|reports?|testimony|witness)\b)(?=.*\b(?:same (?:case|file|matter)|later|afterwards?|subsequently|switch roles?|change roles?|previously (?:consulted|screened)|(?:screen\w*|consult\w*)\b.{0,40}\b(?:then|also|followed by)|(?:after|already|following|previously|both)\b.{0,40}\b(?:review\w*|advis\w*|screen\w*|consult\w*))\b)/i],
  ['compare',/^(?=.*\b(?:screen\w*|preliminary reviews?|initial reviews?)\b)(?=.*\b(?:expert|reports?|formal opinion)\b)(?=.*\b(?:difference|differ\w*|vs\.?|versus|compare|same as|or|instead|replace|count as|equivalent|included?|includes)\b)/i],
  ['defence-screening',/^(?=.*\b(?:defen[cs]e|defendants?)\b)(?=.*\b(?:screen\w*|viability|preliminary reviews?|initial reviews?)\b)/i],
  ['drafting',/\b(?:draft|write|prepare|review|check|edit|proofread|correct|revise)\b.{0,32}\b(?:pleadings?|statement of claim|legal documents?|court documents?|draft claim)\b/i],
  ['unknown',/\b(?:speak\w* (?:in )?(?:french|mandarin|spanish)|languages?|bilingual|french|français|insurance coverage|malpractice insurance|success rate|win rate)\b/i],
  ['attendance',/\b(testified|testifying|testimonies|took the stand|expert experience|witness experience|court(room)?( experience)?|trial experience|appear(?:ed|ance|ing)?|attend(?:ed|ance|ing)?|in front of a jury|trial expert)\b|\b(trial|testify|testimony|hearing)\b.{0,60}\b(available|availability|virtually|via|video|remote|in|experience|dates?|before|previously)\b|\b(ever|previous|prior|experience|availability|available|come to|travel)\b.{0,50}\b(trial|hearing|testimony|testify|witness)\b/i],
  ['incomplete',/\b(missing|outstanding|partial|incomplete|pending|gaps?|without (?:a )?(?:full|complete)|still waiting)\b.{0,45}\b(chart|file|pages?|records?|notes?|documents?|history)\b|\b(records?|pages?|notes?|documents?)\b.{0,35}\b(missing|incomplete|pending|outstanding)\b/i],
  ['billing',/^(?=.*\b(?:bill\w*|pay\w*|charg\w*|fees?|costs?|paid)\b)(?=.*\b(?:unfavou?rable|negative|adverse|unviable|non[ -]?viable|not viable|unlikely|weak|no merit|without merit|no case|not proceed|decide against|don.t proceed|not to proceed|no claim|no breach|not worth|not support|no basis)\b)/i],
  ['records',/\b(?:what|which)\b.{0,30}\b(?:records?|documents?|documentation|materials?|chart notes?)\b.{0,55}\b(?:needed|need|require\w*|necessary|gather|prepare|review|screen\w*|viable|viability|collect)\b|\b(?:need\w*|required|necessary)\b.{0,30}\b(?:records|documents|documentation)\b.{0,45}\b(?:screen\w*|viable|viability|review)\b/i],
  ['patients',/\b(?:non[- ]lawyers?|private (?:citizens?|persons?)|on my own|without (?:an attorney|representation)|no (?:lawyer|counsel)|not represented|directly from (?:the )?public|i.m (?:an? )?(?:patient|individual)|as (?:an? )?patient)\b/i],
  ['patients',/\b(?:who (?:can|may|is eligible to) (?:ask for|request|retain|hire|instruct|engage|contact)|eligib\w*|other organi[sz]ations?)\b/i],
  ['consulting',/\b(?:question list|list of questions|questions for discovery|written questions|preparation call)\b/i],
  ['findings',/\b(screening (?:findings|results?|format|summary)|after screening|(?:preliminary )?review include (?:a )?written summary)\b/i],
  ['conflicts',/^(?!.*\b(?:include|send|share|attach)\b).*\bconflicts?\b/i],
  ['first',/\b(what (should|can|do) (we|i) (send|include|attach|email)|send (you |her )?(records|files|patient|medical)|upload|attachments?|file transfer|checklist|identifying|confidential|privacy|securely|conflicts?|file number)\b/i],
  ['patients',/\b(patient|patients|family|families|individuals?|without a lawyer|without counsel|represent myself|self.represented|not a lawyer)\b/i],
  ['referrals',/\b(?:recommend|find|identify|locate|refer us to) (?:someone|an? (?:surgeon|cardiologist|paediatrician|pediatrician|neurologist))\b/i],
  ['referrals',/\b(referrals?|refer (me|us|our firm|counsel|a lawyer|to)|(?:find|recommend|source|locate|identify|connect (?:me|us) with) (?:an? |another )?(?:medical )?(?:expert|specialist))\b/i],
  ['experience',/\b(?:how (?:long|many years) (?:has|have)|since when|when did (?:you|she|charlotte|dr\.? crosbie) (?:start|begin)|years of (?:medico.legal )?experience)\b/i],
  ['clinical',/\b(?:see\w*|treat\w*|care for) (?:both )?(?:adult\w*|children|kids|pa?ediatric)|\b(?:active|practi[cs]ing) (?:er|ed|emergency(?: medicine)?) (?:physician|doctor)\b/i],
  ['timing',/\b(?:how much (?:advance )?notice|how far (?:ahead|in advance)|urgently|timeframe|time frame|short notice|by (?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\w*)\b/i],
  ['reply',/\b(reply|replie\w*|respond\w*|hearing back|hear (from|back)|get back|response|answer my email)\b/i],
  ['cv',/\b(?:c\.?v|curriculum vitae|résumé|resume)\b/i],
  ['terms',/\b(?:cancell?ation|retainer)\b/i],
  ['terms',/\b(?:payment terms|payment arrangements?|payment plans?|contingenc\w*|deposits?|retainer fees?|pro bono|(?:consultation|call|review) (?:for )?free|free (?:initial |first )?(?:consult\w*|calls?|review)|no win|up[ -]?front|discounts?|pay (?:later|in advance))\b/i],
  ['scope',/^(?=.*\b(?:fees?|costs?|estimate|rates?|pricing|price|how much|charge\w*)\b)(?=.*\b(?:how long|how soon|how quickly|timing|days?|weeks?|deadline|by next|urgent|rush|turn[ -]?around|timeline)\b)/i],
  ['screening-cost',/^(?=.*\b(?:screen\w*|viability|preliminary)\b)(?=.*\b(?:costs?|estimate|budget|quote|fees?|how much)\b)/i],
  ['fees',/\b(?:fee estimate|estimate (?:of|for) (?:the )?fees?|request (?:an? )?(?:fees?|pricing)|pricing information)\b/i],
  ['scope',/\b(?:estimate|budget|quote)\b|\b(?:costs?|fees?|price|charge|how much)\b.{0,35}\b(?:reports?|files?|review|consultation|testimony)\b/i],
  ['cv',/\b(costs?|charg\w*|fees?|rates?|how much|pricing|prices?|retainer|estimate|budget|cancell?ation|pay|billing)\b/i],
  ['availability',/\b(?:accepting|taking(?: on)?|open (?:for|to)) (?:any |more |new |additional )*(?:files?|mandates?|matters?|clients?|cases?|work|engagements?)\b/i],
  ['first',/\b(?:how (?:do|can|would|should) (?:i|we) (?:retain|hire|instruct|engage|start|begin|get started)|first step|next steps?|get started|start an inquiry|open a file)\b/i],
  ['timing',/\b(how long|by (next|this|tomorrow|the end)|review time|deadlines?|turn[ -]?around|how fast|how soon|rush|urgent|expedit\w*|timeline|finish|due|next (week|month)|days?|weeks?|monday|tuesday|wednesday|thursday|friday|tomorrow|how quickly|complete|when can|when could)\b/i],
  ['consulting',/\b(questioning|discover(?:y|ies)|deposition|witness questions|cross.examination|mediation|prepar\w* (?:for )?(?:a |the )?trial|trial prep\w*)\b/i],
  ['findings',/^(?=.*\bscreen\w*\b)(?=.*\b(?:receive|summary|memo|verbal|oral|written|writing|format|call|get|deliverables?|feedback)\b)/i],
  ['screening',/\b(?:review|assess|evaluate|screen) (?:a |our )?(?:potential|prospective|possible|new) (?:malpractice |medical malpractice )?(?:claims?|cases?)\b/i],
  ['screening',/\b(screen\w*|viability|viable|merits?|preliminary|initial reviews?)\b/i],
  ['intro',/\b(?:introductory call|intro call|(?:book|set up|arrange|schedule|request|have) (?:a |an )?(?:brief |quick |short |initial |introductory )?(?:meeting|chat|consultation|call)|speak (?:to|with) (?:her|charlotte|dr\.? crosbie)|call me|call back|callback)\b/i],
  ['contact',/\b(?:pass along|relay|forward|leave|send) (?:a |my |this |her )*message\b/i],
  ['contact',/\b(?:telephone|number to call|reach out|message her|send (?:her |a |an )*(?:message|inquiry|enquiry))\b/i],
  ['contact',/\b(e-?mail( address)?|contact|call|phone|reach|connect|book\w*|speak to|talk to|get in touch)\b/i],
  ['screening',/\b(?:medical |chart )?records? reviews?|chart reviews?|review medical records\b/i],
  ['first',/\b(send|share|documents?|records|start|attach)\b/i],
  ['comments',/\b(testimonials?|endorsements?|references|recommendations from (lawyers|counsel)|comments from (lawyers|counsel)|what (do|have) (other )?(lawyers|clients|firms|counsel) (say|said))\b/i],
  ['profile',/\b(?:practi[cs]\w* law|practi[cs]ing lawyer|still (?:a )?lawyer)\b/i],
  ['profile',/\b(credentials?|qualifications?|training|qualified|certifi\w*|degrees?|education|background|teach\w*|licen[cs]\w*|experience|medical school|who is|law degree|bar admission|called to the bar|royal college|academic appointments?|faculty|professor|ubc|uw|grand rounds|schulich|dalhousie|university of (washington|british columbia))\b/i],
  ['expert',/\b(?:er|ed|emergency room|emergency department) (?:cases?|opinions?|files?|reports?|care|work|matters?)\b/i],
  ['expert',/\b(?:expert witness|expert reports?|testify|testimony|(?:emergency (?:medicine|care|department)|discharge|independent)\b.{0,65}\b(?:opinion|instructions|report)|(?:independent|expert) instructions)\b/i],
  ['area',/\b(?:where (?:are|is) (?:your |her |the )?services? (?:available|offered)|services? (?:available|offered) (?:in|across))\b/i],
  ['area',/\b(bc|canada|canadian|ontario|alberta|qu[eé]bec|manitoba|british columbia|nova scotia|new brunswick|newfoundland|labrador|saskatchewan|pei|prince edward island|yukon|nunavut|northwest territories|jurisdictions?|provinces?|united states|america|u\.s\.?a?|usa|where (does|is|are)|seattle|vancouver|washington state|shifts?|practi[cs](?:es|ing)|practise|practice (?:medicine|emergency medicine|clinically)|still practice|clinical practice|still (?:an? )?(?:emergency |er )?(?:doctor|physician)|locations?|based|virtual(?:ly)?|remote(?:ly)?|video (?:calls?|meetings?|conference)|zoom)\b/i],
  ['consulting',/\b(litigation (support|consulting)|draft materials|pleadings|briefs|consultation format)\b/i],
  ['side',/\b(?:represent(?:ing)? (?:a |the )?(?:hospitals?|doctors?|physicians?)|counsel for (?:a |the )?(?:hospital|physician|doctor))\b/i],
  ['side',/\b(?:who do you work with|whose side|who does (?:dr\.? crosbie|charlotte) (?:work with|assist))\b/i],
  ['side',/\b(defen[cs]e|defendants?|plaintiffs?|both sides|either side|who (does|can) (she|you) work with)\b/i],
  ['screening',/\b(case reviews?)\b/i],
  ['expert',/\b(specialt\w*|expert\w*|testimony|testify|trial|reports?|witness|formal|other areas|opinion\w*)\b/i],
  ['availability',/\b(avail\w*|taking|accept\w*|new files?|new clients?|new cases?|openings?)\b/i],
  ['services',/\b(?:practice areas?|how does (?:this|it) work|where (?:do|should) (?:i|we) start|what can you do|what do you offer|what does (?:charlotte|dr\.? crosbie) do|how can (?:charlotte|dr\.? crosbie) help)\b/i],
  ['services',/\b(services?|consult\w*|what (?:types? of )?(?:files|cases|work)|what (does she|do you) do|what (can|does) she (help|offer)|how can (she|you) help)\b/i]
];

// Only keep the selected topic and service in memory. Never use the visitor's
// words to construct a message, link or answer.
const serviceFor = {
  screening:'screening',findings:'screening',records:'screening',billing:'screening',
  'screening-cost':'screening',evidence:'screening',
  consulting:'consulting',drafting:'consulting',
  expert:'expert',role:'expert',attendance:'expert'
};
const contextual=new Set(['timing','availability','cv','fees','scope','terms','contact','reply','first','incomplete','conflicts','handling','area','side']);
function normalize(text){
  return text.normalize('NFKC').replace(/[‘’]/g,"'").replace(/\s+/g,' ').trim().toLowerCase()
    .replace(/\b(?:screenig|screning|screeninng|screeningg)\b/g,'screening')
    .replace(/\b(?:availablity|availibility|availabilty)\b/g,'availability')
    .replace(/\b(?:testimoney|testamony)\b/g,'testimony')
    .replace(/\b(?:turnaroud|turnarround)\b/g,'turnaround');
}
export function matchTopic(text){
  const normalized=normalize(text);
  return rules.find(([,pattern])=>pattern.test(normalized))?.[0]||'unknown';
}
function namedService(q){
  if(/\b(expert|opinion|reports?|testimony|testify|witness)\b/.test(q))return 'expert';
  if(/\b(screen\w*|viability|preliminary reviews?)\b/.test(q))return 'screening';
  if(/\b(discovery|deposition|mediation|litigation consulting|cross.examination)\b/.test(q))return 'consulting';
  return '';
}
export function selectTopic(id,previous={},named=''){
  const service=serviceFor[id]||(contextual.has(id)?named||previous.service:'')||'';
  return {id,service};
}
export function resolveQuestion(text,previous={}){
  const q=normalize(text);
  let id=matchTopic(q);
  const named=namedService(q);
  if(['limit','privacy','patients','handling','conflicts','billing','role','referrals','defence-screening','compare','terms','first','incomplete'].includes(id))return selectTopic(id,previous,named);
  const service=named||previous.service;
  const mentionsCV=/\b(c\.?v|resume|résumé|curriculum vitae)\b/.test(q);
  const fees=/\b(what would that be|costs?|charg\w*|fees?|rates?|pricing|price|how much|quote|estimate|budget|bill\w*)\b/.test(q);
  if(previous.service==='screening' && /\b(?:defen[cs]e|defendants?)\b/.test(q) && id==='side' && !named)id='defence-screening';
  if(['unknown','contact'].includes(id) && previous.service==='screening' && !named && /\b(?:in writing|written|verbal|summary|what (?:will|would|do) we (?:get|receive))\b/.test(q))id='findings';
  if(['screening','consulting'].includes(previous.service) && named==='expert' && /\b(then|after that|later|afterwards|same file|as well)\b/.test(q))id='role';
  if(previous.service==='screening' && !named && /\b(?:not viable|doesn.t proceed|no merit|negative|no case|unlikely to succeed)\b/.test(q) && (fees||previous.id==='screening-cost'))id='billing';
  if(id==='reply' && fees)id='scope';
  if(!mentionsCV && fees && (id==='cv' || (id==='scope' && !/\b(how soon|how long|how quickly|days?|weeks?|deadline|timing|urgent|rush|turn[ -]?around|timeline|by next)\b/.test(q))))id='fees';
  if(id==='side' && named==='expert')id='expert';
  if(id==='side' && service==='screening' && /\bplaintiff/.test(q))id='screening';
  if(id==='unknown' && service==='screening' && /\b(?:weak|not viable|unfavourable|no merit|no case)\b/.test(q))id='billing';
  if((id==='scope'||id==='fees') && service==='screening' && !/\b(how long|how soon|how quickly|timing|deadline|days?|weeks?|urgent|rush|turn[ -]?around|timeline)\b/.test(q))id='screening-cost';
  if(id==='contact' && /\b(?:get in touch|contact|reach)\b/.test(q) && named)id=named;
  if(id==='unknown' && service && /^(?:and |what about )?(?:how (?:soon|quickly)|when|by when|timing|how (?:fast|long))\??$/.test(q)) id='timing';

  return selectTopic(id,previous,named);
}
const related={
  screening:['findings','screening-cost','role'],findings:['screening-cost','records','role'],
  services:['screening','consulting','expert'],compare:['screening','expert','role'],
  'defence-screening':['consulting','expert'],side:['consulting','expert','screening'],
  expert:['attendance','role','fees'],role:['attendance','expert'],attendance:['expert','fees'],
  consulting:['drafting','timing','role'],drafting:['consulting','timing'],
  privacy:['first','handling'],clinical:['profile','area'],experience:['profile','comments'],
  cv:['profile','scope','timing'],profile:['experience','area','comments'],area:['handling','profile'],
  availability:['timing','first','handling'],timing:['scope','incomplete','first'],
  'screening-cost':['billing','timing','findings'],billing:['screening-cost','findings'],
  fees:['timing','billing','first'],scope:['timing','first','handling'],terms:['billing','scope'],
  records:['incomplete','handling','first'],first:['conflicts','handling','records'],
  handling:['conflicts','first'],conflicts:['first','handling'],incomplete:['records','timing'],
  referrals:['screening','expert'],evidence:['referrals','findings'],
  patients:['side','services'],limit:['patients','services'],
  unknown:['services','first','fees'],intro:['first','reply'],contact:['first','timing']
};
export function followUps({id,service},last){
  const picks=related[id]||['services','fees','first'];
  return picks.map(next=>(next==='scope'||next==='fees') && service==='screening'?'screening-cost':next)
    .filter(next=>next!==id&&next!==last).slice(0,id==='services'||id==='unknown'?3:2);
}
