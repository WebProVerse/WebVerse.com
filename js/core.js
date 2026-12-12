/* ==========================================================================
   WEB VERSE — small shared utilities. No network, no backend.
   ========================================================================== */
(function () {
  'use strict';
  const WV = (window.WV = window.WV || {});

  WV.BUSINESS = {
    email: 'elamyirgalem@gmail.com',
    whatsapp: '256751802927',
    whatsappDisplay: '0751802927',
    instagram: 'https://www.instagram.com/elam_10/',
  };

  WV.esc = function (value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    })[c]);
  };

  WV.toDate = function (value) {
    if (!value) return null;
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? null : d;
  };

  WV.formatDate = function (value) {
    if (!value) return 'Flexible';
    const d = new Date(value + 'T00:00:00');
    return Number.isNaN(d.getTime()) ? String(value) : d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
  };

  WV.initials = function (name) {
    return String(name || '').trim().split(/\s+/).slice(0, 2).map((s) => s[0] || '').join('').toUpperCase() || 'WV';
  };

  WV.whatsappLink = function (number, text) {
    const clean = String(number || '').replace(/[^\d]/g, '');
    return `https://wa.me/${clean}${text ? '?text=' + encodeURIComponent(text) : ''}`;
  };

  WV.toast = function (message, type = 'info', timeout = 4200) {
    let stack = document.querySelector('.toast-stack');
    if (!stack) {
      stack = document.createElement('div');
      stack.className = 'toast-stack';
      stack.setAttribute('aria-live', 'polite');
      document.body.appendChild(stack);
    }
    const el = document.createElement('div');
    el.className = `toast toast--${type}`;
    el.textContent = message;
    stack.appendChild(el);
    setTimeout(() => el.remove(), timeout);
  };

  WV.clearFieldErrors = function (form) {
    form.querySelectorAll('.has-error').forEach((row) => row.classList.remove('has-error'));
    form.querySelectorAll('[data-error-for]').forEach((el) => el.remove());
  };

  WV.showFieldErrors = function (form, details) {
    WV.clearFieldErrors(form);
    Object.entries(details || {}).forEach(([name, message]) => {
      const input = form.elements[name];
      if (!input) return;
      input.closest('.field')?.classList.add('has-error');
      const hint = document.createElement('span');
      hint.className = 'field-error';
      hint.dataset.errorFor = name;
      hint.textContent = message;
      input.insertAdjacentElement('afterend', hint);
    });
    const first = form.querySelector('.has-error input, .has-error select, .has-error textarea');
    first?.focus();
  };

  WV.setLoading = function (button, loading) {
    if (!button) return;
    button.disabled = loading;
    button.classList.toggle('is-loading', loading);
  };
})();
