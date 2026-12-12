# WEB VERSE — static website

A plain HTML / CSS / JavaScript website. **No server, no database, no build
step, no accounts.** Open this folder in Visual Studio Code and publish it
directly to GitHub Pages.

## Run locally

Double-click `index.html`, or in VS Code use **Live Server** (or any static
file server). Everything works from `file://` too.

## Publish to GitHub Pages

1. Create a GitHub repository and upload the **contents of this folder**
   (`index.html` must be at the repository root).
2. In the repository go to **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select `main` / `/ (root)` and save.
5. Your site will be at `https://<your-username>.github.io/<repo-name>/`.

All links, images, scripts and stylesheets use relative paths, so the site
works in a repository subfolder — no path rewrites needed.

## How orders work

1. A customer opens `start-project.html` and fills in the 3-step form.
2. They land on `order-confirmation.html` — a receipt showing **only what
   they ordered** (website type, project name, features, description, budget,
   timing and their contact details).
3. They choose **Send on WhatsApp** or **Send by Email**. A prefilled message
   opens in their app with every detail already written; they press send.

Nothing is silently sent by the website, and no message is claimed as sent
until the customer actually sends it in WhatsApp or their mail app.

To change the destination address or number, edit `js/core.js`:

```js
WV.BUSINESS = {
  email: 'elamyirgalem@gmail.com',
  whatsapp: '256751802927',     // international format, no +
  whatsappDisplay: '0751802927',
  ...
};
```

The contact form uses the same two handoff buttons.

## The assistant

The floating WEB VERSE assistant answers from a small built-in knowledge base
in `js/chatbot.js`. It works offline, needs no API key, and refuses off-topic
questions with the standard WEB VERSE reply. Edit the `TOPICS` array in that
file to change its answers.

## The globe logo and animated hero

- Brand image: `assets/logo/globe.jpg` — used as the logo in the header,
  footer and favicon, and as the animated hero sphere.
- Hero: `index.html` → `<section class="hero-bleed">`.
- Animation: `css/hero.css` — CSS-only 3D orbital rings, drifting particles,
  a rotating globe and a light sweep. It respects `prefers-reduced-motion`.
  No JavaScript library is needed.

Swap the image by replacing `assets/logo/globe.jpg` (a square image with a
dark background works best).

## Files

```
index.html                  Home (full-bleed animated globe hero)
services.html              10 services
portfolio.html             4 live client projects
about.html                 Story, values, both founders
contact.html               Contact form + WhatsApp / email / Instagram
start-project.html         3-step order form
order-confirmation.html    Order receipt + send buttons
404.html                   Branded error page
css/                       style.css, hero.css, order.css, responsive.css, receipt.css
js/                        core.js, main.js, orders.js, order-confirmation.js, chatbot.js
assets/                    logo, icons, project screenshots
```

© 2026 WEB VERSE. All Rights Reserved.
