/* =========================================================
   BE-Foundations.js — BE Foundations, step by step
   Journey Home Vitals
   ---------------------------------------------------------
   HOW IT WORKS
   - Each step in BE-Foundations.html is a <div class="fd-step" data-step="name">.
   - Any button with data-go="name" moves to that step.
   - data-back goes to the previous step; data-restart starts over.
   - The progress dots along the top are buttons: tap any stage you've
     already reached to go back and look over it (your answers stay).
   - data-requires="textareaId" keeps a Continue button from working
     until that box has something written in it.
   - Textareas with data-save="key" are remembered in this browser,
     and anything with data-show="key" displays what was written.
   - "anchor" is the rewritten definition if there is one,
     otherwise the first definition.

   VIDEO: the "continue" button appears when the video ends.
   If you'd rather use YouTube or Vimeo, swap the <video> for their
   embed code; the small "I've already done the breath" link still
   lets people move on.
   ========================================================= */

(function () {
  const STORE = 'beFoundations';
  const root = document.querySelector('.fd-frame');
  if (!root) return;

  const steps = [...root.querySelectorAll('.fd-step')];
  const progress = document.querySelector('.fd-progress');

  // The dots along the top: which steps count as which stage
  const STAGES = [
    { label: 'Welcome',   steps: ['welcome'] },
    { label: 'Define',    steps: ['define'] },
    { label: 'Breathe',   steps: ['breath'] },
    { label: 'Connect',   steps: ['compare', 'rewrite'] },
    { label: 'Anchor',    steps: ['anchored'] },
    { label: 'Deepen',    steps: ['contemplation', 'visualization', 'meditation'] },
    { label: 'Culture',   steps: ['culturing'] },
    { label: 'Closing',   steps: ['continue'] },
    { label: 'Bonus',     steps: ['huestory'], bonus: true }  // the Huestory
  ];
  // The Bonus opens up as soon as someone reaches Culture
  const CULTURE = STAGES.findIndex(s => s.label === 'Culture');

  /* ---------- Remembering answers (this browser only) ---------- */
  let state = { answers: {}, step: 'welcome', trail: [], furthest: 0, lastIn: {} };
  try {
    const saved = JSON.parse(localStorage.getItem(STORE));
    if (saved && saved.answers) state = Object.assign(state, saved);
  } catch (e) { /* private mode or blocked storage: start fresh */ }
  state.lastIn = state.lastIn || {};
  const stageOf = name => STAGES.findIndex(s => s.steps.includes(name));
  // People who were already partway through: count every step they've been on
  [state.step, ...(state.trail || [])].forEach(n => {
    const i = stageOf(n);
    if (i > (state.furthest || 0)) state.furthest = i;
  });

  function save() {
    try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (e) {}
  }

  function anchorText() {
    const a = state.answers;
    return (a.rewrite && a.rewrite.trim()) || (a.definition || '').trim();
  }

  /* ---------- Fill in saved answers ---------- */
  root.querySelectorAll('textarea[data-save]').forEach(ta => {
    const key = ta.dataset.save;
    if (state.answers[key]) ta.value = state.answers[key];
    ta.addEventListener('input', () => {
      state.answers[key] = ta.value;
      save();
      updateButtons();
    });
  });

  function renderShown() {
    root.querySelectorAll('[data-show]').forEach(el => {
      const key = el.dataset.show;
      const value = key === 'anchor' ? anchorText() : (state.answers[key] || '').trim();
      const prefix = el.dataset.showPrefix || '';
      el.textContent = value ? prefix + value : '';
      if (el.classList.contains('fd-echo')) el.textContent = value ? '“' + value + '”' : '';
    });
  }

  /* ---------- Continue buttons wait for an answer ---------- */
  function updateButtons() {
    root.querySelectorAll('[data-requires]').forEach(btn => {
      const ta = document.getElementById(btn.dataset.requires);
      btn.disabled = !(ta && ta.value.trim());
    });
  }

  /* ---------- Progress dots ---------- */
  if (progress) {
    progress.innerHTML = STAGES.map((s, i) =>
      `<li${s.bonus ? ' class="is-bonus"' : ''}><button type="button" class="fd-dot-btn" data-stage="${i}">` +
      `<span class="fd-dot"></span><span class="fd-dot-label">${s.label}</span></button></li>`
    ).join('');

    // Tap a stage you've reached to go back (or forward again) to it
    progress.addEventListener('click', e => {
      const btn = e.target.closest('.fd-dot-btn');
      if (!btn || btn.disabled) return;
      const i = +btn.dataset.stage;
      const last = state.lastIn[i];
      const target = (last && STAGES[i].steps.includes(last)) ? last : STAGES[i].steps[0];
      if (target !== state.step) show(target);
    });
  }
  function renderProgress(stepName) {
    if (!progress) return;
    const current = stageOf(stepName);
    [...progress.children].forEach((li, i) => {
      const btn = li.querySelector('.fd-dot-btn');
      const reachable = i <= state.furthest || (STAGES[i].bonus && state.furthest >= CULTURE);
      btn.disabled = !reachable;
      btn.title = reachable ? 'Go to ' + STAGES[i].label : STAGES[i].label + ' (not reached yet)';
      li.classList.toggle('is-reached', reachable);
      li.classList.toggle('is-done', i < current || (reachable && i !== current));
      li.classList.toggle('is-current', i === current);
      if (i === current) li.setAttribute('aria-current', 'step');
      else li.removeAttribute('aria-current');
    });
  }

  /* ---------- Practice bar: shown on every step after "anchored" ---------- */
  const practiceBar = root.querySelector('.fd-practice-bar');
  const BEFORE_ANCHOR = ['welcome', 'define', 'breath', 'compare', 'rewrite', 'anchored'];
  function updatePracticeBar(stepName) {
    if (!practiceBar) return;
    practiceBar.hidden = !state.answers.anchoredSeen || BEFORE_ANCHOR.includes(stepName);
    practiceBar.querySelectorAll('.fd-mini').forEach(b => {
      const here = b.dataset.go === stepName;
      b.classList.toggle('is-here', here);
      if (here) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
  }

  /* ---------- Moving between steps ---------- */
  function show(name, { remember = true, scroll = true } = {}) {
    const next = steps.find(s => s.dataset.step === name);
    if (!next) return;
    // Coming back to "anchored" from a practice shouldn't make
    // "← Back" bounce into that practice again
    const fromPractice = !BEFORE_ANCHOR.includes(state.step);
    if (remember && state.step && state.step !== name && !(name === 'anchored' && fromPractice)) {
      state.trail.push(state.step);
    }
    state.step = name;
    const stage = stageOf(name);
    if (stage > state.furthest) state.furthest = stage;
    state.lastIn[stage] = name;
    save();

    steps.forEach(s => { s.hidden = s !== next; });
    if (name === 'anchored') { state.answers.anchoredSeen = true; save(); }
    updatePracticeBar(name);
    renderShown();
    updateButtons();
    renderProgress(name);

    // Pause any video or audio that's no longer on screen
    root.querySelectorAll('video, audio').forEach(m => {
      if (!next.contains(m)) m.pause();
    });

    if (scroll) {
      document.getElementById('journey').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    const heading = next.querySelector('h2');
    if (heading) {
      heading.setAttribute('tabindex', '-1');
      heading.focus({ preventScroll: true });
    }
  }

  root.addEventListener('click', e => {
    const go = e.target.closest('[data-go]');
    if (go && !go.disabled) { show(go.dataset.go); return; }

    if (e.target.closest('[data-back]')) {
      let prev = state.trail.pop();
      // skip over the step we're on, and (from "anchored") anything after it,
      // so Back from "anchored" returns to the question that came before it
      while (prev && (prev === state.step || (state.step === 'anchored' && !BEFORE_ANCHOR.includes(prev)))) {
        prev = state.trail.pop();
      }
      show(prev || 'welcome', { remember: false });
      return;
    }

    // Yes / not-sure buttons that reveal a response in place
    const reveal = e.target.closest('[data-reveal]');
    if (reveal) {
      const group = reveal.dataset.group;
      root.querySelectorAll(`.fd-reveal[data-group="${group}"]`).forEach(r => {
        r.hidden = r.id !== reveal.dataset.reveal;
      });
      root.querySelectorAll(`[data-reveal][data-group="${group}"]`).forEach(b => {
        b.classList.toggle('is-picked', b === reveal);
      });
      state.answers['choice-' + group] = reveal.dataset.reveal;
      save();
      return;
    }

    if (e.target.closest('[data-restart]')) {
      root.querySelectorAll('.fd-reveal').forEach(r => { r.hidden = true; });
      root.querySelectorAll('[data-reveal]').forEach(b => b.classList.remove('is-picked'));
      state = { answers: {}, step: 'welcome', trail: [], furthest: 0, lastIn: {} };
      save();
      root.querySelectorAll('textarea[data-save]').forEach(ta => { ta.value = ''; });
      afterVideo.hidden = true;
      show('welcome', { remember: false });
    }
  });

  /* ---------- Video: show "continue" when it ends ---------- */
  const video = document.getElementById('fdVideo');
  const afterVideo = root.querySelector('.fd-after-video');
  if (video && afterVideo) {
    video.addEventListener('ended', () => {
      afterVideo.hidden = false;
      afterVideo.querySelector('button').focus();
    });
  }

  /* ---------- Restore yes / not-sure choices ---------- */
  Object.keys(state.answers).filter(k => k.startsWith('choice-')).forEach(k => {
    const btn = root.querySelector(`[data-reveal="${state.answers[k]}"]`);
    if (btn) btn.click();
  });

  /* ---------- Start where they left off ---------- */
  show(state.step || 'welcome', { remember: false, scroll: false });
})();
