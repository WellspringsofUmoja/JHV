/* =========================================================
   value.js – Journey Home Vitals
   ---------------------------------------------------------
   Two small jobs, one file:

   1. COPY BUTTONS (on the Value page)
      Any <button data-copy="text"> copies that text, so people
      can paste your Zelle email or a crypto address.

   2. A GENTLE INVITATION POP-UP (on tools and the portal)
      - Every page with this script counts which DAYS someone visits.
      - From their 3rd different day, after they've been on a page
        for a little while, a gentle invitation appears, inviting
        them to share the value they've found.

      - Once it has appeared, it rests for a while before asking again.
      - Everything is remembered only in their own browser:
        nothing is sent anywhere, nothing is tracked.

   TO ADD IT TO A PAGE: put this line before </body>
       <script src="value.js"></script>

   TO PREVIEW IT RIGHT AWAY: add ?invite=test to a page's address,
   e.g. Muscle-Testing.html?invite=test (it appears after 3 seconds).
   ========================================================= */

(function () {
  /* ---------- Settings you can change ---------- */
  const DAY_TO_START   = 3;    // ask from the 3rd different day someone visits
  const SECONDS_ON_PAGE = 90;  // ...after this many seconds on a page
  const REST_DAYS       = 14;  // after it appears, wait this long before asking again
  const REST_AFTER_YES  = 60;  // if they click through to offer, wait longer
  const PAGE_LINK       = '/value';    // your Value page (value.html, served at /value)

  const KEY = 'jhvValue';
  const DAY_MS = 24 * 60 * 60 * 1000;


  /* ---------- 1. Copy buttons ---------- */
  document.addEventListener('click', async e => {
    const btn = e.target.closest('[data-copy]');
    if (!btn) return;
    const text = btn.dataset.copy;
    let ok = false;
    try { await navigator.clipboard.writeText(text); ok = true; }
    catch (err) {
      // older browsers: select the text so they can copy it themselves
      const tmp = document.createElement('textarea');
      tmp.value = text;
      document.body.appendChild(tmp);
      tmp.select();
      try { ok = document.execCommand('copy'); } catch (e2) {}
      tmp.remove();
    }
    const label = btn.textContent;
    btn.textContent = ok ? 'Copied ✓' : 'Select & copy';
    setTimeout(() => { btn.textContent = label; }, 1800);
  });


  /* ---------- 2. The invitation ---------- */
  // Don't ask on the Value page itself
  if (document.body.hasAttribute('data-value-page')) return;

  const testing = new URLSearchParams(location.search).get('invite') === 'test';

  let data = { days: [], restUntil: 0 };
  try { data = Object.assign(data, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {} };

  // Count today (dates in the visitor's own time zone)
  const d = new Date();
  const today = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  if (!data.days.includes(today)) {
    data.days.push(today);
    data.days = data.days.slice(-60);
    save();
  }

  const ready = testing ||
    (data.days.length >= DAY_TO_START && Date.now() > (data.restUntil || 0));
  if (!ready) return;

  // Count only the time the page is actually open in front of them
  let seen = 0;
  const need = testing ? 3 : SECONDS_ON_PAGE;
  const timer = setInterval(() => {
    if (document.visibilityState !== 'visible') return;
    seen += 1;
    if (seen >= need) { clearInterval(timer); invite(); }
  }, 1000);

  function rest(days) {
    data.restUntil = Date.now() + days * DAY_MS;
    save();
  }

  function invite() {
    if (!testing) rest(REST_DAYS);   // so it never repeats on the next page

    const style = document.createElement('style');
    style.textContent = `
      .rcp-invite { margin: auto; inset: 0; max-height: calc(100% - 2rem); overflow: auto;
        max-width: 460px; width: calc(100% - 2rem); padding: 0; border: 0;
        border-radius: var(--radius, 14px); background: var(--section-light, #fdfaf4);
        color: var(--text, #3a322c); box-shadow: 0 20px 60px rgba(0,0,0,.3); }
      .rcp-invite::backdrop { background: rgba(58,50,44,.45); }
      .rcp-invite-inner { position: relative; padding: 2rem 1.8rem 1.6rem; text-align: center; }
      .rcp-invite-eyebrow { margin: 0 0 .4rem; font-size: .78rem; letter-spacing: .12em;
        text-transform: uppercase; color: var(--action-alt, #059288); font-weight: 700; }
      .rcp-invite h2 { margin: 0 0 .8rem; font-family: var(--font-head, Georgia, serif);
        font-size: 1.6rem; line-height: 1.2; color: var(--text-strong, #a54a0a); }
      .rcp-invite p { margin: 0 0 1rem; line-height: 1.6; }
      .rcp-invite-actions { display: flex; flex-wrap: wrap; gap: .7rem; justify-content: center; margin-top: 1.3rem; }
      .rcp-invite-later { background: none; border: 0; padding: .6rem 1rem; font: inherit;
        color: var(--text-soft, #6b5d52); text-decoration: underline; cursor: pointer; }
      .rcp-invite-close { position: absolute; top: .6rem; right: .7rem; width: 2.2rem; height: 2.2rem;
        border: 0; border-radius: 50%; background: transparent; font-size: 1.4rem; line-height: 1;
        color: var(--text-soft, #6b5d52); cursor: pointer; }
      .rcp-invite-close:hover { background: var(--section, #b6ac9b); }
      .rcp-invite-note { font-size: .85rem; color: var(--text-soft, #6b5d52); margin: 1rem 0 0 !important; }
    `;
    document.head.appendChild(style);

    const dlg = document.createElement('dialog');
    dlg.className = 'rcp-invite';
    dlg.setAttribute('aria-labelledby', 'rcpInviteTitle');
    dlg.innerHTML = `
      <div class="rcp-invite-inner">
        <button type="button" class="rcp-invite-close" aria-label="Close">×</button>
        <p class="rcp-invite-eyebrow">A gentle invitation</p>
        <h2 id="rcpInviteTitle">Has this been of value to you?</h2>
        <p>You've returned a few times now, and that nourishes us deeply. Everything here is offered freely, never stuck behind a paywall.</p>
        <p>If you've found value here, you're welcome to share how you value it, in whatever form and amount feels right.</p>
        <div class="rcp-invite-actions">
          <a class="btn-primary rcp-invite-yes" href="${PAGE_LINK}">Share your value</a>
          <button type="button" class="rcp-invite-later">Maybe later</button>
        </div>
        <p class="rcp-invite-note">We'll only ask now and then.</p>
      </div>`;
    document.body.appendChild(dlg);

    const close = () => { dlg.close(); };
    dlg.querySelector('.rcp-invite-close').addEventListener('click', close);
    dlg.querySelector('.rcp-invite-later').addEventListener('click', close);
    dlg.querySelector('.rcp-invite-yes').addEventListener('click', () => {
      if (!testing) rest(REST_AFTER_YES);
    });
    dlg.addEventListener('click', e => { if (e.target === dlg) close(); }); // click outside
    dlg.addEventListener('close', () => dlg.remove());

    if (typeof dlg.showModal === 'function') dlg.showModal();
    else dlg.setAttribute('open', '');
  }
})();
