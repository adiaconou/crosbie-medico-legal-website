import {drafts,serviceOrder,limits} from './dist/inquiry.js';

// Public Formspree integration link. Leave empty until the mailbox owner verifies it.
export const endpoint = 'https://formspree.io/f/maejowoq';
if (endpoint && !/^https:\/\/formspree\.io\/f\/[a-zA-Z0-9_-]{6,64}$/.test(endpoint)) {
  throw new Error('Expected a public Formspree form link.');
}

export function inquiryPanel({address,copyButton,lock,mail,line,practice},modal) {
  const form=`<div class="inquiry-panel" id="draft">
    <form id="inquiry" method="post" data-endpoint="${endpoint}" hidden>
      <p id="preview-label" hidden>Preview only. Nothing will be sent.</p>
      <div class="optional-contact">
        <div>
          <label for="reply-name">Your name</label>
          <input type="text" autocomplete="name" id="reply-name" maxlength="${limits.name}" required>
        </div>
        <div id="reply-field" hidden>
          <label for="reply-email">Your email</label>
          <input type="email" autocomplete="email" inputmode="email" autocapitalize="off" spellcheck="false" id="reply-email" maxlength="254" placeholder="you@lawfirm.com" disabled required>
        </div>
      </div>
      <div class="optional-contact">
        <div>
          <label for="reply-organization">Firm or organization <span>(optional)</span></label>
          <input type="text" autocomplete="organization" id="reply-organization" maxlength="${limits.organization}">
        </div>
        <div>
          <label for="reply-phone">Phone number <span>(optional)</span></label>
          <input type="tel" autocomplete="tel" id="reply-phone" maxlength="${limits.phone}">
        </div>
      </div>
      <div>
        <label for="inquiry-service">Service</label>
        <select id="inquiry-service">${serviceOrder.map(id=>`<option value="${id}">${drafts[id].label}</option>`).join('')}</select>
      </div>
      <div class="file-details" role="group" aria-labelledby="file-details-label">
        <p class="group-label" id="file-details-label">About the file <span>(optional)</span></p>
        <div class="optional-contact">
          <div>
            <label for="file-jurisdiction">Jurisdiction</label>
            <input type="text" id="file-jurisdiction" maxlength="${limits.jurisdiction}" autocomplete="off" placeholder="e.g. Ontario">
          </div>
          <div>
            <label for="file-pages">Approximate pages</label>
            <input type="text" inputmode="numeric" id="file-pages" maxlength="${limits.pages}" autocomplete="off" placeholder="e.g. 800">
          </div>
          <div>
            <label for="file-deadline">Deadline</label>
            <input type="text" id="file-deadline" maxlength="${limits.deadline}" autocomplete="off" placeholder="e.g. 30 April">
          </div>
        </div>
      </div>
      <div>
        <label for="message">Message <span>(optional)</span></label>
        <textarea id="message" aria-describedby="privacy-note" maxlength="${limits.message}" rows="4" autocomplete="off" placeholder="Briefly describe the question or the help you need."></textarea>
      </div>
      <input type="text" id="website" name="_gotcha" tabindex="-1" autocomplete="off" hidden>
      <p id="privacy-note">${lock}<span>Please omit patient and party names, file numbers, medical details and other confidential information.</span></p>
      <p id="delivery-status" role="alert" hidden></p>
      <div class="inquiry-actions">
        <button class="btn" type="submit" id="send-inquiry">${mail}<span>Send inquiry</span></button>
        ${copyButton('message','message')}
      </div>
      <p id="delivery-note" hidden>Formspree processes and stores inquiries. <a href="/privacy-policy/" class="inline" target="_blank" rel="noopener">Privacy</a></p>
    </form>
    <div hidden id="inquiry-sent" tabindex="-1" role="status">
      <h3>Inquiry sent</h3>
      <p>Thank you. Dr. Crosbie will reply ${practice.response}.</p>
      <button type="button" class="section-link" id="new-inquiry">Write another message</button>
    </div>
    <noscript><p>Email Dr. Crosbie with the service you need, the jurisdiction, the approximate page count and any deadline.</p></noscript>
    ${address('alternate-contact',true,'Or email')}
    <div id="inquiry-feedback" role="status" aria-live="polite"></div>
  </div>`;
  if(!modal)return form;
  return `<dialog id="contact-dialog" aria-labelledby="contact-title" aria-describedby="contact-response">
    <div class="inquiry-heading">
      <h2 id="contact-title">Contact Dr. Crosbie</h2>
      <button type="button" aria-label="Close contact form" id="contact-close">${line('<path d="m6 6 12 12M6 18 18 6"/>','0 0 24 24')}</button>
    </div>
    <p id="contact-response">Replies ${practice.response}</p>
    ${form}
  </dialog>`;
}
