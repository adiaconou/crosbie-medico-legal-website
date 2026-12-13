// Public Formspree integration link. Leave empty until the mailbox owner verifies it.
export const endpoint = 'https://formspree.io/f/maejowoq';
if (endpoint && !/^https:\/\/formspree\.io\/f\/[a-zA-Z0-9_-]{6,64}$/.test(endpoint)) {
  throw new Error('Expected a public Formspree form link.');
}

export function inquiryPanel({address,copyButton,lock,mail,line,practice},modal) {
  const form=`<div class="inquiry-panel" id="draft">
    <form id="inquiry" method="post" data-endpoint="${endpoint}" hidden>
      <p id="preview-label" hidden>Preview only. Nothing will be sent.</p>
      <div id="reply-field" hidden>
        <label for="reply-email">Your email</label>
        <input type="email" autocomplete="email" inputmode="email" autocapitalize="off" spellcheck="false" id="reply-email" maxlength="254" placeholder="you@firm.ca" disabled required>
      </div>
      <div class="optional-contact">
        <div>
          <label for="reply-organization">Firm or organization <span>(optional)</span></label>
          <input type="text" autocomplete="organization" id="reply-organization" maxlength="160">
        </div>
        <div>
          <label for="reply-phone">Phone number <span>(optional)</span></label>
          <input type="tel" autocomplete="tel" id="reply-phone" maxlength="50">
        </div>
      </div>
      <div>
        <div class="message-label"><label for="message">Message</label><span>Edit as needed</span></div>
        <textarea id="message" aria-describedby="privacy-note" spellcheck="false" maxlength="1500" rows="6" autocomplete="off" required></textarea>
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
    <noscript><p>For an initial inquiry, please omit names, file numbers and medical details.</p></noscript>
    ${address('alternate-contact')}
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
