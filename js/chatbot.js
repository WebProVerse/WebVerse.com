/* ==========================================================================
   WEB VERSE AI ASSISTANT — floating chat widget
   Fully static: answers come from a small curated knowledge base. No server,
   no API key, no network calls — works on GitHub Pages.
   ========================================================================== */
(function () {
  'use strict';

  const WV = window.WV;
  if (!WV) return;

  const QUICK_QUESTIONS = [
    'What services do you offer?',
    'How much does a website cost?',
    'How do I start a project?',
    'Can I see your work?',
  ];

  const WELCOME =
    "Hello! Welcome to WEB VERSE. I'm your virtual assistant. I can help you learn about our website development and digital design services. What would you like to know?";

  let open = false;
  let loaded = false;
  let sending = false;
  let history = [];

  /* ---------------- Markup ---------------- */
  const launcher = document.createElement('button');
  launcher.type = 'button';
  launcher.className = 'chat-launcher';
  launcher.setAttribute('aria-label', 'Open the WEB VERSE AI assistant');
  launcher.setAttribute('aria-expanded', 'false');
  launcher.innerHTML = `
    <span class="pulse" aria-hidden="true"></span>
    <svg class="icon" aria-hidden="true"><use href="assets/icons/icons.svg#i-message"></use></svg>
    <span class="label">Ask WEB VERSE</span>`;

  const panel = document.createElement('section');
  panel.className = 'chat-panel';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', 'WEB VERSE AI assistant');
  panel.setAttribute('aria-modal', 'false');
  panel.innerHTML = `
    <header class="chat-head">
      <span class="avatar" aria-hidden="true"><svg class="icon"><use href="assets/icons/icons.svg#i-sparkles"></use></svg></span>
      <div>
        <h3>WEB VERSE AI Assistant</h3>
        <span class="status"><i aria-hidden="true"></i> Online · replies instantly</span>
      </div>
      <div class="head-actions">
        <button class="chat-icon-btn" type="button" data-chat-reset aria-label="Start a new conversation" title="New conversation">
          <svg class="icon" aria-hidden="true"><use href="assets/icons/icons.svg#i-refresh"></use></svg>
        </button>
        <button class="chat-icon-btn" type="button" data-chat-close aria-label="Close assistant">
          <svg class="icon" aria-hidden="true"><use href="assets/icons/icons.svg#i-close"></use></svg>
        </button>
      </div>
    </header>
    <div class="chat-body" data-chat-body role="log" aria-live="polite" aria-label="Conversation"></div>
    <div class="chat-quick" data-chat-quick></div>
    <div class="chat-foot">
      <form class="chat-input-row" data-chat-form>
        <textarea rows="1" placeholder="Ask about our services…" aria-label="Your message" maxlength="1000" data-chat-input></textarea>
        <button class="chat-send" type="submit" aria-label="Send message" data-chat-send>
          <svg class="icon" aria-hidden="true"><use href="assets/icons/icons.svg#i-send"></use></svg>
        </button>
      </form>
      <p class="chat-disclaimer">Automated assistant for WEB VERSE topics only. For anything urgent, message us on WhatsApp.</p>
    </div>`;

  document.body.append(launcher, panel);

  const body = panel.querySelector('[data-chat-body]');
  const quick = panel.querySelector('[data-chat-quick]');
  const form = panel.querySelector('[data-chat-form]');
  const input = panel.querySelector('[data-chat-input]');
  const sendBtn = panel.querySelector('[data-chat-send]');
  const closeBtn = panel.querySelector('[data-chat-close]');
  const resetBtn = panel.querySelector('[data-chat-reset]');

  /* ---------------- Rendering ---------------- */
  function timeLabel(value) {
    const d = WV.toDate(value) || new Date();
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  /* Turns plain assistant text into safe, lightly structured HTML:
     bullet lines become list items, **bold** becomes <strong>. */
  function formatReply(text) {
    const inline = (s) => WV.esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    const blocks = [];
    let items = [];

    const flushList = () => {
      if (items.length) {
        blocks.push(`<ul class="chat-list">${items.join('')}</ul>`);
        items = [];
      }
    };

    String(text)
      .split('\n')
      .forEach((raw) => {
        const line = raw.replace(/\s+$/, '');
        const bullet = line.match(/^\s*[•·\-*]\s+(.*)$/);
        if (bullet) {
          items.push(`<li>${inline(bullet[1])}</li>`);
          return;
        }
        flushList();
        if (!line.trim()) {
          blocks.push('<span class="chat-gap"></span>');
          return;
        }
        blocks.push(`<p>${inline(line)}</p>`);
      });

    flushList();
    return blocks.join('');
  }

  function addMessage(role, text, createdAt = null, { animate = true } = {}) {
    const wrap = document.createElement('div');
    wrap.className = `chat-msg chat-msg--${role === 'user' ? 'user' : 'bot'}`;
    if (!animate) wrap.style.animation = 'none';

    if (role !== 'user') {
      const avatar = document.createElement('span');
      avatar.className = 'mini-avatar';
      avatar.setAttribute('aria-hidden', 'true');
      avatar.innerHTML = '<svg class="icon"><use href="assets/icons/icons.svg#i-sparkles"></use></svg>';
      wrap.appendChild(avatar);
    }

    const content = document.createElement('div');
    const bubble = document.createElement('div');
    bubble.className = 'bubble';
    if (role === 'user') {
      bubble.textContent = text;
    } else {
      // Replies come from a curated knowledge base / the model as plain text
      // with bullet lines — render them as real list items so the panel reads
      // like a conversation rather than a wall of dashes.
      bubble.classList.add('bubble--rich');
      bubble.innerHTML = formatReply(text);
    }
    const time = document.createElement('span');
    time.className = 'chat-time';
    time.textContent = timeLabel(createdAt);
    content.append(bubble, time);
    wrap.appendChild(content);
    body.appendChild(wrap);
    scrollToEnd();
    return wrap;
  }

  function scrollToEnd() {
    requestAnimationFrame(() => {
      body.scrollTop = body.scrollHeight;
    });
  }

  function showTyping() {
    const el = document.createElement('div');
    el.className = 'chat-msg chat-msg--bot';
    el.dataset.typing = 'true';
    el.innerHTML = `<span class="mini-avatar" aria-hidden="true"><svg class="icon"><use href="assets/icons/icons.svg#i-sparkles"></use></svg></span>
      <div class="bubble" style="padding:0"><div class="chat-typing" aria-label="Assistant is typing"><i></i><i></i><i></i></div></div>`;
    body.appendChild(el);
    scrollToEnd();
    return el;
  }

  function renderQuick() {
    quick.innerHTML = '';
    QUICK_QUESTIONS.forEach((q) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = q;
      btn.addEventListener('click', () => {
        input.value = q;
        submitMessage();
      });
      quick.appendChild(btn);
    });
  }

  /* ---------------- Local knowledge base ---------------- */
  const OFF_TOPIC =
    "I'm here specifically to help with WEB VERSE, our website development services, digital design, and customer enquiries. How can I help you with your website project?";

  const TOPICS = [
    {
      words: ['service', 'offer', 'do you do', 'what can you', 'design', 'development'],
      answer: [
        'We design and build websites for businesses of all sizes. Our services include:',
        '• Business websites',
        '• Restaurant websites',
        '• School websites',
        '• Football academy websites',
        '• E-commerce websites',
        '• Redesigns, UI/UX design and landing pages',
        '• Maintenance and custom website solutions',
        '',
        'Tell us what you need on the order form and we will reply with scope and a quote.'
      ].join('\n'),
    },
    {
      words: ['price', 'cost', 'budget', 'how much', 'charge', 'quote', 'fee'],
      answer: 'We quote each project after we understand the scope. Choose a budget range on the order form and tell us what the website needs — we will reply with a clear, fixed quote by WhatsApp or email. We never guess a price before seeing the brief.',
    },
    {
      words: ['start', 'order', 'how do i', 'submit', 'book', 'request', 'process'],
      answer: [
        'Starting is simple:',
        '• Open the Start a Project page',
        '• Fill in your details and what you need',
        '• Review everything on the summary page',
        '• Send it to us on WhatsApp or email',
        '',
        'No account needed. We reply within one working day.'
      ].join('\n'),
    },
    {
      words: ['work', 'portfolio', 'example', 'project', 'live site', 'seen'],
      answer: 'You can see four live client sites on our Portfolio page: Redheads Japa Cafe, Red Sea Academy, Ajente Soccer Academy and Vikas International School. Each card links straight to the real website.',
    },
    {
      words: ['time', 'long', 'deadline', 'when', 'finish', 'week', 'deliver'],
      answer: 'Timelines depend on the size of the site and how quickly content is supplied. Add your expected completion date on the order form and we will confirm a realistic schedule in our reply.',
    },
    {
      words: ['contact', 'whatsapp', 'email', 'call', 'reach', 'phone', 'instagram'],
      answer: 'You can reach us on WhatsApp at 0751802927 (+256 751 802 927), by email at elamyirgalem@gmail.com, or on Instagram @elam_10. The Contact page has buttons for all three.',
    },
    {
      words: ['about', 'who', 'founder', 'elam', 'merhawi', 'team', 'where'],
      answer: 'WEB VERSE is a website development and digital design company based in Kampala, Uganda, working with clients locally and worldwide. It was founded by Elam and Merhawi. You can read more on our About page.',
    },
    {
      words: ['account', 'login', 'dashboard', 'register'],
      answer: 'There is no account or dashboard to sign up for. You simply fill in the order form and send your request to us on WhatsApp or email — we handle everything from there and reply personally.',
    },
  ];

  function answerFor(question) {
    const q = question.toLowerCase();
    const scored = TOPICS.map((t) => ({ topic: t, score: t.words.reduce((n, w) => n + (q.includes(w) ? 1 : 0), 0) }))
      .sort((a, b) => b.score - a.score);
    return scored[0].score > 0 ? scored[0].topic.answer : OFF_TOPIC;
  }

  function loadHistory() {
    if (loaded) return;
    loaded = true;
    body.innerHTML = '';
    addMessage('assistant', WELCOME, null, { animate: false });
  }

  function submitMessage() {
    const text = input.value.trim();
    if (!text || sending) return;

    input.value = '';
    input.style.height = 'auto';
    addMessage('user', text);
    history.push({ role: 'user', content: text });
    sending = true;
    sendBtn.disabled = true;
    const typing = showTyping();

    setTimeout(() => {
      typing.remove();
      const reply = answerFor(text);
      addMessage('assistant', reply);
      history.push({ role: 'assistant', content: reply });
      sending = false;
      sendBtn.disabled = false;
      input.focus({ preventScroll: true });
    }, 650);
  }

  /* ---------------- Open / close ---------------- */
  function setOpen(next) {
    open = next;
    panel.classList.toggle('is-open', open);
    launcher.classList.toggle('is-hidden', open);
    launcher.setAttribute('aria-expanded', String(open));
    if (open) {
      loadHistory();
      setTimeout(() => input.focus({ preventScroll: true }), 320);
      scrollToEnd();
    }
  }

  launcher.addEventListener('click', () => setOpen(true));
  closeBtn.addEventListener('click', () => {
    setOpen(false);
    launcher.focus();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && open) {
      setOpen(false);
      launcher.focus();
    }
  });

  resetBtn.addEventListener('click', () => {
    history = [];
    body.innerHTML = '';
    addMessage('assistant', WELCOME, null, { animate: false });
    WV.toast('Started a new conversation.', 'success', 2200);
  });

  /* ---------------- Composer ---------------- */
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    submitMessage();
  });

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submitMessage();
    }
  });

  input.addEventListener('input', () => {
    input.style.height = 'auto';
    input.style.height = `${Math.min(input.scrollHeight, 96)}px`;
  });

  renderQuick();
})();
