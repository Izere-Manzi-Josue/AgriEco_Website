AgriEco WEBSITE — HOW TO PUT IT ONLINE
=======================================

WHAT IS IN THIS FOLDER
  index.html      The website (open it in a browser to test)
  css/style.css   Design: colours, fonts, layout
  js/config.js    YOUR SETTINGS: phone, WhatsApp, email, social links  <-- edit first
  js/data.js      Service categories, providers and Learn articles
  js/i18n.js      All the text in Kinyarwanda, English and French
  js/app.js       How the site works (pages, search, forms)
  img/            Logo and favicon

STEP 1 — EDIT YOUR SETTINGS (js/config.js)
  Open js/config.js in any text editor (Notepad, VS Code) and set your
  WhatsApp number, phone, email and social media links. Save the file.

STEP 2 (OPTIONAL) — GET FORMS BY EMAIL
  Right now every request, provider registration and message opens WhatsApp
  with the details ready to send to you. To ALSO receive them by email:
  1. Create a free account at https://formspree.io and create a new form.
  2. Copy the form link (looks like https://formspree.io/f/abcdwxyz).
  3. Paste it into formEndpoint in js/config.js.

STEP 3 — ADD REAL PROVIDERS (js/data.js)
  The 10 providers in js/data.js are SAMPLES (they show a "Sample" badge and
  fake phone numbers). Before launch, replace them with real providers you
  have verified. Copy one provider block, change the details, set
  sample: false and verified: true only after checking their documents.

STEP 4 — UPLOAD TO YOUR HOSTING
  Any normal web hosting works (cPanel, Hostinger, Namecheap, Netlify, etc.).
  cPanel: File Manager > public_html > Upload > upload the ZIP > Extract.
          Make sure index.html sits directly inside public_html.
  Netlify (free): go to app.netlify.com/drop and drag this whole folder.
  Then point your domain (e.g. agrieco.rw) to the hosting and turn on SSL (https).

CHANGING TEXT
  All words on the site are in js/i18n.js under en, fr and rw.
  Please ask a native speaker to proofread the Kinyarwanda and French text.

WHAT THIS VERSION DOES NOT DO YET (needs a server/database — Phase 2)
  - User accounts and log-in, and the farmer/provider/agent/admin dashboards
  - Automatic SMS messages
  - Saving requests in a central database (today they go to your WhatsApp
    and/or email, and "Track request" shows requests sent from that phone)
  - Real reviews from farmers
