/* =========================================================
   gate.js — the gentle email gate for T.O.O.L.S. pages
   (Techniques Online, Offered for Limitless Sovereignty)
   Journey Home Vitals
   ---------------------------------------------------------
   HOW IT WORKS
   - Anything with the data-gated attribute stays hidden until
     the visitor shares their email in the .tool-gate form.
   - Used on every T.O.O.L.S. page and the BE Foundations Portal.
   - The form sends the email to your Netlify Forms list
     (form name: "tools-access"), then unlocks the page.
   - This browser remembers, so returning visitors go straight in,
     and one signup unlocks ALL your T.O.O.L.S. pages.
   - To use it on another tool page, copy:
       1. the small <script> in the <head>
       2. the <section class="tool-gate-section"> block
       3. data-gated on whatever should stay locked
       4. <script src="gate.js"></script> before tool.js
     and change the hidden "tool" field to that tool's name.
   ========================================================= */

(function () {
  const KEY = 'jhvToolsAccess';
  const root = document.documentElement;
  const form = document.querySelector('.tool-gate form');

  function remember(email) {
    try {
      localStorage.setItem(KEY, JSON.stringify({ email: email, since: new Date().toISOString() }));
    } catch (e) { /* private browsing: unlocks for this visit only */ }
  }

  function unlock() {
    root.classList.add('tools-unlocked');
    // let tool.js open any entry named in the address (e.g. #braid-the-roots)
    document.dispatchEvent(new CustomEvent('tool:unlocked'));
  }

  // Already signed up on this device?
  try { if (localStorage.getItem(KEY)) unlock(); } catch (e) {}

  // Came back from a no-JavaScript form submission (?unlocked=1)
  if (new URLSearchParams(location.search).get('unlocked') === '1') {
    remember('');
    unlock();
    history.replaceState(null, '', location.pathname + location.hash);
  }

  if (!form) return;

  const status = form.querySelector('.tool-gate-status');
  const button = form.querySelector('button[type="submit"]');

  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (!form.reportValidity()) return;

    const email = form.querySelector('[name="email"]').value.trim();
    button.disabled = true;
    if (status) status.textContent = 'Opening your tool…';

    try {
      // Netlify Forms receives the submission at any page on the site
      await fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(new FormData(form)).toString()
      });
    } catch (err) {
      // Even if the network hiccups, don't leave them stuck at the door
      console.warn('Email could not be sent to Netlify Forms:', err);
    }

    remember(email);
    unlock();
    // scroll to whatever was locked (the directory on tool pages, the journey on the portal)
    const target = document.querySelector('[data-gated]');
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
})();
