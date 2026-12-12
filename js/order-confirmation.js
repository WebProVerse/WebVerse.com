/* ==========================================================================
   WEB VERSE — order receipt + WhatsApp / email handoff
   ========================================================================== */
(function () {
  'use strict';

  const WV = window.WV;
  const $ = (s) => document.querySelector(s);

  let order = null;
  try { order = JSON.parse(sessionStorage.getItem('wv_order') || 'null'); } catch { order = null; }

  if (!order || !order.projectTitle) {
    $('#receipt-card').hidden = true;
    $('#receipt-empty').hidden = false;
    return;
  }

  const set = (id, value) => {
    const el = $(id);
    if (el) el.textContent = value || '—';
  };

  set('#receipt-ref', order.reference);
  set('#r-type', order.websiteType);
  set('#r-title', order.projectTitle);
  set('#r-org', order.organization || 'Not specified');
  set('#r-budget', order.budget || 'Not specified');
  set('#r-date', WV.formatDate(order.expectedDate));
  set('#r-name', order.fullName);
  set('#r-email', order.email);
  set('#r-phone', order.whatsapp);

  const features = $('#r-features');
  if (features) {
    features.innerHTML = (order.features && order.features.length)
      ? order.features.map((f) => `<li>${WV.esc(f)}</li>`).join('')
      : '<li>To be discussed with the team</li>';
  }
  set('#r-desc', order.description);

  if (order.additionalInfo) {
    $('#r-extra-wrap').hidden = false;
    set('#r-extra', order.additionalInfo);
  }

  const message = [
    'WEB VERSE — NEW WEBSITE ORDER',
    '',
    `Reference: ${order.reference}`,
    '',
    'THE WEBSITE',
    `Type: ${order.websiteType}`,
    `Project: ${order.projectTitle}`,
    `Organisation: ${order.organization || 'Not specified'}`,
    `Budget: ${order.budget || 'Not specified'}`,
    `Expected completion: ${WV.formatDate(order.expectedDate)}`,
    '',
    'REQUESTED FEATURES',
    ...((order.features && order.features.length) ? order.features.map((f) => '- ' + f) : ['- To be discussed']),
    '',
    'PROJECT DESCRIPTION',
    order.description,
  ];

  if (order.additionalInfo) message.push('', 'ADDITIONAL INFORMATION', order.additionalInfo);

  message.push(
    '',
    'CUSTOMER',
    `Name: ${order.fullName}`,
    `Email: ${order.email}`,
    `WhatsApp: ${order.whatsapp}`
  );

  const text = message.join('\n');
  $('#send-whatsapp').href = WV.whatsappLink(WV.BUSINESS.whatsapp, text);
  $('#send-email').href =
    `mailto:${WV.BUSINESS.email}?subject=${encodeURIComponent('Website order ' + order.reference)}&body=${encodeURIComponent(text)}`;

  document.querySelectorAll('[data-year]').forEach((el) => { el.textContent = String(new Date().getFullYear()); });
})();
