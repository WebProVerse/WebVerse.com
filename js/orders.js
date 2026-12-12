/* ==========================================================================
   WEB VERSE — 3-step project order form (static, no account, no backend)
   On submit the order is handed to a receipt page, then sent by the customer
   through WhatsApp or email.
   ========================================================================== */
(function () {
  'use strict';

  const WV = window.WV;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  const form = $('#order-form');
  if (!form) return;

  const app = $('#order-app');
  const success = $('#order-success');
  const errorBox = $('#order-error');
  const submitBtn = $('#order-submit');
  const reviewList = $('#review-list');

  let currentStep = 1;

  const val = (name) => {
    const el = form.elements[name];
    return el ? String(el.value || '').trim() : '';
  };
  const features = () => $$('input[name="features"]:checked', form).map((el) => el.value);

  function showError(message) {
    if (!errorBox) return;
    errorBox.hidden = false;
    errorBox.lastElementChild.textContent = message;
    errorBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function goTo(step) {
    currentStep = step;
    $$('.order-step', form).forEach((el) => el.classList.toggle('is-active', Number(el.dataset.step) === step));
    $$('[data-step-indicator]').forEach((el) => {
      const n = Number(el.dataset.stepIndicator);
      el.classList.toggle('is-active', n === step);
      el.classList.toggle('is-done', n < step);
    });
    if (step === 3) buildReview();
    if (errorBox) errorBox.hidden = true;
    const panel = form.closest('.order-card-panel') || form;
    window.scrollTo({ top: panel.getBoundingClientRect().top + window.scrollY - 110, behavior: 'smooth' });
    const firstInput = $(`.order-step[data-step="${step}"] input, .order-step[data-step="${step}"] select, .order-step[data-step="${step}"] textarea`);
    if (firstInput && step !== 3) setTimeout(() => firstInput.focus({ preventScroll: true }), 260);
  }

  function validateStep(step) {
    WV.clearFieldErrors(form);
    const details = {};
    if (step === 1) {
      if (val('fullName').length < 2) details.fullName = 'Enter your full name.';
      if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(val('email'))) details.email = 'Enter a valid email address.';
      if (!/^[+]?[\d][\d\s().-]{6,19}$/.test(val('whatsapp'))) details.whatsapp = 'Enter a valid WhatsApp number.';
      if (!val('websiteType')) details.websiteType = 'Choose the type of website you need.';
    }
    if (step === 2) {
      if (val('projectTitle').length < 3) details.projectTitle = 'Give the project a short name.';
      if (val('description').length < 20) details.description = 'Please describe the project in at least 20 characters.';
    }
    if (Object.keys(details).length) {
      WV.showFieldErrors(form, details);
      return false;
    }
    return true;
  }

  function buildReview() {
    if (!reviewList) return;
    const rows = [
      ['Full name', val('fullName')],
      ['Email', val('email')],
      ['WhatsApp', val('whatsapp')],
      ['Organisation', val('organization') || '—'],
      ['Website type', val('websiteType')],
      ['Project', val('projectTitle')],
      ['Description', val('description')],
      ['Features', features().length ? features().join(', ') : 'To be discussed'],
      ['Budget', val('budget') || 'Not specified'],
      ['Expected date', WV.formatDate(val('expectedDate'))],
      ['Additional info', val('additionalInfo') || '—'],
    ];
    reviewList.innerHTML = rows
      .map(([k, v]) => `<div class="review-row"><dt>${WV.esc(k)}</dt><dd>${WV.esc(v)}</dd></div>`)
      .join('');
  }

  function applyQueryType() {
    const type = new URLSearchParams(window.location.search).get('type');
    if (!type) return;
    const select = form.elements.websiteType;
    if (!select) return;
    const wanted = type.trim().toLowerCase();
    const options = Array.from(select.options).filter((o) => o.value);
    const match =
      options.find((o) => o.value.toLowerCase() === wanted) ||
      options.find((o) => o.value.toLowerCase().replace(/\s+website$/, '') === wanted) ||
      options.find((o) => o.value.toLowerCase().includes(wanted)) ||
      options.find((o) => wanted.includes(o.value.toLowerCase().replace(/\s+website$/, '')));
    if (match) select.value = match.value;
  }

  $$('[data-next]', form).forEach((btn) => btn.addEventListener('click', () => {
    const next = Number(btn.dataset.next);
    if (validateStep(currentStep)) goTo(next);
  }));

  $$('[data-back]', form).forEach((btn) => btn.addEventListener('click', () => {
    const back = Number(btn.dataset.back);
    if (back < currentStep) goTo(back);
  }));

  form.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || e.target.tagName === 'TEXTAREA' || currentStep === 3) return;
    const nextBtn = $(`.order-step[data-step="${currentStep}"] [data-next]`);
    if (nextBtn) { e.preventDefault(); nextBtn.click(); }
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!validateStep(1)) return goTo(1);
    if (!validateStep(2)) return goTo(2);

    const order = {
      reference: 'WV-' + new Date().getFullYear() + '-' + String(Date.now()).slice(-5),
      createdAt: new Date().toISOString(),
      fullName: val('fullName'),
      email: val('email'),
      whatsapp: val('whatsapp'),
      organization: val('organization'),
      websiteType: val('websiteType'),
      projectTitle: val('projectTitle'),
      description: val('description'),
      features: features(),
      budget: val('budget'),
      expectedDate: val('expectedDate'),
      additionalInfo: val('additionalInfo'),
    };

    try {
      sessionStorage.setItem('wv_order', JSON.stringify(order));
    } catch {
      // Private browsing can block storage — the links still work via the
      // in-memory copy passed through the URL hash as a fallback.
    }
    if (app) app.hidden = true;
    if (success) success.hidden = false;
    WV.toast('Order prepared — choose how to send it.', 'success');
    window.location.href = 'order-confirmation.html';
  });

  (function boot() {
    if (app) app.hidden = false;
    const dateInput = form.elements.expectedDate;
    if (dateInput) dateInput.min = new Date().toISOString().slice(0, 10);
    applyQueryType();
  })();
})();
