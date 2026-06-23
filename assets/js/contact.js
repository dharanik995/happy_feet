/* Set this to the school's full international number before launch, e.g. +919876543210. */
const SCHOOL_PHONE = '';

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('contactForm');
  if (!form) return;

  configureContactLinks();

  const submitButton = form.querySelector('[type="submit"]');
  const submitLabel = form.querySelector('.submit-label');
  const submitLoading = form.querySelector('.submit-loading');
  const status = document.getElementById('formStatus');
  const fields = ['parentName', 'childName', 'mobile', 'email', 'program', 'message'];

  const messages = {
    parentName: 'Please enter the parent’s name.',
    mobile: 'Please enter a valid mobile number (7–15 digits).',
    email: 'Please enter a valid email address.',
    program: 'Please select a program.',
    message: 'Please enter a message.'
  };

  function configureContactLinks() {
    const digits = SCHOOL_PHONE.replace(/\D/g, '');
    const hasPhone = digits.length >= 7;

    document.querySelectorAll('.contact-phone-link').forEach(link => {
      if (!hasPhone) {
        link.addEventListener('click', event => event.preventDefault());
        return;
      }
      link.href = `tel:+${digits}`;
      link.removeAttribute('aria-disabled');
      if (link.classList.contains('contact-phone-text')) link.textContent = SCHOOL_PHONE;
    });

    document.querySelectorAll('.contact-whatsapp-link').forEach(link => {
      if (!hasPhone) {
        link.addEventListener('click', event => event.preventDefault());
        return;
      }
      const text = encodeURIComponent('Hello Happy Feet, I would like to know more about admissions.');
      link.href = `https://wa.me/${digits}?text=${text}`;
      link.removeAttribute('aria-disabled');
    });
  }

  function setError(input, message = '') {
    const error = document.getElementById(`${input.id}Error`);
    input.setAttribute('aria-invalid', message ? 'true' : 'false');
    if (error) error.textContent = message;
  }

  function validPhone(value) {
    const normalized = value.replace(/[\s().-]/g, '');
    return /^\+?\d{7,15}$/.test(normalized);
  }

  function validEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
  }

  function validateField(input) {
    const value = input.value.trim();
    let error = '';

    if (input.required && !value) error = messages[input.id];
    else if (input.id === 'mobile' && !validPhone(value)) error = messages.mobile;
    else if (input.id === 'email' && !validEmail(value)) error = messages.email;

    setError(input, error);
    return !error;
  }

  fields.forEach(id => {
    const input = document.getElementById(id);
    input.addEventListener('blur', () => validateField(input));
    input.addEventListener('input', () => {
      if (input.getAttribute('aria-invalid') === 'true') validateField(input);
      status.className = 'form-status';
      status.textContent = '';
    });
  });

  function setLoading(loading) {
    submitButton.disabled = loading;
    submitButton.setAttribute('aria-busy', String(loading));
    submitLabel.hidden = loading;
    submitLoading.hidden = !loading;
  }

  form.addEventListener('submit', async event => {
    event.preventDefault();
    const valid = fields.map(id => validateField(document.getElementById(id))).every(Boolean);

    if (!valid) {
      const firstInvalid = form.querySelector('[aria-invalid="true"]');
      firstInvalid?.focus();
      status.className = 'form-status error';
      status.textContent = 'Please correct the highlighted fields and try again.';
      return;
    }

    setLoading(true);
    status.className = 'form-status';
    status.textContent = '';

    const payload = Object.fromEntries(new FormData(form).entries());
    const startedAt = performance.now();
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15_000);

    console.info('[contact-form] Submitting enquiry', {
      program: payload.program,
      hasChildName: Boolean(payload.childName),
      messageLength: payload.message?.length || 0
    });

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal
      });
      const responseText = await response.text();
      let result = {};
      try {
        result = responseText ? JSON.parse(responseText) : {};
      } catch (parseError) {
        console.error('[contact-form] API returned non-JSON data', {
          status: response.status,
          contentType: response.headers.get('content-type'),
          responsePreview: responseText.slice(0, 300),
          parseError
        });
      }

      if (!response.ok || !result.ok) {
        const error = new Error(result.message || `The server returned HTTP ${response.status}.`);
        error.code = result.code || 'CONTACT_API_ERROR';
        error.requestId = result.requestId || response.headers.get('x-request-id');
        error.status = response.status;
        throw error;
      }

      console.info('[contact-form] Enquiry sent successfully', {
        requestId: result.requestId,
        archivedToSheet: result.archivedToSheet,
        durationMs: Math.round(performance.now() - startedAt)
      });

      form.reset();
      fields.forEach(id => setError(document.getElementById(id)));
      status.className = 'form-status success';
      status.textContent = 'Thank you! Your enquiry has been saved. Our team will contact you soon.';
    } catch (error) {
      const timedOut = error.name === 'AbortError';
      const message = timedOut
        ? 'The request timed out. Please check your connection and try again.'
        : (error.message || 'The enquiry could not be sent. Please try again.');

      console.error('[contact-form] Enquiry submission failed', {
        name: error.name,
        message: error.message,
        code: error.code,
        status: error.status,
        requestId: error.requestId,
        durationMs: Math.round(performance.now() - startedAt),
        error
      });
      status.className = 'form-status error';
      status.textContent = error.requestId ? `${message} Reference: ${error.requestId}` : message;
    } finally {
      clearTimeout(timeout);
      setLoading(false);
      status.focus();
    }
  });
});
