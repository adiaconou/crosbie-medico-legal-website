// Structured data (JSON-LD) for search engines. Every page describes the same practice and
// person with stable ids, then adds its own page, breadcrumb and, where relevant, service or FAQ.
import {practice,services,questions,site,links} from './content.mjs';

const id=name=>site+'/#'+name;
const text=html=>html.replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim();
const areaServed=[{'@type':'Country',name:'Canada'},{'@type':'Country',name:'United States'}];
const organization=name=>({'@type':'Organization',name});
const credential=(name,credentialCategory,recognizedBy)=>
  ({'@type':'EducationalOccupationalCredential',name,credentialCategory,recognizedBy:organization(recognizedBy)});

const practiceNode={
  '@type':'ProfessionalService','@id':id('practice'),name:'Crosbie Medico-Legal Consulting',url:site+'/',
  email:practice.email,logo:site+'/assets/brand/touch-icon.png',image:site+'/assets/social-card.png',
  description:'Medical malpractice case screening, litigation consulting and emergency medicine expert reports for law firms in Canada and the United States.',
  areaServed,founder:{'@id':id('charlotte')},
  knowsAbout:['Medical malpractice','Emergency medicine','Standard of care','Causation','Expert witness testimony']
};
const person={
  '@type':'Person','@id':id('charlotte'),name:'Charlotte Crosbie',honorificPrefix:'Dr.',
  honorificSuffix:'JD, MHA, MD, FRCPC, FAAEM',jobTitle:'Emergency physician and medico-legal consultant',
  url:site+'/about/',image:site+'/assets/charlotte-crosbie.jpg',email:practice.email,sameAs:[links.ubc],
  worksFor:{'@id':id('practice')},
  alumniOf:[{'@type':'CollegeOrUniversity',name:'Dalhousie University'},{'@type':'CollegeOrUniversity',name:'University of British Columbia'}],
  affiliation:[organization('University of British Columbia Department of Emergency Medicine'),organization('University of Washington School of Medicine')],
  memberOf:organization('American Academy of Emergency Medicine'),
  hasCredential:[
    credential('Juris Doctor','degree','Dalhousie University'),
    credential('Master of Health Administration','degree','Dalhousie University'),
    credential('Doctor of Medicine','degree','Dalhousie University'),
    credential('Fellow of the Royal College of Physicians of Canada (FRCPC), emergency medicine','certification','Royal College of Physicians and Surgeons of Canada'),
    credential('Board certification in emergency medicine','certification','American Board of Emergency Medicine'),
    credential('Fellow of the American Academy of Emergency Medicine (FAAEM)','membership','American Academy of Emergency Medicine')
  ],
  knowsAbout:['Emergency medicine','Medical malpractice','Health law']
};
const website={'@type':'WebSite','@id':id('website'),url:site+'/',name:'Crosbie Medico-Legal',
  publisher:{'@id':id('practice')},inLanguage:'en-CA'};

// Breadcrumb labels for each page below the homepage.
const sections={'/services/':'Services','/about/':'About Dr. Crosbie','/faq/':'FAQ','/resources/':'Resources',
  '/contact/':'Contact','/privacy-policy/':'Privacy'};

export function structuredData({url,title,description}){
  const canonical=site+url;
  const service=services.find(s=>url==='/services/'+s.slug+'/');
  const trail=[['Home','/'],...(service?[['Services','/services/'],[service.title,url]]:sections[url]?[[sections[url],url]]:[])];
  const pageNode={'@type':'WebPage','@id':canonical+'#webpage',url:canonical,name:title,description,
    isPartOf:{'@id':id('website')},about:{'@id':id('practice')},inLanguage:'en-CA'};
  const graph=[practiceNode,person,website,pageNode];
  if(trail.length>1){
    pageNode.breadcrumb={'@id':canonical+'#breadcrumb'};
    graph.push({'@type':'BreadcrumbList','@id':canonical+'#breadcrumb',itemListElement:trail.map(([name,path],i)=>
      ({'@type':'ListItem',position:i+1,name,item:site+path}))});
  }
  if(url==='/about/'){pageNode['@type']=['WebPage','ProfilePage'];pageNode.mainEntity={'@id':id('charlotte')}}
  if(url==='/contact/')pageNode['@type']=['WebPage','ContactPage'];
  if(url==='/faq/'){
    pageNode['@type']=['WebPage','FAQPage'];
    pageNode.mainEntity=questions.map(([q,a])=>({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:text(a)}}));
  }
  if(service){
    pageNode.mainEntity={'@id':canonical+'#service'};
    graph.push({'@type':'Service','@id':canonical+'#service',name:service.title,serviceType:service.meta,
      description:service.intro,url:canonical,provider:{'@id':id('practice')},areaServed,
      audience:{'@type':'Audience',audienceType:service.who}});
  }
  // Escape "<" so the JSON can never close the script element early.
  return JSON.stringify({'@context':'https://schema.org','@graph':graph}).replaceAll('<','\\u003c');
}
