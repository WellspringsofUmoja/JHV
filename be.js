/* =========================================================
   be.js – small helpers for the BE W.i.s.e page
   Journey Home Vitals
   Load after main.js and BEFORE expandable.js.
   1. Long testimonials are cut short, with a "Read more" button.
   2. The testimonial row shows "Scroll for more" only when it overflows.
   3. Any link to something inside a closed accordion opens the
      accordion first (so BE.html#topic-website still works).
   ========================================================= */

(function () {
  /* ---------- 1. Read more / read less ---------- */
  function setupQuotes() {
    document.querySelectorAll('.be-quote').forEach(q => {
      const text = q.querySelector('.be-quote-text');
      const btn = q.querySelector('.be-readmore');
      if (!text || !btn) return;
      if (q.classList.contains('is-expanded')) return;
      const clamped = text.scrollHeight > text.clientHeight + 2;
      text.classList.toggle('is-clamped', clamped);
      btn.hidden = !clamped;
    });
  }
  document.addEventListener('click', e => {
    const btn = e.target.closest('.be-readmore');
    if (!btn) return;
    const q = btn.closest('.be-quote');
    const open = q.classList.toggle('is-expanded');
    btn.textContent = open ? 'Read less' : 'Read more';
  });

  /* ---------- 2. "Scroll for more" under the testimonials ---------- */
  function updateHints() {
    document.querySelectorAll('.be-quotes-wrap').forEach(w => {
      const row = w.querySelector('.be-quotes');
      const hint = w.querySelector('.be-quotes-hint');
      if (row && hint) hint.hidden = !(row.scrollWidth > row.clientWidth + 1);
    });
  }

  function refresh() { setupQuotes(); updateHints(); }
  // Sizes are only known once an accordion is open, so re-check then too
  document.querySelectorAll('details').forEach(d => d.addEventListener('toggle', refresh));
  window.addEventListener('resize', refresh);
  window.addEventListener('load', refresh);
  refresh();

  /* ---------- 3. Open accordions that hold a linked target ---------- */
  function openAround(id) {
    const el = id && document.getElementById(id);
    if (!el) return;
    if (el.tagName === 'DETAILS') el.open = true;   // a link straight to an accordion opens it
    let d = el.parentElement && el.parentElement.closest('details');
    while (d) {
      d.open = true;
      d = d.parentElement && d.parentElement.closest('details');
    }
  }
  // capture phase, so this runs before expandable.js opens a panel
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href*="#"]');
    if (!a) return;
    const url = new URL(a.href, location.href);
    if (url.pathname !== location.pathname) return;
    openAround(decodeURIComponent(url.hash.slice(1)));
  }, true);
  window.addEventListener('hashchange', () => openAround(decodeURIComponent(location.hash.slice(1))));
  openAround(decodeURIComponent(location.hash.slice(1)));
})();
