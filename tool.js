/* =========================================================
   tool.js — shared script for T.O.O.L.S. pages
   (Techniques Online, Offered for Limitless Sovereignty)
   Journey Home Vitals
   ---------------------------------------------------------
   Works on any page built like Spiraling-Hair.html:
   - .tool-tab buttons switch between .tool-section blocks
     (a section with data-always, like "Start here", always shows)
   - each <details class="tool-entry" id="..."> is one entry
   - #toolSearch filters every entry in every section,
     opens the matches, and highlights the words
   - links like Page.html#braid-the-roots open that entry
   No AI, no outside services: it all runs in the page.
   ========================================================= */

(function () {
  const tabs     = [...document.querySelectorAll('.tool-tab')];
  const sections = [...document.querySelectorAll('.tool-section')];
  const entries  = [...document.querySelectorAll('.tool-entry')];
  const groups   = [...document.querySelectorAll('.tool-group')];
  const search   = document.getElementById('toolSearch');
  const status   = document.querySelector('.tool-search-status');
  const noResult = document.querySelector('.tool-no-results');
  if (!sections.length) return;

  const tabbed = sections.filter(s => !s.hasAttribute('data-always'));
  let activeTab = (tabs[0] && tabs[0].dataset.tab) || (tabbed[0] && tabbed[0].dataset.section);
  const showActive = () => tabbed.forEach(s => { s.hidden = s.dataset.section !== activeTab; });

  /* ---------- Tabs ---------- */
  function showTab(name) {
    activeTab = name;
    tabs.forEach(t => {
      const on = t.dataset.tab === name;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', on);
    });
    if (!search || !search.value.trim()) showActive();
  }
  tabs.forEach(t => t.addEventListener('click', () => {
    if (search && search.value) { search.value = ''; runSearch(); }
    showTab(t.dataset.tab);
  }));

  /* ---------- Highlighting ---------- */
  function clearMarks() {
    document.querySelectorAll('mark.tool-mark').forEach(m => {
      m.replaceWith(document.createTextNode(m.textContent));
    });
    entries.forEach(e => e.normalize());
  }

  function markWords(el, words) {
    if (!words.length) return;
    const pattern = new RegExp('(' + words.map(w =>
      w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'gi');
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, {
      acceptNode: n => n.parentElement.closest('script, style, mark')
        ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(node => {
      const text = node.nodeValue;
      pattern.lastIndex = 0;
      if (!pattern.test(text)) return;
      const frag = document.createDocumentFragment();
      let last = 0;
      text.replace(pattern, (match, _g, offset) => {
        frag.append(text.slice(last, offset));
        const m = document.createElement('mark');
        m.className = 'tool-mark';
        m.textContent = match;
        frag.append(m);
        last = offset + match.length;
      });
      frag.append(text.slice(last));
      node.replaceWith(frag);
    });
  }

  /* ---------- Search ---------- */
  // Remember which entries were open before searching, to restore after
  let openBefore = null;

  function runSearch() {
    const q = search.value.trim().toLowerCase();
    const words = q.split(/\s+/).filter(w => w.length > 1);
    clearMarks();

    if (!words.length) {
      entries.forEach(e => { e.hidden = false; });
      groups.forEach(g => { g.hidden = false; });
      document.querySelectorAll('.tool-jump').forEach(j => { j.hidden = false; });
      if (openBefore) entries.forEach(e => { e.open = openBefore.has(e); });
      openBefore = null;
      if (status) status.textContent = '';
      if (noResult) noResult.hidden = true;
      sections.forEach(s => { if (s.hasAttribute('data-always')) s.hidden = false; });
      showActive();
      return;
    }

    if (!openBefore) openBefore = new Set(entries.filter(e => e.open));

    let count = 0;
    entries.forEach(e => {
      const text = (e.textContent + ' ' + (e.dataset.keywords || '')).toLowerCase();
      const hit = words.every(w => text.includes(w));
      e.hidden = !hit;
      e.open = hit;
      if (hit) { count++; markWords(e, words); }
    });

    // Hide groups and sections that have no matches; show all sections that do
    groups.forEach(g => { g.hidden = !g.querySelector('.tool-entry:not([hidden])'); });
    sections.forEach(s => { s.hidden = !s.querySelector('.tool-entry:not([hidden])'); });
    document.querySelectorAll('.tool-jump').forEach(j => { j.hidden = true; });

    if (status) status.textContent = count
      ? count + (count === 1 ? ' entry matches' : ' entries match') + ' “' + search.value.trim() + '”'
      : '';
    if (noResult) noResult.hidden = count > 0;
  }

  if (search) {
    let timer;
    search.addEventListener('input', () => {
      clearTimeout(timer);
      timer = setTimeout(runSearch, 120);
    });
    search.addEventListener('keydown', e => {
      if (e.key === 'Escape') { search.value = ''; runSearch(); }
    });
  }

  /* ---------- Links to entries & groups (e.g. #braid-the-roots) ---------- */
  function openTarget(id, smooth) {
    const el = id && document.getElementById(id);
    if (!el) return false;
    const section = el.closest('.tool-section');
    if (!section) return false;
    if (search && search.value) { search.value = ''; runSearch(); }
    if (!section.hasAttribute('data-always')) showTab(section.dataset.section);
    if (el.matches('.tool-entry')) el.open = true;
    el.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
    const summary = el.querySelector('summary');
    if (summary) summary.focus({ preventScroll: true });
    return true;
  }

  const locked = () => document.querySelector('[data-gated]') &&
    !document.documentElement.classList.contains('tools-unlocked');

  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = decodeURIComponent(a.getAttribute('href').slice(1));
    const gate = document.getElementById('unlock');
    if (locked() && gate && id === 'directory') {
      e.preventDefault();
      gate.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    if (openTarget(id, true)) {
      e.preventDefault();
      history.replaceState(null, '', '#' + id);
    }
  });

  // Keep the address bar pointing at whatever entry was last opened
  entries.forEach(e => e.addEventListener('toggle', () => {
    if (e.open && !(search && search.value.trim())) history.replaceState(null, '', '#' + e.id);
  }));

  // When the email gate unlocks, open whatever entry the address names
  document.addEventListener('tool:unlocked', () => {
    if (location.hash) setTimeout(() => openTarget(decodeURIComponent(location.hash.slice(1)), true), 50);
  });

  showTab(activeTab);
  if (location.hash) {
    // wait a tick so the page has its layout before scrolling
    setTimeout(() => openTarget(decodeURIComponent(location.hash.slice(1)), false), 50);
  }
})();
