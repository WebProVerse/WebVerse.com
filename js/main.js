/* ==========================================================================
   WEB VERSE — public site interactions (static, no backend)
   Navigation, scroll reveals, counters, portfolio filters, contact handoff
   ========================================================================== */
(function () {
  'use strict';

  const WV = window.WV;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /* ---------------- Header ---------------- */
  function initHeader() {
    const header = $('[data-header]');
    if (!header) return;

    const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    const toggle = $('[data-nav-toggle]', header);
    const mobileNav = $('#mobile-nav');
    if (toggle && mobileNav) {
      const scrim = document.createElement('div');
      scrim.className = 'nav-scrim';
      scrim.setAttribute('aria-hidden', 'true');
      header.after(scrim);

      const setOpen = (open) => {
        toggle.setAttribute('aria-expanded', String(open));
        mobileNav.classList.toggle('is-open', open);
        header.classList.toggle('is-open', open);
        scrim.classList.toggle('is-open', open);
        document.body.classList.toggle('nav-open', open);
        document.body.style.overflow = open ? 'hidden' : '';
        const icon = $('use', toggle);
        if (icon) icon.setAttribute('href', open ? 'assets/icons/icons.svg#i-close' : 'assets/icons/icons.svg#i-menu');
      };
      toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
      scrim.addEventListener('click', () => setOpen(false));
      $$('a, button', mobileNav).forEach((el) => el.addEventListener('click', () => setOpen(false)));
      window.addEventListener('resize', () => {
        if (window.innerWidth > 900 && mobileNav.classList.contains('is-open')) setOpen(false);
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && mobileNav.classList.contains('is-open')) setOpen(false);
      });
    }
  }

  /* ---------------- Active nav ---------------- */
  function initActiveNav() {
    const current = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
    $$('.nav a, .mobile-nav a[data-nav]').forEach((link) => {
      const href = (link.getAttribute('href') || '').split('/').pop().toLowerCase();
      if (!href || href === '#') return;
      if (href === current || (current === '' && href === 'index.html')) {
        link.classList.add('is-active');
        link.setAttribute('aria-current', 'page');
      }
    });
  }

  /* ---------------- Scroll reveal ---------------- */
  function initReveal() {
    const items = $$('[data-reveal]');
    if (!items.length) return;
    if (!('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }),
      { rootMargin: '0px 0px -8% 0px', threshold: 0.12 }
    );
    items.forEach((el) => observer.observe(el));
  }

  /* ---------------- Counters ---------------- */
  function animateCount(el) {
    const target = parseFloat(el.dataset.count || '0');
    const decimals = (el.dataset.count.split('.')[1] || '').length;
    const start = performance.now();
    function frame(now) {
      const p = Math.min(1, (now - start) / 1300);
      el.textContent = (target * (1 - Math.pow(1 - p, 3))).toFixed(decimals);
      if (p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  function initCounters() {
    const counters = $$('[data-count]');
    if (!counters.length) return;
    if (!('IntersectionObserver' in window)) {
      counters.forEach((el) => (el.textContent = el.dataset.count));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        animateCount(entry.target);
        observer.unobserve(entry.target);
      }),
      { threshold: 0.5 }
    );
    counters.forEach((el) => observer.observe(el));
  }

  /* ---------------- Portfolio filters ---------------- */
  function initFilters() {
    const buttons = $$('[data-filter]');
    if (!buttons.length) return;
    const cards = $$('[data-work-type]');
    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.dataset.filter;
        buttons.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', String(active));
        });
        cards.forEach((card) => {
          const match = filter === 'all' || card.dataset.workType === filter;
          card.hidden = !match;
          if (match) {
            card.classList.remove('is-visible');
            void card.offsetWidth;
            card.classList.add('is-visible');
          }
        });
        const label = $('[data-filter-count]');
        if (label) label.textContent = `${cards.filter((c) => !c.hidden).length} projects`;
      });
    });
  }

  /* ---------------- Misc ---------------- */
  function initMisc() {
    $$('[data-year]').forEach((el) => (el.textContent = String(new Date().getFullYear())));
    $$('a[href^="#"]').forEach((link) => {
      link.addEventListener('click', (e) => {
        const id = link.getAttribute('href');
        if (!id || id === '#' || id.length < 2) return;
        const target = document.getElementById(id.slice(1));
        if (!target) return;
        e.preventDefault();
        window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - 92, behavior: 'smooth' });
      });
    });
  }

  /* ---------------- Contact form: hand off to WhatsApp / email ---------------- */
  function initContactForm() {
    const form = $('#contact-form');
    if (!form) return;

    const success = $('#contact-success');
    const errorBox = $('#contact-error');
    const consent = $('#c-consent');

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      WV.clearFieldErrors(form);
      if (errorBox) errorBox.hidden = true;

      const data = Object.fromEntries(new FormData(form).entries());
      const details = {};
      if (!String(data.name || '').trim()) details.name = 'Please enter your name.';
      if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(String(data.email || ''))) details.email = 'Enter a valid email address.';
      if (String(data.message || '').trim().length < 10) details.message = 'Please write at least 10 characters.';
      if (Object.keys(details).length) {
        WV.showFieldErrors(form, details);
        return;
      }
      if (consent && !consent.checked) {
        WV.toast('Please confirm we may contact you about this enquiry.', 'error');
        consent.focus();
        return;
      }

      const text = [
        'WEB VERSE — WEBSITE ENQUIRY',
        '',
        `Name: ${data.name}`,
        `Email: ${data.email}`,
        data.phone ? `Phone / WhatsApp: ${data.phone}` : null,
        data.subject ? `Subject: ${data.subject}` : null,
        '',
        'Message:',
        data.message,
      ].filter((line) => line !== null).join('\n');

      let options = $('#contact-send-options');
      if (!options) {
        options = document.createElement('div');
        options.id = 'contact-send-options';
        options.className = 'send-options';
        (success || form).insertAdjacentElement('afterend', options);
      }
      options.innerHTML = `
        <p>Choose how to send your enquiry. Your message is ready below — press send in the app that opens.</p>
        <div class="btn-row">
          <a class="btn btn-primary" target="_blank" rel="noopener" href="${WV.esc(WV.whatsappLink(WV.BUSINESS.whatsapp, text))}">Send on WhatsApp</a>
          <a class="btn btn-ghost" href="mailto:${WV.BUSINESS.email}?subject=${encodeURIComponent('Website enquiry — ' + (data.subject || data.name))}&body=${encodeURIComponent(text)}">Send by Email</a>
        </div>`;
      options.hidden = false;
      if (success) {
        success.lastElementChild.textContent = 'Almost there — choose WhatsApp or email to send your enquiry.';
        success.hidden = false;
      }
      options.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initHeader();
    initActiveNav();
    initReveal();
    initCounters();
    initFilters();
    initMisc();
    initContactForm();
  });
})();
