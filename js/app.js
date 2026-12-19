/* ============================================================
   AgriEco — APP
   A small single-page app with hash routes (#/services, ...).
   Works on any static web host. No server needed.
   ============================================================ */
(function () {
  "use strict";

  /* ---------- State & storage ---------- */
  const store = {
    get(k, d) { try { const v = localStorage.getItem("agrieco_" + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem("agrieco_" + k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } }
  };
  let lang = store.get("lang", CONFIG.defaultLang || "rw");
  if (!I18N[lang]) lang = "en";

  /* ---------- Helpers ---------- */
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  function t(key, vars) {
    let s = (I18N[lang] && I18N[lang][key]) || I18N.en[key] || key;
    if (vars) Object.keys(vars).forEach(k => { s = s.replace("{" + k + "}", vars[k]); });
    return s;
  }
  const tr = (o) => (o && typeof o === "object") ? (o[lang] || o.en || "") : (o || "");
  const money = (n) => "RWF " + Number(n).toLocaleString("en-US");
  const catById = (id) => CATEGORIES.find(c => c.id === id);
  const provById = (id) => PROVIDERS.find(p => p.id === id);
  const icon = (name, size = 28) => `<svg class="ico" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ""}</svg>`;
  const ui = {
    check: '<path d="M5 12l4 4 10-10"/>',
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
    heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
    pin: '<path d="M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    share: '<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
    filter: '<path d="M4 5h16M7 12h10M10 19h4"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
    tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
    chat: '<path d="M4 5h16v11H8l-4 4z"/>',
    gift: '<rect x="3" y="8" width="18" height="13" rx="1"/><path d="M12 8v13M3 12h18M12 8c-2-4-6-4-6-1.5S10 8 12 8zm0 0c2-4 6-4 6-1.5S14 8 12 8z"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14a5 5 0 0 1 6 5"/>'
  };
  const uicon = (name, size = 20) => `<svg class="ico" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ui[name]}</svg>`;
  const waLink = (num, text) => `https://wa.me/${num}${text ? "?text=" + encodeURIComponent(text) : ""}`;
  const telLink = (p) => "tel:" + String(p).replace(/\s/g, "");
  function toast(msg) {
    const el = $("#toast"); el.textContent = msg; el.classList.add("show");
    clearTimeout(toast._t); toast._t = setTimeout(() => el.classList.remove("show"), 2600);
  }
  function districtOptions(selected, anyLabel) {
    let h = anyLabel ? `<option value="">${esc(anyLabel)}</option>` : "";
    Object.keys(DISTRICTS).forEach(prov => {
      h += `<optgroup label="${esc(prov)}">` + DISTRICTS[prov].map(d => `<option ${d === selected ? "selected" : ""}>${d}</option>`).join("") + `</optgroup>`;
    });
    return h;
  }
  function providerMinPrice(p) { const prices = p.services.map(s => s.price).filter(x => x > 0); return prices.length ? Math.min(...prices) : 0; }
  function minService(p) { const s = p.services.filter(x => x.price > 0).sort((a, b) => a.price - b.price)[0]; return s; }
  function sendToEndpoint(type, data) {
    if (!CONFIG.formEndpoint) return Promise.resolve();
    return fetch(CONFIG.formEndpoint, {
      method: "POST", headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify(Object.assign({ _subject: "AgriEco: " + type, form: type }, data))
    }).catch(() => {});
  }
  const saved = () => store.get("saved", []);
  function toggleSave(id) {
    let s = saved();
    if (s.includes(id)) { s = s.filter(x => x !== id); toast(t("toast_removed")); } else { s.push(id); toast(t("toast_saved")); }
    store.set("saved", s);
    $$(`[data-save="${id}"]`).forEach(b => { b.classList.toggle("on", s.includes(id)); b.setAttribute("aria-pressed", s.includes(id)); });
  }

  /* ---------- Components ---------- */
  function ratingHtml(p) {
    if (!p.rating) return `<span class="pill pill-soft">${t("new_provider")}</span>`;
    return `<span class="rating">${uicon("star", 16)} ${p.rating.toFixed(1)} <small>(${p.reviews.length})</small></span>`;
  }
  function districtsText(p, max = 3) {
    if (p.districts.length >= 30) return t("all_districts_short");
    const shown = p.districts.slice(0, max).join(", ");
    return p.districts.length > max ? `${shown} ${t("more_districts", { n: p.districts.length - max })}` : shown;
  }
  function priceText(p) {
    const s = minService(p);
    if (!s) return `<span class="price">${t("free_price")}</span>`;
    return `<span class="price"><small>${t("from_price")}</small> ${money(s.price)} <small>/ ${t("unit_" + s.unit)}</small></span>`;
  }
  function providerCard(p) {
    const isSaved = saved().includes(p.id);
    const cats = p.cats.map(c => `<span class="tag">${esc(tr(catById(c).name))}</span>`).join("");
    const waText = `Muraho ${p.name}, I found you on AgriEco.`;
    return `
    <article class="pcard">
      <div class="pcard-top">
        <a href="#/provider/${p.id}" class="pcard-avatar" aria-hidden="true" tabindex="-1">${icon(catById(p.cats[0]).icon, 26)}</a>
        <div class="pcard-head">
          <h3><a href="#/provider/${p.id}">${esc(p.name)}</a></h3>
          <div class="pcard-meta">
            ${p.verified ? `<span class="badge-verified">${uicon("shield", 15)} ${t("verified")}</span>` : ""}
            ${ratingHtml(p)}
            ${p.sample ? `<span class="pill pill-sample">${t("sample")}</span>` : ""}
          </div>
        </div>
        <button class="save-btn ${isSaved ? "on" : ""}" data-save="${p.id}" aria-pressed="${isSaved}" aria-label="${t("save")}">${uicon("heart", 20)}</button>
      </div>
      <div class="pcard-tags">${cats}</div>
      <p class="pcard-loc">${uicon("pin", 16)} ${esc(districtsText(p))}</p>
      <div class="pcard-price">${priceText(p)}</div>
      <div class="pcard-actions">
        <a class="btn btn-primary btn-sm" href="#/provider/${p.id}">${t("view_profile")}</a>
        <a class="btn btn-accent btn-sm" href="#/request?provider=${p.id}">${t("request")}</a>
        <a class="icon-btn" href="${telLink(p.phone)}" aria-label="${t("call")}">${uicon("phone", 18)}</a>
        <a class="icon-btn wa" href="${waLink(p.whatsapp, waText)}" target="_blank" rel="noopener" aria-label="WhatsApp">${uicon("chat", 18)}</a>
      </div>
    </article>`;
  }
  function catCard(c) {
    const n = PROVIDERS.filter(p => p.cats.includes(c.id)).length;
    return `<a class="ccard" href="#/services/${c.id}">
      <span class="ccard-ico">${icon(c.icon, 30)}</span>
      <span class="ccard-name">${esc(tr(c.name))}</span>
      <span class="ccard-count">${n === 1 ? t("provider_count_1") : t("providers_count", { n })}</span>
    </a>`;
  }
  function articleCard(a) {
    const c = catById(a.cat);
    return `<article class="acard">
      <div class="acard-img acard-${a.cat}">${icon(c.icon, 44)}</div>
      <div class="acard-body">
        <span class="tag">${esc(tr(c.name))}</span>
        <h3><a href="#/learn/${a.id}">${esc(tr(a.title))}</a></h3>
        <p>${esc(tr(a.summary))}</p>
        <div class="acard-foot"><span>${uicon("clock", 15)} ${a.mins} ${t("min_read")}</span><a href="#/learn/${a.id}" class="link">${t("read_more")} ${uicon("arrow", 16)}</a></div>
      </div>
    </article>`;
  }
  function pageHead(title, sub, crumbs) {
    return `<section class="page-head"><div class="container">
      ${crumbs ? `<nav class="crumbs" aria-label="Breadcrumb">${crumbs}</nav>` : ""}
      <h1>${title}</h1>${sub ? `<p>${sub}</p>` : ""}
    </div></section>`;
  }
  const helpBanner = () => `
    <section class="section"><div class="container">
      <div class="help-banner">
        <div><h2>${t("help_title")}</h2><p>${t("help_sub")}</p></div>
        <div class="btn-row">
          <a class="btn btn-light" href="${telLink(CONFIG.phone)}">${uicon("phone")} ${t("call_us")}</a>
          <a class="btn btn-wa" href="${waLink(CONFIG.whatsapp, "Muraho AgriEco")}" target="_blank" rel="noopener">${uicon("chat")} ${t("whatsapp_us")}</a>
          <a class="btn btn-ghost-light" href="#/contact">${t("find_agent")}</a>
        </div>
      </div>
    </div></section>`;

  /* ---------- Pages ---------- */
  const heroArt = `
  <svg class="hero-art" viewBox="0 0 600 420" aria-hidden="true">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9f6dc"/><stop offset="1" stop-color="#fdf6e3"/></linearGradient>
      <linearGradient id="h1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5aa457"/><stop offset="1" stop-color="#2e7d43"/></linearGradient>
      <linearGradient id="h2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8bc34a"/><stop offset="1" stop-color="#4f9a45"/></linearGradient>
    </defs>
    <rect width="600" height="420" rx="28" fill="url(#sky)"/>
    <circle cx="470" cy="95" r="46" fill="#f6c443"/>
    <g stroke="#f6c443" stroke-width="5" stroke-linecap="round" opacity=".8"><path d="M470 25v-12M470 177v12M400 95h-12M540 95h12M421 46l-8-8M519 144l8 8M519 46l8-8M421 144l-8 8"/></g>
    <path d="M0 250 C 120 170, 220 190, 320 230 S 520 210, 600 180 V420 H0z" fill="url(#h2)"/>
    <path d="M0 300 C 150 240, 260 260, 380 300 S 540 290, 600 270 V420 H0z" fill="url(#h1)"/>
    <g fill="none" stroke="#2a6b37" stroke-width="3" opacity=".45">
      <path d="M0 325 C 150 268, 260 288, 380 326 S 540 316, 600 298"/>
      <path d="M0 352 C 150 298, 260 316, 380 352 S 540 344, 600 326"/>
      <path d="M0 380 C 150 328, 260 346, 380 380 S 540 372, 600 356"/>
    </g>
    <g transform="translate(395 205)">
      <rect x="-6" y="20" width="6" height="42" fill="#5b4a3a"/>
      <g transform="rotate(-20)"><rect x="-58" y="-6" width="96" height="44" rx="4" fill="#1d3557"/><g stroke="#7fb3d5" stroke-width="2"><path d="M-34 -6v44M-10 -6v44M14 -6v44M-58 16h96"/></g></g>
    </g>
    <g transform="translate(120 230)"><path d="M0 40 C -4 10, 10 -10, 30 -16 C 26 6, 20 26, 0 40z" fill="#3f8f3f"/><path d="M0 40 C 6 14, -8 -4, -28 -8 C -22 12, -14 30, 0 40z" fill="#6fb35f"/><path d="M0 40v26" stroke="#4b3a2a" stroke-width="4"/></g>
    <g transform="translate(250 255)"><path d="M0 30 C -3 8, 8 -8, 24 -12 C 20 5, 15 20, 0 30z" fill="#3f8f3f"/><path d="M0 30 C 5 10, -6 -3, -22 -6 C -17 9, -11 23, 0 30z" fill="#6fb35f"/><path d="M0 30v20" stroke="#4b3a2a" stroke-width="3"/></g>
    <g fill="#5fa8d3" opacity=".9"><path d="M520 300c6 8 10 14 10 19a10 10 0 0 1-20 0c0-5 4-11 10-19z"/><path d="M548 330c4 6 7 10 7 13a7 7 0 0 1-14 0c0-3 3-7 7-13z"/></g>
  </svg>`;

  function pageHome() {
    const featured = PROVIDERS.filter(p => p.verified).slice(0, 6);
    return `
    <section class="hero">
      <div class="container hero-grid">
        <div class="hero-copy">
          <span class="eyebrow">${uicon("check", 16)} ${t("hero_badge")}</span>
          <h1>${t("hero_title")}</h1>
          <p class="lead">${t("hero_sub")}</p>
          <form class="search-card" id="heroSearch" role="search">
            <label class="field">
              <span>${t("search_what")}</span>
              <span class="input-ico">${uicon("search", 18)}<input name="q" type="search" placeholder="${esc(t("search_placeholder"))}" autocomplete="off"></span>
            </label>
            <label class="field">
              <span>${t("search_district")}</span>
              <select name="d">${districtOptions("", t("any_district"))}</select>
            </label>
            <button class="btn btn-primary btn-lg" type="submit">${uicon("search", 18)} ${t("search_btn")}</button>
          </form>
          <div class="btn-row hero-ctas">
            <a class="btn btn-accent" href="#/request">${t("btn_request")}</a>
            <a class="btn btn-outline" href="#/join">${t("btn_provider")}</a>
          </div>
          <ul class="hero-stats">
            <li><b>10</b> ${t("stat_cats")}</li><li><b>30</b> ${t("stat_districts")}</li><li><b>3</b> ${t("stat_langs")}</li>
          </ul>
        </div>
        <div class="hero-visual">${heroArt}</div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-head"><h2>${t("cats_title")}</h2><p>${t("cats_sub")}</p></div>
        <div class="cat-grid">${CATEGORIES.map(catCard).join("")}</div>
        <div class="center"><a class="btn btn-outline" href="#/services">${t("see_all")}</a></div>
      </div>
    </section>

    <section class="section section-tint">
      <div class="container">
        <div class="section-head"><h2>${t("how_title")}</h2></div>
        <ol class="steps">
          ${[1, 2, 3, 4].map(i => `<li><span class="step-num">${i}</span><h3>${t("how_s" + i + "_t")}</h3><p>${t("how_s" + i + "_d")}</p></li>`).join("")}
        </ol>
        <div class="center"><a class="btn btn-primary" href="#/how">${t("how_btn")}</a></div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-head row"><h2>${t("feat_title")}</h2><a class="link" href="#/services">${t("see_more")} ${uicon("arrow", 16)}</a></div>
        <div class="scroller">${featured.map(providerCard).join("")}</div>
      </div>
    </section>

    <section class="section section-dark">
      <div class="container">
        <div class="section-head"><h2>${t("why_title")}</h2></div>
        <div class="why-grid">
          ${[["shield", 1], ["tag", 2], ["chat", 3], ["gift", 4]].map(([ic, i]) => `<div class="why"><span class="why-ico">${uicon(ic, 26)}</span><h3>${t("why" + i + "_t")}</h3><p>${t("why" + i + "_d")}</p></div>`).join("")}
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-head row"><div><h2>${t("learn_title")}</h2><p>${t("learn_sub")}</p></div><a class="link" href="#/learn">${t("go_learn")} ${uicon("arrow", 16)}</a></div>
        <div class="article-grid">${ARTICLES.slice(0, 3).map(articleCard).join("")}</div>
      </div>
    </section>

    ${helpBanner()}

    <section class="section">
      <div class="container">
        <div class="cta-provider">
          <div><h2>${t("prov_cta_title")}</h2><p>${t("prov_cta_sub")}</p></div>
          <a class="btn btn-accent btn-lg" href="#/join">${t("join_btn")} ${uicon("arrow", 18)}</a>
        </div>
      </div>
    </section>`;
  }

  function pageServices() {
    return pageHead(t("all_services_title"), t("all_services_sub")) + `
    <section class="section"><div class="container">
      <div class="svc-list">
        ${CATEGORIES.map(c => {
          const n = PROVIDERS.filter(p => p.cats.includes(c.id)).length;
          return `<article class="svc">
            <span class="svc-ico">${icon(c.icon, 32)}</span>
            <div class="svc-body"><h2><a href="#/services/${c.id}">${esc(tr(c.name))}</a></h2><p>${esc(tr(c.desc))}</p>
              <div class="chips">${c.subs.map(s => `<span class="tag">${esc(tr(s))}</span>`).join("")}</div></div>
            <div class="svc-foot"><span class="muted">${n === 1 ? t("provider_count_1") : t("providers_count", { n })}</span>
              <a class="btn btn-primary btn-sm" href="#/services/${c.id}">${t("view_providers")}</a></div>
          </article>`;
        }).join("")}
      </div>
    </div></section>` + helpBanner();
  }

  /* Shared listing (category + search) */
  function filterProviders(f) {
    let list = PROVIDERS.slice();
    if (f.cat) list = list.filter(p => p.cats.includes(f.cat));
    if (f.d) list = list.filter(p => p.districts.includes(f.d));
    if (f.q) {
      const q = f.q.toLowerCase();
      list = list.filter(p => {
        const hay = [p.name, tr(p.about), p.about.en, ...p.cats.map(c => [tr(catById(c).name), catById(c).name.en, ...catById(c).subs.map(s => s.en + " " + tr(s))].join(" ")),
          ...p.services.map(s => tr(s.name) + " " + s.name.en)].join(" ").toLowerCase();
        return q.split(/\s+/).every(w => hay.includes(w));
      });
    }
    if (f.v) list = list.filter(p => p.verified);
    if (f.plan) list = list.filter(p => p.payments.includes("plan") || p.payments.includes("sacco"));
    if (f.coop) list = list.filter(p => p.coop);
    if (f.sort === "low") list.sort((a, b) => (providerMinPrice(a) || 1e12) - (providerMinPrice(b) || 1e12));
    else if (f.sort === "name") list.sort((a, b) => a.name.localeCompare(b.name));
    else list.sort((a, b) => (b.verified - a.verified) || ((b.rating || 0) - (a.rating || 0)));
    return list;
  }
  function filtersPanel(f, showQ) {
    return `
    <form class="filters" id="filters">
      <div class="filters-head"><h2>${uicon("filter", 18)} ${t("filters")}</h2><button type="button" class="close-filters" aria-label="Close">×</button></div>
      ${showQ ? `<label class="field"><span>${t("search_what")}</span><input name="q" type="search" value="${esc(f.q || "")}" placeholder="${esc(t("search_placeholder"))}"></label>` : ""}
      <label class="field"><span>${t("search_district")}</span><select name="d">${districtOptions(f.d, t("any_district"))}</select></label>
      ${showQ ? `<label class="field"><span>${t("nav_services")}</span><select name="cat"><option value="">${t("all")}</option>${CATEGORIES.map(c => `<option value="${c.id}" ${f.cat === c.id ? "selected" : ""}>${esc(tr(c.name))}</option>`).join("")}</select></label>` : ""}
      <label class="check"><input type="checkbox" name="v" ${f.v ? "checked" : ""}> ${t("verified_only")}</label>
      <label class="check"><input type="checkbox" name="plan" ${f.plan ? "checked" : ""}> ${t("plan_only")}</label>
      <label class="check"><input type="checkbox" name="coop" ${f.coop ? "checked" : ""}> ${t("coop_only")}</label>
      <div class="btn-row"><button class="btn btn-primary btn-sm" type="submit">${t("apply")}</button><button class="btn btn-text btn-sm" type="reset" id="clearFilters">${t("clear")}</button></div>
    </form>`;
  }
  function listingBody(list, f, emptyServiceId) {
    const sortSel = `<label class="sort"><span>${t("sort")}</span><select id="sortSel">
      <option value="best" ${f.sort !== "low" && f.sort !== "name" ? "selected" : ""}>${t("sort_best")}</option>
      <option value="low" ${f.sort === "low" ? "selected" : ""}>${t("sort_low")}</option>
      <option value="name" ${f.sort === "name" ? "selected" : ""}>${t("sort_name")}</option></select></label>`;
    const summary = [t("results_for", { n: list.length }), f.q ? t("results_q", { q: esc(f.q) }) : "", f.d ? t("results_in", { d: esc(f.d) }) : ""].join(" ");
    const items = list.length ? `<div class="pgrid" id="pgrid">${list.slice(0, 8).map(providerCard).join("")}</div>
      ${list.length > 8 ? `<div class="center"><button class="btn btn-outline" id="loadMore">${t("load_more")}</button></div>` : ""}`
      : `<div class="empty">${icon("inputs", 40)}<p>${t("no_providers")}</p><a class="btn btn-accent" href="#/request${emptyServiceId ? "?service=" + emptyServiceId : ""}">${t("request_this")}</a></div>`;
    return `<div class="listing-top"><button class="btn btn-outline btn-sm show-filters" id="showFilters">${uicon("filter", 16)} ${t("filters")}</button><p class="muted">${summary}</p>${sortSel}</div>${items}`;
  }
  function bindListing(list, f, basePath) {
    const form = $("#filters");
    const go = (extra) => {
      const fd = new FormData(form); const params = new URLSearchParams();
      ["q", "d", "cat"].forEach(k => { const v = (fd.get(k) || "").trim(); if (v) params.set(k, v); });
      ["v", "plan", "coop"].forEach(k => { if (fd.get(k)) params.set(k, "1"); });
      const s = (extra && extra.sort) || f.sort; if (s && s !== "best") params.set("sort", s);
      location.hash = basePath + (params.toString() ? "?" + params : "");
    };
    form.addEventListener("submit", e => { e.preventDefault(); go(); });
    $("#clearFilters").addEventListener("click", () => setTimeout(() => { location.hash = basePath; }, 0));
    $("#sortSel").addEventListener("change", e => go({ sort: e.target.value }));
    const sf = $("#showFilters"); if (sf) sf.addEventListener("click", () => document.body.classList.add("filters-open"));
    $(".close-filters").addEventListener("click", () => document.body.classList.remove("filters-open"));
    const lm = $("#loadMore");
    if (lm) { let shown = 8; lm.addEventListener("click", () => { $("#pgrid").insertAdjacentHTML("beforeend", list.slice(shown, shown + 8).map(providerCard).join("")); shown += 8; if (shown >= list.length) lm.remove(); }); }
  }
  function parseFilters(params) {
    return { q: params.get("q") || "", d: params.get("d") || "", cat: params.get("cat") || "", v: !!params.get("v"), plan: !!params.get("plan"), coop: !!params.get("coop"), sort: params.get("sort") || "best" };
  }

  function pageCategory(id, params) {
    const c = catById(id); if (!c) return pageNotFound();
    const f = parseFilters(params); f.cat = id;
    const list = filterProviders(f);
    const html = `
    <section class="cat-hero"><div class="container cat-hero-inner">
      <span class="cat-hero-ico">${icon(c.icon, 44)}</span>
      <div><nav class="crumbs"><a href="#/">AgriEco</a> / <a href="#/services">${t("nav_services")}</a></nav>
      <h1>${esc(tr(c.name))}</h1><p>${esc(tr(c.desc))}</p>
      <div class="chips">${c.subs.map(s => `<a class="chip" href="#/search?q=${encodeURIComponent(s.en)}&cat=${c.id}">${esc(tr(s))}</a>`).join("")}</div></div>
    </div></section>
    <section class="section"><div class="container listing">
      <aside>${filtersPanel(f, false)}</aside>
      <div>${listingBody(list, f, c.id)}</div>
    </div></section>`;
    return { html, after: () => bindListing(list, f, "#/services/" + id) };
  }

  function pageSearch(params) {
    const f = parseFilters(params);
    const list = filterProviders(f);
    const html = pageHead(t("search_btn"), "", `<a href="#/">AgriEco</a> / ${t("search_btn")}`) + `
    <section class="section"><div class="container listing">
      <aside>${filtersPanel(f, true)}</aside>
      <div>${listingBody(list, f, f.cat)}</div>
    </div></section>`;
    return { html, after: () => bindListing(list, f, "#/search") };
  }

  function pageProvider(id) {
    const p = provById(id); if (!p) return pageNotFound();
    const c = catById(p.cats[0]);
    const isSaved = saved().includes(p.id);
    const similar = PROVIDERS.filter(x => x.id !== p.id && x.cats.some(cc => p.cats.includes(cc))).slice(0, 3);
    const waText = `Muraho ${p.name}, I found you on AgriEco.`;
    const html = `
    <section class="prof-hero">
      <div class="container">
        <nav class="crumbs"><a href="#/">AgriEco</a> / <a href="#/services/${c.id}">${esc(tr(c.name))}</a></nav>
        <div class="prof-top">
          <span class="prof-avatar">${icon(c.icon, 42)}</span>
          <div class="prof-id">
            <h1>${esc(p.name)}</h1>
            <div class="pcard-meta">
              ${p.verified ? `<span class="badge-verified">${uicon("shield", 15)} ${t("verified")}</span>` : `<span class="pill pill-soft">${t("pending_verif")}</span>`}
              ${ratingHtml(p)}
              ${p.sample ? `<span class="pill pill-sample">${t("sample")}</span>` : ""}
            </div>
            <p class="muted">${uicon("pin", 16)} ${esc(districtsText(p, 4))} · ${t("active_since", { y: p.since })}${p.coop ? " · " + t("coop_ok") : ""}</p>
          </div>
        </div>
        <div class="btn-row prof-actions">
          <a class="btn btn-accent" href="#/request?provider=${p.id}">${t("request_this")}</a>
          <a class="btn btn-primary" href="${telLink(p.phone)}">${uicon("phone", 18)} ${t("call")}</a>
          <a class="btn btn-wa" href="${waLink(p.whatsapp, waText)}" target="_blank" rel="noopener">${uicon("chat", 18)} WhatsApp</a>
          <button class="btn btn-outline save-btn-lg ${isSaved ? "on" : ""}" data-save="${p.id}" aria-pressed="${isSaved}">${uicon("heart", 18)} ${t("save")}</button>
          <button class="btn btn-outline" id="shareBtn">${uicon("share", 18)} ${t("share")}</button>
        </div>
        ${p.sample ? `<p class="sample-note">${t("sample_note")}</p>` : ""}
      </div>
    </section>
    <section class="section"><div class="container prof-grid">
      <div class="prof-main">
        <div class="panel"><h2>${t("about_provider")}</h2><p>${esc(tr(p.about))}</p>
          <div class="chips">${p.cats.map(cc => `<a class="chip" href="#/services/${cc}">${esc(tr(catById(cc).name))}</a>`).join("")}</div></div>
        <div class="panel"><h2>${t("services_prices")}</h2>
          <div class="table-wrap"><table class="price-table"><thead><tr><th>${t("service")}</th><th>${t("price")}</th><th></th></tr></thead><tbody>
          ${p.services.map((s, i) => `<tr><td>${esc(tr(s.name))}</td><td class="nowrap">${s.price ? `<b>${money(s.price)}</b> <small class="muted">${t("per")} ${t("unit_" + s.unit)}</small>` : t("free_price")}</td>
            <td><a class="btn btn-accent btn-xs" href="#/request?provider=${p.id}&item=${i}">${t("request")}</a></td></tr>`).join("")}
          </tbody></table></div></div>
        <div class="panel"><h2>${t("reviews_title")}</h2>
          ${p.reviews.length ? p.reviews.map(r => `<div class="review"><b>${esc(r.name)}</b> <span class="muted">${esc(r.district)}</span><p>${esc(r.text)}</p></div>`).join("")
            : `<p class="muted">${t("no_reviews")}</p>`}
        </div>
      </div>
      <aside class="prof-side">
        <div class="panel"><h2>${t("payment")}</h2><ul class="ticks">${p.payments.map(x => `<li>${uicon("check", 18)} ${t("pay_" + x)}</li>`).join("")}</ul></div>
        <div class="panel"><h2>${t("coverage")}</h2>
          ${p.districts.length >= 30 ? `<p>${t("all_districts_short")}</p>` : `<div class="chips">${p.districts.map(d => `<span class="tag">${d}</span>`).join("")}</div>`}</div>
      </aside>
    </div></section>
    ${similar.length ? `<section class="section section-tint"><div class="container"><div class="section-head"><h2>${t("similar")}</h2></div><div class="pgrid">${similar.map(providerCard).join("")}</div></div></section>` : ""}`;
    return {
      html, after: () => {
        $("#shareBtn").addEventListener("click", async () => {
          const url = location.href;
          if (navigator.share) { try { await navigator.share({ title: p.name + " — AgriEco", url }); } catch (e) { /* cancelled */ } }
          else { try { await navigator.clipboard.writeText(url); toast(t("link_copied")); } catch (e) { toast(url); } }
        });
      }
    };
  }

  /* ---------- Request form (3 steps) ---------- */
  function pageRequest(params) {
    const pre = params.get("provider") ? provById(params.get("provider")) : null;
    const item = pre && params.get("item") != null ? pre.services[+params.get("item")] : null;
    const preCat = params.get("service") || (pre ? pre.cats[0] : "");
    const html = pageHead(t("req_title"), t("req_sub")) + `
    <section class="section"><div class="container narrow">
      <form class="wizard panel" id="reqForm" novalidate>
        <div class="progress"><span id="progBar"></span></div>
        <p class="step-label" id="stepLabel"></p>

        <fieldset class="step" data-step="1">
          <legend>${t("step1")}</legend>
          <label class="field"><span>${t("f_service")} *</span>
            <select name="service" required><option value="">${t("f_choose")}</option>
              ${CATEGORIES.map(c => `<option value="${c.id}" ${preCat === c.id ? "selected" : ""}>${esc(tr(c.name))}</option>`).join("")}</select></label>
          <label class="field"><span>${t("f_provider")}</span>
            <select name="provider" id="provSel"></select></label>
          <label class="field"><span>${t("f_details")} *</span>
            <textarea name="details" rows="4" required placeholder="${esc(t("f_details_ph"))}">${item ? esc(tr(item.name)) + " — " : ""}</textarea></label>
          <label class="field"><span>${t("f_date")} <small>(${t("optional")})</small></span><input type="date" name="date"></label>
        </fieldset>

        <fieldset class="step" data-step="2" hidden>
          <legend>${t("step2")}</legend>
          <label class="field"><span>${t("f_district")} *</span><select name="district" required>${districtOptions("", "—")}</select></label>
          <div class="two">
            <label class="field"><span>${t("f_sector")} *</span><input name="sector" required></label>
            <label class="field"><span>${t("f_village")} <small>(${t("optional")})</small></span><input name="village"></label>
          </div>
          <div class="two">
            <label class="field"><span>${t("f_farm_size")} <small>(${t("optional")})</small></span><select name="size"><option value="">—</option><option>${t("size_small")}</option><option>${t("size_mid")}</option><option>${t("size_big")}</option></select></label>
            <label class="field"><span>${t("f_crop")} <small>(${t("optional")})</small></span><input name="crops"></label>
          </div>
          <label class="check"><input type="checkbox" name="coop" id="coopChk"> ${t("f_coop")}</label>
          <div class="two" id="coopFields" hidden>
            <label class="field"><span>${t("f_coop_name")}</span><input name="coopName"></label>
            <label class="field"><span>${t("f_members")}</span><input name="members" type="number" min="2" inputmode="numeric"></label>
          </div>
        </fieldset>

        <fieldset class="step" data-step="3" hidden>
          <legend>${t("step3")}</legend>
          <label class="field"><span>${t("f_name")} *</span><input name="name" required autocomplete="name"></label>
          <label class="field"><span>${t("f_phone")} *</span><input name="phone" type="tel" inputmode="tel" required placeholder="07X XXX XXXX" autocomplete="tel"></label>
          <div class="field"><span>${t("f_contact")}</span>
            <div class="seg">
              <label><input type="radio" name="contact" value="call" checked><span>${t("contact_call")}</span></label>
              <label><input type="radio" name="contact" value="sms"><span>${t("contact_sms")}</span></label>
              <label><input type="radio" name="contact" value="whatsapp"><span>${t("contact_wa")}</span></label>
            </div></div>
        </fieldset>

        <div class="wizard-nav">
          <button type="button" class="btn btn-outline" id="prevBtn">${uicon("back", 18)} ${t("back")}</button>
          <button type="button" class="btn btn-primary" id="nextBtn">${t("next")} ${uicon("arrow", 18)}</button>
          <button type="submit" class="btn btn-accent" id="sendBtn">${t("send")}</button>
        </div>
      </form>
      <div id="reqDone"></div>
    </div></section>`;

    function after() {
      const form = $("#reqForm"); let step = 1; const total = 3;
      const provSel = $("#provSel");
      const fillProviders = () => {
        const cat = form.service.value;
        const list = PROVIDERS.filter(p => !cat || p.cats.includes(cat));
        provSel.innerHTML = `<option value="">${t("f_any_provider")}</option>` + list.map(p => `<option value="${p.id}" ${pre && pre.id === p.id ? "selected" : ""}>${esc(p.name)}</option>`).join("");
      };
      fillProviders();
      form.service.addEventListener("change", fillProviders);
      $("#coopChk").addEventListener("change", e => { $("#coopFields").hidden = !e.target.checked; });

      const show = () => {
        $$(".step", form).forEach(s => { s.hidden = +s.dataset.step !== step; });
        $("#prevBtn").style.visibility = step === 1 ? "hidden" : "visible";
        $("#nextBtn").hidden = step === total; $("#sendBtn").hidden = step !== total;
        $("#stepLabel").textContent = t("step_of", { a: step, b: total });
        $("#progBar").style.width = (step / total * 100) + "%";
      };
      const validStep = () => {
        let ok = true;
        $$(`.step[data-step="${step}"] [required]`, form).forEach(el => {
          let bad = !el.value.trim();
          if (!bad && el.name === "phone") bad = el.value.replace(/[^\d]/g, "").length < 9;
          el.closest(".field").classList.toggle("invalid", bad);
          let msg = el.closest(".field").querySelector(".err");
          if (bad) { if (!msg) { msg = document.createElement("small"); msg.className = "err"; el.closest(".field").appendChild(msg); } msg.textContent = el.name === "phone" && el.value ? t("phone_invalid") : t("required"); if (ok) el.focus(); ok = false; }
          else if (msg) msg.remove();
        });
        return ok;
      };
      $("#nextBtn").addEventListener("click", () => { if (validStep()) { step++; show(); form.scrollIntoView({ behavior: "smooth", block: "start" }); } });
      $("#prevBtn").addEventListener("click", () => { step--; show(); });
      form.addEventListener("submit", e => {
        e.preventDefault(); if (!validStep()) return;
        const fd = Object.fromEntries(new FormData(form).entries());
        const id = "AE-" + Date.now().toString(36).toUpperCase().slice(-6);
        const cat = catById(fd.service); const prov = provById(fd.provider);
        const req = { id, date: new Date().toISOString(), service: fd.service, provider: fd.provider || "", details: fd.details, district: fd.district, name: fd.name };
        const list = store.get("requests", []); list.unshift(req); store.set("requests", list);
        const msg = [
          `AgriEco request ${id}`,
          `Service: ${cat.name.en}`, prov ? `Provider: ${prov.name}` : "Provider: any",
          `Need: ${fd.details}`, fd.date ? `Date: ${fd.date}` : "",
          `Location: ${fd.district}, ${fd.sector}${fd.village ? ", " + fd.village : ""}`,
          fd.size ? `Farm size: ${fd.size}` : "", fd.crops ? `Crops: ${fd.crops}` : "",
          fd.coop ? `Cooperative: ${fd.coopName || "-"} (${fd.members || "?"} members)` : "",
          `Name: ${fd.name}`, `Phone: ${fd.phone}`, `Contact by: ${fd.contact}`
        ].filter(Boolean).join("\n");
        sendToEndpoint("Service request " + id, Object.assign({ request_id: id }, fd));
        form.hidden = true;
        $("#reqDone").innerHTML = `
          <div class="panel done">
            <span class="done-ico">${uicon("check", 34)}</span>
            <h2>${t("req_done_title")}</h2><p>${t("req_done_sub")}</p>
            <p class="req-id"><small>${t("req_number")}</small><b>${id}</b></p>
            <div class="btn-row center-row">
              <a class="btn btn-wa" href="${waLink(CONFIG.whatsapp, msg)}" target="_blank" rel="noopener">${uicon("chat", 18)} ${t("send_wa")}</a>
              <a class="btn btn-primary" href="#/track">${t("track")}</a>
              <a class="btn btn-outline" href="#/">${t("back_home")}</a>
            </div>
          </div>`;
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
      show();
    }
    return { html, after };
  }

  function pageTrack() {
    const list = store.get("requests", []);
    return pageHead(t("track_title"), t("track_sub")) + `
    <section class="section"><div class="container narrow">
      ${list.length ? `<div class="track-list">${list.map(r => {
        const c = catById(r.service); const p = provById(r.provider);
        return `<div class="panel track-item"><span class="track-ico">${icon(c ? c.icon : "inputs", 26)}</span>
          <div><b>${esc(r.id)}</b> · <span class="muted">${new Date(r.date).toLocaleDateString()}</span>
          <h3>${esc(c ? tr(c.name) : "")}${p ? " — " + esc(p.name) : ""}</h3><p class="muted">${esc(r.details)} · ${esc(r.district)}</p></div>
          <span class="pill pill-status">${t("status_sent")}</span></div>`;
      }).join("")}</div><p class="muted center">${t("status_help")}</p>`
        : `<div class="empty">${icon("training", 40)}<p>${t("track_none")}</p><a class="btn btn-accent" href="#/request">${t("btn_request")}</a></div>`}
    </div></section>`;
  }

  function pageHow() {
    const faqs = [1, 2, 3, 4, 5].map(i => `<details class="faq"><summary>${t("faq" + i + "_q")}</summary><p>${t("faq" + i + "_a")}</p></details>`).join("");
    const html = pageHead(t("how_title"), "") + `
    <section class="section"><div class="container">
      <div class="tabs" role="tablist">
        <button role="tab" class="tab on" data-tab="f" aria-selected="true">${t("how_farmers")}</button>
        <button role="tab" class="tab" data-tab="p" aria-selected="false">${t("how_providers")}</button>
      </div>
      <div class="tabpane" data-pane="f">
        <ol class="steps">${[1, 2, 3, 4].map(i => `<li><span class="step-num">${i}</span><h3>${t("how_s" + i + "_t")}</h3><p>${t("how_s" + i + "_d")}</p></li>`).join("")}</ol>
        <div class="center"><a class="btn btn-accent" href="#/services">${t("find_service")}</a></div>
      </div>
      <div class="tabpane" data-pane="p" hidden>
        <ol class="steps">${[1, 2, 3, 4].map(i => `<li><span class="step-num">${i}</span><h3>${t("hp" + i + "_t")}</h3><p>${t("hp" + i + "_d")}</p></li>`).join("")}</ol>
        <div class="center"><a class="btn btn-accent" href="#/join">${t("join_btn")}</a></div>
      </div>
    </div></section>
    <section class="section section-tint"><div class="container narrow"><h2 class="center">${t("faq_title")}</h2>${faqs}</div></section>` + helpBanner();
    return {
      html, after: () => $$(".tab").forEach(b => b.addEventListener("click", () => {
        $$(".tab").forEach(x => { x.classList.toggle("on", x === b); x.setAttribute("aria-selected", x === b); });
        $$(".tabpane").forEach(p => { p.hidden = p.dataset.pane !== b.dataset.tab; });
      }))
    };
  }

  function pageJoin() {
    const html = `
    <section class="join-hero"><div class="container">
      <h1>${t("join_title")}</h1><p class="lead">${t("join_sub")}</p>
      <div class="btn-row"><a class="btn btn-accent btn-lg" href="#regForm">${t("reg_title")}</a>
      <a class="btn btn-ghost-light btn-lg" href="${waLink(CONFIG.whatsapp, "Muraho AgriEco, I want to join as a provider.")}" target="_blank" rel="noopener">${t("talk_team")}</a></div>
    </div></section>
    <section class="section"><div class="container">
      <div class="why-grid light">${[["users", 1], ["gift", 2], ["shield", 3], ["users", 4]].map(([ic, i]) => `<div class="why"><span class="why-ico">${uicon(ic, 26)}</span><h3>${t("ben" + i + "_t")}</h3><p>${t("ben" + i + "_d")}</p></div>`).join("")}</div>
      <div class="two-info">
        <div class="panel"><h2>${t("who_title")}</h2><p>${t("who_text")}</p></div>
        <div class="panel"><h2>${t("pricing_title")}</h2><p>${t("pricing_text")}</p></div>
      </div>
    </div></section>
    <section class="section section-tint" id="regSection"><div class="container narrow">
      <form class="panel" id="regForm" novalidate>
        <h2>${t("reg_title")}</h2>
        <label class="field"><span>${t("f_business")} *</span><input name="business" required></label>
        <div class="two">
          <label class="field"><span>${t("f_contact_person")} *</span><input name="person" required></label>
          <label class="field"><span>${t("f_phone")} *</span><input name="phone" type="tel" required inputmode="tel"></label>
        </div>
        <label class="field"><span>${t("f_email")} <small>(${t("optional")})</small></span><input name="email" type="email"></label>
        <div class="field" id="catChecks"><span>${t("f_categories")} *</span>
          <div class="check-grid">${CATEGORIES.map(c => `<label class="check"><input type="checkbox" name="cats" value="${c.id}"> ${esc(tr(c.name))}</label>`).join("")}</div></div>
        <label class="field"><span>${t("f_districts")} *</span><select name="districts" multiple size="6" required>${districtOptions()}</select><small class="muted">Ctrl / ⌘ + click</small></label>
        <label class="field"><span>${t("f_desc")} *</span><textarea name="desc" rows="4" required></textarea></label>
        <button class="btn btn-accent btn-lg" type="submit">${t("reg_btn")}</button>
      </form>
      <div id="regDone"></div>
    </div></section>`;
    return {
      html, after: () => {
        const form = $("#regForm");
        form.addEventListener("submit", e => {
          e.preventDefault(); let ok = true;
          $$("[required]", form).forEach(el => {
            const bad = el.multiple ? !el.selectedOptions.length : !el.value.trim();
            el.closest(".field").classList.toggle("invalid", bad); if (bad && ok) { el.focus(); ok = false; }
          });
          const cats = $$("input[name=cats]:checked", form).map(x => x.value);
          $("#catChecks").classList.toggle("invalid", !cats.length); if (!cats.length) ok = false;
          if (!ok) { toast(t("required")); return; }
          const districts = Array.from(form.districts.selectedOptions).map(o => o.value);
          const data = { business: form.business.value, person: form.person.value, phone: form.phone.value, email: form.email.value, categories: cats.join(", "), districts: districts.join(", "), description: form.desc.value };
          sendToEndpoint("Provider registration", data);
          const msg = `AgriEco provider registration\nBusiness: ${data.business}\nContact: ${data.person}\nPhone: ${data.phone}\nEmail: ${data.email || "-"}\nServices: ${cats.map(c => catById(c).name.en).join(", ")}\nDistricts: ${data.districts}\nAbout: ${data.description}`;
          form.hidden = true;
          $("#regDone").innerHTML = `<div class="panel done"><span class="done-ico">${uicon("check", 34)}</span><p>${t("join_done")}</p>
            <div class="btn-row center-row"><a class="btn btn-wa" href="${waLink(CONFIG.whatsapp, msg)}" target="_blank" rel="noopener">${uicon("chat", 18)} ${t("send_wa")}</a><a class="btn btn-outline" href="#/">${t("back_home")}</a></div></div>`;
        });
      }
    };
  }

  function pageLearn(params) {
    const cat = params.get("cat") || "";
    const list = ARTICLES.filter(a => !cat || a.cat === cat);
    const usedCats = [...new Set(ARTICLES.map(a => a.cat))];
    return pageHead(t("learn_title"), t("learn_sub")) + `
    <section class="section"><div class="container">
      <div class="chips filter-chips"><a class="chip ${!cat ? "on" : ""}" href="#/learn">${t("learn_all")}</a>
        ${usedCats.map(c => `<a class="chip ${cat === c ? "on" : ""}" href="#/learn?cat=${c}">${esc(tr(catById(c).name))}</a>`).join("")}</div>
      <div class="article-grid">${list.map(articleCard).join("")}</div>
    </div></section>`;
  }

  function pageArticle(id) {
    const a = ARTICLES.find(x => x.id === id); if (!a) return pageNotFound();
    const c = catById(a.cat);
    const body = (a.body[lang] || a.body.en).map(p => `<p>${esc(p)}</p>`).join("");
    return `
    <article class="article"><div class="container narrow">
      <nav class="crumbs"><a href="#/learn">${uicon("back", 16)} ${t("back_learn")}</a></nav>
      <span class="tag">${esc(tr(c.name))}</span>
      <h1>${esc(tr(a.title))}</h1>
      <p class="lead">${esc(tr(a.summary))}</p>
      <div class="article-art acard-${a.cat}">${icon(c.icon, 64)}</div>
      <div class="prose">${body}</div>
      <div class="article-cta panel"><p><b>${esc(tr(c.name))}</b></p><a class="btn btn-accent" href="#/services/${c.id}">${t("find_providers_for")} ${uicon("arrow", 18)}</a></div>
    </div></article>`;
  }

  function pageAbout() {
    return pageHead(t("about_title"), t("about_lead")) + `
    <section class="section"><div class="container">
      <div class="about-grid">
        ${[["mission", "check"], ["problem", "search"], ["approach", "users"], ["founder", "shield"]].map(([k, ic]) => `<div class="panel"><span class="why-ico">${uicon(ic, 24)}</span><h2>${t(k + "_t")}</h2><p>${t(k + "_d")}</p></div>`).join("")}
      </div>
      <div class="center"><a class="btn btn-primary" href="#/contact">${t("nav_contact")}</a></div>
    </div></section>`;
  }

  function pageContact() {
    const html = pageHead(t("contact_title"), t("contact_sub")) + `
    <section class="section"><div class="container contact-grid">
      <form class="panel" id="contactForm" novalidate>
        <label class="field"><span>${t("f_name")} *</span><input name="name" required></label>
        <div class="two">
          <label class="field"><span>${t("f_phone")} *</span><input name="phone" type="tel" required inputmode="tel"></label>
          <label class="field"><span>${t("f_email")} <small>(${t("optional")})</small></span><input name="email" type="email"></label>
        </div>
        <label class="field"><span>${t("f_message")} *</span><textarea name="message" rows="5" required></textarea></label>
        <button class="btn btn-primary btn-lg" type="submit">${t("send_message")}</button>
        <div id="contactDone"></div>
      </form>
      <aside>
        <div class="panel contact-cards">
          <a href="${telLink(CONFIG.phone)}" class="ccline">${uicon("phone", 22)}<span><small>${t("call")}</small><b>${esc(CONFIG.phoneDisplay)}</b></span></a>
          <a href="${waLink(CONFIG.whatsapp, "Muraho AgriEco")}" target="_blank" rel="noopener" class="ccline">${uicon("chat", 22)}<span><small>WhatsApp</small><b>${esc(CONFIG.phoneDisplay)}</b></span></a>
          <a href="mailto:${esc(CONFIG.email)}" class="ccline">${uicon("mail", 22)}<span><small>${t("email")}</small><b>${esc(CONFIG.email)}</b></span></a>
          <div class="ccline">${uicon("pin", 22)}<span><small>${t("address")}</small><b>${esc(CONFIG.address)}</b></span></div>
        </div>
        <div class="panel"><h2>${t("agents_title")}</h2><p>${t("agents_text")}</p><a class="btn btn-accent" href="${telLink(CONFIG.phone)}">${uicon("phone", 18)} ${t("find_agent")}</a></div>
      </aside>
    </div></section>
    <section class="section section-tint"><div class="container narrow"><h2 class="center">${t("faq_title")}</h2>
      ${[1, 2, 3, 4, 5].map(i => `<details class="faq"><summary>${t("faq" + i + "_q")}</summary><p>${t("faq" + i + "_a")}</p></details>`).join("")}</div></section>`;
    return {
      html, after: () => {
        const form = $("#contactForm");
        form.addEventListener("submit", e => {
          e.preventDefault(); let ok = true;
          $$("[required]", form).forEach(el => { const bad = !el.value.trim(); el.closest(".field").classList.toggle("invalid", bad); if (bad && ok) { el.focus(); ok = false; } });
          if (!ok) return;
          const d = Object.fromEntries(new FormData(form).entries());
          sendToEndpoint("Contact message", d);
          const msg = `AgriEco message\nName: ${d.name}\nPhone: ${d.phone}\nEmail: ${d.email || "-"}\n\n${d.message}`;
          $("#contactDone").innerHTML = `<div class="done-inline">${uicon("check", 20)} ${t("msg_done")} <a class="link" href="${waLink(CONFIG.whatsapp, msg)}" target="_blank" rel="noopener">${t("send_wa")}</a></div>`;
          form.reset();
        });
      }
    };
  }

  const pageLegal = (k) => pageHead(t(k + "_title"), "") + `<section class="section"><div class="container narrow prose"><p>${t(k + "_body")}</p><p class="muted">${t("nav_contact")}: ${esc(CONFIG.email)} · ${esc(CONFIG.phoneDisplay)}</p></div></section>`;
  const pageNotFound = () => pageHead(t("nf_title"), t("nf_sub")) + `<section class="section"><div class="container center"><a class="btn btn-primary" href="#/">${t("back_home")}</a></div></section>`;

  /* ---------- Router ---------- */
  function route() {
    const raw = location.hash.slice(1) || "/";
    if (!raw.startsWith("/")) return; // in-page anchor like #regForm
    const [path, qs] = raw.split("?");
    const params = new URLSearchParams(qs || "");
    const parts = path.split("/").filter(Boolean);
    let out;
    switch (parts[0]) {
      case undefined: out = pageHome(); break;
      case "services": out = parts[1] ? pageCategory(parts[1], params) : pageServices(); break;
      case "search": out = pageSearch(params); break;
      case "provider": out = pageProvider(parts[1]); break;
      case "request": out = pageRequest(params); break;
      case "track": out = pageTrack(); break;
      case "how": out = pageHow(); break;
      case "join": out = pageJoin(); break;
      case "learn": out = parts[1] ? pageArticle(parts[1]) : pageLearn(params); break;
      case "about": out = pageAbout(); break;
      case "contact": out = pageContact(); break;
      case "privacy": out = pageLegal("privacy"); break;
      case "terms": out = pageLegal("terms"); break;
      default: out = pageNotFound();
    }
    const main = $("#main");
    const html = typeof out === "string" ? out : out.html;
    main.innerHTML = `<div class="page-enter">${html}</div>`;
    document.body.classList.remove("menu-open", "filters-open");
    $("#menuBtn").setAttribute("aria-expanded", "false");
    if (typeof out === "object" && out.after) out.after();
    bindCommon(main);
    $$(".main-nav a").forEach(a => a.classList.toggle("active", "#/" + (parts[0] || "") === a.getAttribute("href")));
    const h1 = main.querySelector("h1");
    document.title = (h1 && parts[0] ? h1.textContent.trim() + " — " : "") + "AgriEco — " + (lang === "en" ? "Eco-friendly farming services in Rwanda" : t("hero_badge"));
    window.scrollTo(0, 0);
  }

  function bindCommon(root) {
    $$("[data-save]", root).forEach(b => b.addEventListener("click", e => { e.preventDefault(); toggleSave(b.dataset.save); }));
    const hs = $("#heroSearch", root);
    if (hs) hs.addEventListener("submit", e => {
      e.preventDefault();
      const p = new URLSearchParams(); const q = hs.q.value.trim(); const d = hs.d.value;
      const match = CATEGORIES.find(c => q && [c.name.en, tr(c.name)].some(n => n.toLowerCase() === q.toLowerCase()));
      if (match && !d) { location.hash = "#/services/" + match.id; return; }
      if (q) p.set("q", q); if (d) p.set("d", d);
      location.hash = "#/search" + (p.toString() ? "?" + p : "");
    });
    $$('a[href="#regForm"]', root).forEach(a => a.addEventListener("click", e => { e.preventDefault(); $("#regSection").scrollIntoView({ behavior: "smooth" }); }));
  }

  /* ---------- Shell: header, footer, language ---------- */
  function renderShell() {
    document.documentElement.lang = lang;
    $$("[data-i18n]").forEach(el => { el.textContent = t(el.dataset.i18n); });
    $$("[data-i18n-ph]").forEach(el => { el.placeholder = t(el.dataset.i18nPh); });
    $$(".lang-switch button").forEach(b => { b.classList.toggle("on", b.dataset.lang === lang); b.setAttribute("aria-pressed", b.dataset.lang === lang); });
    $("#navDropdown").innerHTML = CATEGORIES.map(c => `<a href="#/services/${c.id}">${icon(c.icon, 20)} ${esc(tr(c.name))}</a>`).join("") + `<a class="drop-all" href="#/services">${t("see_all")} ${uicon("arrow", 14)}</a>`;
    $("#footerCats").innerHTML = CATEGORIES.map(c => `<li><a href="#/services/${c.id}">${esc(tr(c.name))}</a></li>`).join("");
    $("#footerContact").innerHTML = `
      <li><a href="${telLink(CONFIG.phone)}">${uicon("phone", 16)} ${esc(CONFIG.phoneDisplay)}</a></li>
      <li><a href="${waLink(CONFIG.whatsapp)}" target="_blank" rel="noopener">${uicon("chat", 16)} WhatsApp</a></li>
      <li><a href="mailto:${esc(CONFIG.email)}">${uicon("mail", 16)} ${esc(CONFIG.email)}</a></li>
      <li>${uicon("pin", 16)} ${esc(CONFIG.address)}</li>`;
    const sIcons = {
      facebook: '<path d="M14 8h3V4h-3a4 4 0 0 0-4 4v2H8v4h2v6h4v-6h3l1-4h-4V8z"/>',
      instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8" fill="currentColor"/>',
      x: '<path d="M4 4l16 16M20 4L4 20"/>',
      youtube: '<rect x="2" y="5" width="20" height="14" rx="4"/><path d="M10 9l5 3-5 3z" fill="currentColor"/>',
      linkedin: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7"/>'
    };
    $("#socials").innerHTML = Object.keys(CONFIG.socials).filter(k => CONFIG.socials[k]).map(k => `<a href="${esc(CONFIG.socials[k])}" target="_blank" rel="noopener" aria-label="${k}"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${sIcons[k]}</svg></a>`).join("");
    $("#floatWa").href = waLink(CONFIG.whatsapp, "Muraho AgriEco");
    $("#year").textContent = new Date().getFullYear();
  }

  function init() {
    renderShell();
    $$(".lang-switch button").forEach(b => b.addEventListener("click", () => { lang = b.dataset.lang; store.set("lang", lang); renderShell(); route(); }));
    $("#menuBtn").addEventListener("click", () => {
      const open = document.body.classList.toggle("menu-open");
      $("#menuBtn").setAttribute("aria-expanded", open);
    });
    $("#tipsForm").addEventListener("submit", e => {
      e.preventDefault(); const ph = $("#tipsPhone").value.trim();
      if (ph.replace(/[^\d]/g, "").length < 9) { toast(t("phone_invalid")); return; }
      sendToEndpoint("SMS tips signup", { phone: ph }); toast(t("tips_done")); e.target.reset();
    });
    window.addEventListener("scroll", () => $("#siteHeader").classList.toggle("scrolled", window.scrollY > 8), { passive: true });
    window.addEventListener("hashchange", route);
    route();
  }
  init();
})();
