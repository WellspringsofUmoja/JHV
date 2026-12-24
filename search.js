/* =========================================================
   search.js: site-wide search for Journey Home Vitals
   ---------------------------------------------------------
   Loaded by main.js once the header is on the page.
   The first time someone searches, it reads the pages listed
   below and gathers everything worth finding:
     • cards (Tales, Techniques, Tools, session topics…) and
       the text of the panel each card opens
     • entries inside the tools (Dry Fasting, Muscle Testing…)
     • sections and accordions with an id
     • Huestory parts in the BE Foundations Portal
     • upcoming events from events.js
   Then it searches that list as you type. Nothing is sent
   anywhere: it all happens in the visitor's browser.

   ADDING A NEW PAGE? Add it to PAGES below, and it becomes
   searchable. (New cards and entries on existing pages are
   found automatically.)
   ========================================================= */
(function () {
  if (window.__jhvSearch) return;          // only set up once
  window.__jhvSearch = true;

  /* ---------- Pages to search: [file, name shown in results] ---------- */
  const PAGES = [
    ['index.html', 'Home'],
    ['BE.html', 'BE'],
    ['MOVE.html', 'MOVE'],
    ['GATHER.html', 'GATHER'],
    ['about.html', 'About'],
    ['value.html', 'Value'],
    ['BE-Foundations.html', 'BE Foundations Portal'],
    ['MOVE-Foundations.html', 'MOVE Foundations Portal'],
    ['Dry-Fasting.html', 'W.i.s.e Dry Fasting'],
    ['Muscle-Testing.html', 'Muscle Testing'],
    ['Energetic-Tending.html', 'Energetic Tending'],
    ['Freeing-Oral-Wellness.html', 'Freeing Oral Wellness'],
    ['Spiraling-Hair.html', 'Spiraling Hair'],
    ['Nurturing-Wise-Relationships.html', 'Nurturing W.i.s.e Relationships'],
    ['Community-Credit.html', 'Community Credit']
  ];
  const CACHE_KEY = 'jhvSearchIndex-v1';
  const CACHE_MINUTES = 15;                 // re-read the pages after this long

  /* ---------- Bring in the look (search.css) ---------- */
  if (!document.querySelector('link[href="search.css"]')) {
    const css = document.createElement('link');
    css.rel = 'stylesheet'; css.href = 'search.css';
    document.head.appendChild(css);
  }

  /* ---------- Little helpers ---------- */
  const clean = s => String(s || '').replace(/\s+/g, ' ').trim();
  const lower = s => clean(s).toLowerCase();
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const here = (location.pathname.split('/').pop() || 'index.html');
  const textOf = el => el ? clean(el.textContent) : '';
  // Text of an element without its forms, scripts, and the like
  function bodyText(el, max) {
    if (!el) return '';
    const c = el.cloneNode(true);
    c.querySelectorAll('script, style, form, nav, button, svg, .tool-gate-section').forEach(x => x.remove());
    const t = clean(c.textContent);
    return max ? t.slice(0, max) : t;
  }

  /* =====================================================
     Gathering everything searchable from one page
     ===================================================== */
  function readPage(file, name, doc) {
    const items = [];
    const add = (o) => { if (o.title) items.push(Object.assign({ page: file, pageName: name }, o)); };
    const url = id => file + '#' + id;

    // The page itself
    const h1 = doc.querySelector('h1');
    const title = clean((doc.title || '').split(/\s[–-]\s/)[0]) || textOf(h1) || name;
    const lead = doc.querySelector('.offerings-title, .tool-subtitle, .tool-hero-text p:not(.tool-badge), .lead');
    add({ kind: 'Page', title, url: file, desc: textOf(lead), body: bodyText(doc.querySelector('main, .site') || doc.body, 20000) });

    // Cards, with the text of the panel each one opens
    doc.querySelectorAll('a.scroll-card[href^="#"]').forEach(a => {
      if (a.classList.contains('scroll-card--away')) return;      // points to another page's card
      const id = a.getAttribute('href').slice(1);
      const panel = doc.getElementById(id);
      const sec = a.closest('section');
      const secName = sec ? textOf(sec.querySelector('h2')) : '';
      add({ kind: secName || 'Card', title: textOf(a.querySelector('h3')), url: url(id),
        desc: textOf(a.querySelector('.card-text p')), keys: clean((a.dataset.search || '') + ' ' + textOf(a.querySelector('.placeholder-chip'))),
        body: bodyText(panel, 8000) });
    });

    // Entries inside the tools
    doc.querySelectorAll('details.tool-entry[id]').forEach(d => {
      const group = d.closest('.tool-group');
      add({ kind: group ? textOf(group.querySelector('.tool-group-title')) || 'Entry' : 'Entry',
        title: textOf(d.querySelector('summary')), url: url(d.id), keys: d.dataset.keywords || '',
        desc: textOf(d.querySelector('.tool-entry-body p:not(.tool-updated)')), body: bodyText(d.querySelector('.tool-entry-body'), 8000) });
    });

    // Other accordions with an id (like MOVE's "Who it's for")
    doc.querySelectorAll('details[id]:not(.tool-entry)').forEach(d => {
      const sum = d.querySelector('summary'); if (!sum) return;
      const small = sum.querySelector('small');
      const t = small ? clean(textOf(sum).replace(textOf(small), '')) : textOf(sum);
      add({ kind: 'Section', title: t, url: url(d.id), desc: textOf(small), body: bodyText(d, 6000) });
    });

    // Sections with a heading
    doc.querySelectorAll('section[id]').forEach(s => {
      const h = s.querySelector('h2'); if (!h || s.id === 'unlock' || s.id === 'directory') return;
      add({ kind: 'Section', title: textOf(h), url: url(s.id),
        desc: textOf(s.querySelector('.lead, .eyebrow, .eyebrow-inverse, .rr-lead')) });
    });

    // Huestory parts in the Foundations Portal
    doc.querySelectorAll('.fd-hsection[id]').forEach(s => {
      add({ kind: 'Huestory', title: textOf(s.querySelector('h3')), url: url(s.id), keys: 'huestory', desc: textOf(s.querySelector('.fd-soft')), body: bodyText(s, 6000) });
    });
    return items;
  }

  /* ---------- Upcoming events, from events.js ---------- */
  function loadEvents() {
    return new Promise(resolve => {
      const done = () => resolve(typeof JHV_EVENTS !== 'undefined' ? JHV_EVENTS : (window.JHV_EVENTS || []));
      if (typeof JHV_EVENTS !== 'undefined' || window.JHV_EVENTS) return done();
      const s = document.createElement('script');
      s.src = 'events.js'; s.onload = done; s.onerror = () => resolve([]);
      document.body.appendChild(s);
    });
  }
  function eventItems(list) {
    const today = new Date().toISOString().slice(0, 10);
    const tmp = document.createElement('div');
    return (list || []).filter(e => e && e.id && (e.endDate || e.date || '') >= today).map(e => {
      tmp.innerHTML = e.description || '';
      const when = e.date ? new Date(e.date + 'T12:00:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : '';
      return { page: 'GATHER.html', pageName: 'Upcoming events', kind: 'Event', title: clean(e.title), url: 'GATHER.html#event-' + e.id,
        desc: [when, clean(e.location)].filter(Boolean).join(' · '), body: clean(tmp.textContent) + ' ' + clean(e.more || '') };
    });
  }

  /* ---------- Build (or reuse) the whole list ---------- */
  let INDEX = null, building = null;
  function buildIndex() {
    if (INDEX) return Promise.resolve(INDEX);
    if (building) return building;
    try {
      const saved = JSON.parse(sessionStorage.getItem(CACHE_KEY) || 'null');
      if (saved && Date.now() - saved.at < CACHE_MINUTES * 60000) { INDEX = saved.items; return Promise.resolve(INDEX); }
    } catch (e) {}
    const parser = new DOMParser();
    building = Promise.all(PAGES.map(([file, name]) =>
      fetch(file).then(r => r.ok ? r.text() : '').then(html => html ? readPage(file, name, parser.parseFromString(html, 'text/html')) : []).catch(() => [])
    ).concat([loadEvents().then(eventItems)])).then(groups => {
      INDEX = [].concat(...groups).map(it => Object.assign(it, {
        _t: lower(it.title), _k: lower(it.keys), _d: lower(it.desc), _b: lower(it.body)
      }));
      try { sessionStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), items: INDEX })); } catch (e) {}
      return INDEX;
    });
    return building;
  }

  /* =====================================================
     Searching: every word must appear somewhere.
     Title matches count most, then keywords, then the
     description, then the full text.
     ===================================================== */
  function search(q) {
    const words = lower(q).replace(/[^\w.'\s-]/g, ' ').split(' ').filter(w => w.length > 1 || /\d/.test(w));
    if (!words.length) return [];
    const out = [];
    INDEX.forEach(it => {
      let score = 0;
      for (const w of words) {
        let s = 0;
        if (it._t.includes(w)) s += it._t.startsWith(w) ? 14 : 10;
        if (it._k.includes(w)) s += 5;
        if (it._d.includes(w)) s += 3;
        if (it._b.includes(w)) s += 1;
        if (!s) return;                       // a word that appears nowhere: skip this item
        score += s;
      }
      if (it._t === lower(q)) score += 20;
      if (it.kind === 'Page') score -= 2;     // prefer the exact card or entry over the whole page
      out.push({ it, score, words });
    });
    out.sort((a, b) => b.score - a.score);
    return out.slice(0, 12);
  }
  // A short line to show under the result, from where the words were found
  function snippet(it, words) {
    const cut = t => t.length > 160 ? t.slice(0, 157).replace(/\s+\S*$/, '') + '…' : t;
    if (it.desc && words.some(w => it._d.includes(w) || it._t.includes(w))) return cut(it.desc);
    const b = it.body || '', w = words.find(x => it._b.includes(x));
    if (!w) return cut(it.desc || '');
    const i = it._b.indexOf(w), start = Math.max(0, i - 50);
    return (start ? '…' : '') + b.slice(start, start + 140).trim() + '…';
  }
  function mark(text, words) {
    let h = esc(text);
    words.forEach(w => { if (w.length > 1) h = h.replace(new RegExp('(' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig'), '<mark>$1</mark>'); });
    return h;
  }

  /* =====================================================
     The search box (its HTML lives in header.html)
     ===================================================== */
  const panel = () => document.getElementById('siteSearch');
  const input = () => document.getElementById('siteSearchInput');
  const results = () => document.getElementById('siteSearchResults');

  function openSearch() {
    const p = panel(); if (!p) return;
    p.hidden = false;
    document.querySelector('.site-search-toggle')?.setAttribute('aria-expanded', 'true');
    input().focus();
    buildIndex().then(() => { if (input().value) run(); });   // start reading pages right away
  }
  function closeSearch() {
    const p = panel(); if (!p) return;
    p.hidden = true;
    document.querySelector('.site-search-toggle')?.setAttribute('aria-expanded', 'false');
  }

  let timer;
  function run() {
    const q = input().value.trim(), box = results();
    if (q.length < 2) { box.innerHTML = q ? '' : '<p class="site-search-note">Try: dry fasting, ledger, muscle testing, events, teeth…</p>'; return; }
    if (!INDEX) box.innerHTML = '<p class="site-search-note">Gathering the site…</p>';
    buildIndex().then(() => {
      const found = search(q);
      box.innerHTML = found.length ? found.map((r, i) => `
        <a class="site-search-result" href="${esc(r.it.url)}" data-i="${i}">
          <span class="site-search-where">${esc(r.it.pageName)}${r.it.kind && r.it.kind !== 'Page' ? ' · ' + esc(r.it.kind) : ''}</span>
          <span class="site-search-title">${mark(r.it.title, r.words)}</span>
          ${snippet(r.it, r.words) ? `<span class="site-search-snip">${mark(snippet(r.it, r.words), r.words)}</span>` : ''}
        </a>`).join('') + `<p class="site-search-note">${found.length === 12 ? 'Showing the top 12. Add a word to narrow it down.' : ''}</p>`
        : `<p class="site-search-note">Nothing matches "${esc(q)}" yet. Try a simpler word, or <a href="index.html#connect">ask us directly</a>.</p>`;
    });
  }

  // Going to a result. On the same page, open what it points to.
  function go(link, ev) {
    const href = link.getAttribute('href'), [file, id] = href.split('#');
    closeSearch();
    if ((file || 'index.html') !== here || !id) return;   // another page: let the link do its job
    ev.preventDefault();
    if (location.hash === '#' + id) history.replaceState(null, '', location.pathname + location.search);
    location.hash = id;                                    // panels and accordions listen for this
    setTimeout(() => {
      const el = document.getElementById(id); if (!el) return;
      let p = el; while (p) { if (p.tagName === 'DETAILS') p.open = true; p = p.parentElement; }
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  }

  // One set of listeners for everything (works whenever the header arrives)
  document.addEventListener('click', e => {
    if (e.target.closest('.site-search-toggle')) { e.preventDefault(); panel()?.hidden ? openSearch() : closeSearch(); return; }
    if (e.target.closest('.site-search-close')) { closeSearch(); return; }
    const r = e.target.closest('.site-search-result'); if (r) { go(r, e); return; }
    const p = panel();
    if (p && !p.hidden && !p.contains(e.target)) closeSearch();
  });
  document.addEventListener('input', e => { if (e.target.id === 'siteSearchInput') { clearTimeout(timer); timer = setTimeout(run, 120); } });
  document.addEventListener('keydown', e => {
    const p = panel(); if (!p) return;
    // "/" opens search from anywhere (unless typing in a box)
    if (e.key === '/' && p.hidden && !/input|textarea|select/i.test(document.activeElement.tagName)) { e.preventDefault(); openSearch(); return; }
    if (p.hidden) return;
    if (e.key === 'Escape') { closeSearch(); document.querySelector('.site-search-toggle')?.focus(); return; }
    const list = [...p.querySelectorAll('.site-search-result')]; if (!list.length) return;
    const i = list.indexOf(document.activeElement);
    if (e.key === 'ArrowDown') { e.preventDefault(); (list[i + 1] || list[0]).focus(); }
    if (e.key === 'ArrowUp') { e.preventDefault(); i <= 0 ? input().focus() : list[i - 1].focus(); }
    if (e.key === 'Enter' && document.activeElement === input()) { e.preventDefault(); list[0].click(); }
  });
})();
