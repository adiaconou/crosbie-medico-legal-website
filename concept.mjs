import {practice,services} from './content.mjs';
import testimonials from './testimonials.json' with {type:'json'};

const escapeText=text=>text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const serviceLinks=icons=>services.map(({id,slug,title,short},i)=>`
        <li>
          <a href="/services/${slug}/" aria-labelledby="service-${id}" aria-describedby="summary-${id}">
            <div class="service-title">${icons[i]}<h3 id="service-${id}">${escapeText(title)}</h3></div>
            <p id="summary-${id}">${escapeText(short)}</p>
          </a>
        </li>`).join('');

const quoteSource='https://www.crosbiemedicolegal.com/';
const counselComments=testimonials.map(({name,role,excerpt,text})=>`
      <article>
        <h3>${escapeText(name)}</h3>
        <p class="byline">${escapeText(role)}</p>
        <blockquote class="comment-short" cite="${quoteSource}" hidden>“${escapeText(excerpt)}”</blockquote>
        <blockquote class="comment-full" cite="${quoteSource}">“${escapeText(text)}”</blockquote>
        <button type="button" class="read-comment" aria-label="Read more from ${escapeText(name)}" aria-haspopup="dialog" aria-controls="comment-reader" hidden><span>Read more</span></button>
      </article>`).join('');

export function conceptPage({eyebrow,contact,availability,profilePDF,line,icons}){
  return `<section class="counsel-lead"><div class="wrap counsel-layout">
    <div class="lead-title">${eyebrow('For law firms in Canada and the U.S.')}
      <h1>Medical malpractice<br> <em>consulting</em></h1>
    </div>
    <figure class="lead-photo">
      <img fetchpriority="high" src="/assets/charlotte-crosbie.jpg" alt="Dr. Charlotte Crosbie" width="1204" height="1418">
      <figcaption><a href="/about/">Dr. Charlotte Crosbie</a><span>JD, MHA, MD, FRCPC, FAAEM</span></figcaption>
    </figure>
    <div class="lead-content">
      <p>Dr. Crosbie is an emergency physician and a non-practising lawyer, certified in emergency medicine in Canada and the United States. She screens potential claims for plaintiff firms, advises plaintiff and defence counsel on medical evidence and prepares independent expert reports in emergency medicine.</p>
      ${availability}
      <div class="actions">${contact('intro')}<a class="btn outline" href="#services">View services</a></div>
    </div>
  </div></section>
  <section class="wash" id="services" aria-labelledby="services-heading" tabindex="-1">
    <div class="wrap practice-services">
      <h2 id="services-heading">Services</h2>
      <ul class="service-options" role="list">${serviceLinks(icons)}</ul>
      <div class="service-foot">
        <p class="referral-note">${practice.referralNote}</p>
        <a class="section-link" href="/services/">Read more about services</a>
      </div>
    </div>
  </section>
  <section class="wrap counsel-comments" aria-labelledby="comments-heading">
    <h2 id="comments-heading">Comments from counsel</h2>
    <div class="comments-list">${counselComments}</div>
    <dialog id="comment-reader" aria-labelledby="reader-name" aria-describedby="reader-role">
      <div class="reader-heading">
        <div><h2 id="reader-name"></h2><p class="byline" id="reader-role"></p></div>
        <button id="reader-close" type="button" autofocus aria-label="Close testimonial">${line('<path d="m5 5 14 14M5 19 19 5"/>','0 0 24 24')}</button>
      </div>
      <div class="reader-content" tabindex="0">
        <blockquote cite="${quoteSource}"></blockquote>
      </div>
    </dialog>
  </section>
  <section class="wash" id="qualifications" aria-labelledby="qualifications-heading">
    <div class="wrap professional-profile">
      <h2 id="qualifications-heading">Professional qualifications</h2>
      <div class="qualification-columns">
        <div>
          <h3>Emergency medicine</h3>
          <p>Dr. Crosbie is certified by the Royal College of Physicians and Surgeons of Canada and the American Board of Emergency Medicine, and is a Fellow of the American Academy of Emergency Medicine. ${practice.clinicalPractice}</p>
        </div>
        <div>
          <h3>Law</h3>
          <p>She earned her Juris Doctor at Dalhousie University and was called to the Nova Scotia Bar in 2012. She is a non-practising lawyer.</p>
        </div>
        <div>
          <h3>Academic appointments</h3>
          <p>${practice.appointments}</p>
        </div>
      </div>
      <div class="profile-links">
        <a href="/about/">View full qualifications</a>
        <a href="${profilePDF}" download>Download profile (PDF)</a>
        <a href="/contact/?service=cv">Request CV and fees</a>
      </div>
    </div>
  </section>
  <section class="wrap file-inquiries" aria-labelledby="new-file-heading">
    <div>
      <h2 id="new-file-heading">New file inquiries</h2>
      <p><strong>Include</strong> the service you need, jurisdiction, approximate page count and any deadline, if known.</p>
      <p>Dr. Crosbie bills hourly and replies ${practice.response}. She works with you to set a completion date based on the size and scope of the review.</p>
    </div>
    <div class="file-contact">${contact()}</div>
    <div class="inquiry-links"><a class="section-link" href="/resources/">Case review checklist</a><a class="section-link" href="/faq/">Frequently asked questions</a></div>
  </section>
  <script type="module" src="/concept.js?v=guide2"></script>`
}
