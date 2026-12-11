/* =========================================================
   MOVE-Foundations.js – the Move W.i.s.e Foundations Portal
   Journey Home Vitals
   ---------------------------------------------------------
   HOW IT WORKS (same pattern as BE-Foundations.js)
   - Each step in MOVE-Foundations.html is <div class="fd-step" data-step="name">.
   - Any button with data-go="name" moves to that step.
   - data-back goes to the previous step; data-restart starts over.
   - The progress dots along the top are buttons: tap any stage you've
     already reached to go back to it (answers stay).
   - data-requires="textareaId" keeps a Continue button from working
     until that box has something written in it.
   - Textareas with data-save="key" are remembered in this browser,
     and anything with data-show="key" displays what was written.

   THE WELLNESS CUISINE
   - The checklist and the menu are both built from CATEGORIES below.
   - To add a practice: add it to the "options" list of its category.
   - To rename a category or change its question: edit it here.
   - Column A = inner currents, Column B = outer currents.
     Rows 1 to 6 in each column, like an Emotion Code chart, so the
     menu can be muscle tested: column, then row, then practice.
   ========================================================= */

const CATEGORIES = [
  // ---------- COLUMN A: inner currents ----------
  { id: 'A1', col: 'A', row: 1, name: 'Breath',
    ask: 'Is it something about my breath?',
    options: ['The Well Breath', 'Deep belly breathing', 'Humming or bee breath', 'Alternate nostril breathing',
              'Breath of fire', 'Box breathing', 'Conscious connected breathwork', 'Wim Hof method', 'Pranayama'] },
  { id: 'A2', col: 'A', row: 2, name: 'Stillness & meditation',
    ask: 'Is it a way of being still, or of seeing within?',
    options: ['The WombVerse Meditation', 'Silent sitting', 'Gratitude meditation', 'Walking meditation',
              'Mantra', 'Prayer', 'Visualization', 'Yoga nidra'] },
  { id: 'A3', col: 'A', row: 3, name: 'Energetic frameworks',
    ask: 'Is it something in my energy body?',
    options: ['Energetic tending', 'Emotion Code / Body Code', 'Muscle testing', 'Reiki', 'Chakra work',
              'Meridians & acupressure', 'Acupuncture', 'EFT tapping', 'Crystals & stones'] },
  { id: 'A4', col: 'A', row: 4, name: 'Spiritual & metaphysical frameworks',
    ask: 'Is it guidance from a spiritual or metaphysical framework?',
    options: ['Ancestral connection & veneration', 'Ma\'at & Kemetic w.i.s.dom', 'Moon & seasonal cycles', 'Astrology',
              'Numerology', 'Human Design', 'Tarot or oracle cards', 'Divination (Ifá, I Ching, or other)', 'Dream work'] },
  { id: 'A5', col: 'A', row: 5, name: 'Sound, voice & creativity',
    ask: 'Is it something to express or create?',
    options: ['Singing', 'Toning or chanting', 'Drumming', 'Listening to music', 'Sound bath',
              'Drawing or painting', 'Crochet, weaving, or other crafts', 'Writing poetry or stories'] },
  { id: 'A6', col: 'A', row: 6, name: 'Rest, reflection & connection',
    ask: 'Is it rest, reflection, or connection?',
    options: ['A full night of sleep', 'A nap', 'Journaling', 'Contemplation', 'Time alone',
              'A break from screens', 'A day of rest', 'Time with someone I love'] },

  // ---------- COLUMN B: outer currents ----------
  { id: 'B1', col: 'B', row: 1, name: 'Posture & alignment',
    ask: 'Is it about how I hold my body?',
    options: ['Primal posture', 'Sitting on the floor', 'Squatting', 'Alexander Technique', 'Feldenkrais'] },
  { id: 'B2', col: 'B', row: 2, name: 'Mobility, stretching & touch',
    ask: 'Is it about mobility, stretching, or touch?',
    options: ['Resistance', 'Integral movement', 'Yoga', 'Qi gong', 'Tai chi', 'Pilates',
              'Self-massage', 'Massage or bodywork', 'Joint circles'] },
  { id: 'B3', col: 'B', row: 3, name: 'Strength & fitness',
    ask: 'Is it about strength or stamina?',
    options: ['Bodyweight training', 'Weights or kettlebells', 'Calisthenics', 'Running', 'Hiking',
              'Cycling', 'Swimming', 'Rebounding'] },
  { id: 'B4', col: 'B', row: 4, name: 'Play, dance & martial arts',
    ask: 'Is it play, dance, or a martial art?',
    options: ['Capoeira Angola', 'Dance', 'Martial arts', 'Sports', 'Climbing trees', 'Playing with children'] },
  { id: 'B5', col: 'B', row: 5, name: 'Nourishment',
    ask: 'Is it about what I take in?',
    options: ['Ancestral nutrition', 'Dry fasting', 'Other fasting', 'Bone broth', 'Raw milk',
              'Fermented foods', 'Herbs & teas', 'Quality water', 'Sea salt & minerals'] },
  { id: 'B6', col: 'B', row: 6, name: 'Nature & the elements',
    ask: 'Is it about being with nature?',
    options: ['Walking outside', 'Grounding, barefoot on the Earth', 'Sunlight', 'Cold water',
              'Sleeping on the ground', 'Swimming in natural waters', 'Standing in the rain', 'Gardening', 'Sitting with a tree'] }
];

const COLUMNS = {
  A: { name: 'Column A · Inner currents', note: 'breath, stillness, energy, spirit, expression, rest' },
  B: { name: 'Column B · Outer currents', note: 'posture, mobility, strength, play, nourishment, nature' }
};

// "I don't know yet": simple, expansive starting points.
// Each one belongs to a category, so checking it adds it to the menu.
const EXPLORE = [
  ['B6', 'Take a walk'], ['A2', 'Meditate for five minutes'], ['A1', 'Take three Well Breaths'],
  ['B6', 'Sit in the sun'], ['A6', 'Take a nap'], ['B5', 'Drink a glass of quality water'],
  ['B2', 'Stretch the way you do when you yawn'], ['B4', 'Dance to one song'], ['A5', 'Hum or sing'],
  ['A6', 'Write one page in a journal'], ['B6', 'Lie on the ground'], ['A6', 'Call someone you love'],
  ['B6', 'Put your bare feet on the Earth'], ['A5', 'Make something with your hands'], ['B3', 'Climb some stairs slowly']
];
// The three foundational tools, added with one button on the explore step
const FOUNDATIONAL = [['B1', 'Primal posture'], ['B2', 'Resistance'], ['B2', 'Integral movement']];


(function () {
  const STORE = 'moveFoundations';
  const root = document.querySelector('.fd-frame');
  if (!root) return;

  const steps = [...root.querySelectorAll('.fd-step')];
  const progress = document.querySelector('.fd-progress');

  // The dots along the top: which steps count as which stage
  const STAGES = [
    { label: 'Welcome',      steps: ['welcome'] },
    { label: 'Womb',         steps: ['womb'] },
    { label: 'Anchor',       steps: ['anchor'] },
    { label: 'Ask',          steps: ['muscle'] },
    { label: 'Cuisine',      steps: ['cuisine', 'explore'] },
    { label: 'Menu',         steps: ['menu'] },
    { label: 'Foundations',  steps: ['posture', 'resistance', 'integral'] },
    { label: 'Closing',      steps: ['closing'] }
  ];

  /* ---------- Remembering answers (this browser only) ---------- */
  const fresh = () => ({ answers: {}, picks: {}, custom: {}, step: 'welcome', trail: [], furthest: 0, lastIn: {} });
  let state = fresh();
  try {
    const saved = JSON.parse(localStorage.getItem(STORE));
    if (saved && saved.answers) state = Object.assign(state, saved);
  } catch (e) { /* private mode or blocked storage: start fresh */ }
  const stageOf = name => STAGES.findIndex(s => s.steps.includes(name));
  function save() { try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (e) {} }

  const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const slug = t => t.toLowerCase().replace(/[^a-z0-9]+/g, '-');

  /* ---------- Build the cuisine checklist ---------- */
  const cuisineBox = document.getElementById('cuisineList');
  if (cuisineBox) {
    cuisineBox.innerHTML = ['A', 'B'].map(col => `
      <div class="mf-col">
        <h3 class="mf-col-title">${esc(COLUMNS[col].name)}</h3>
        ${CATEGORIES.filter(c => c.col === col).map(c => `
          <fieldset class="mf-cat">
            <legend><span class="mf-code">${c.id}</span> ${esc(c.name)}</legend>
            <div class="mf-options">
              ${c.options.map(o => `
                <label class="mf-check"><input type="checkbox" data-cat="${c.id}" value="${esc(o)}"> <span>${esc(o)}</span></label>`).join('')}
            </div>
            <label class="mf-own-label" for="own-${c.id}">Your own, separated by commas</label>
            <input type="text" class="mf-own" id="own-${c.id}" data-own="${c.id}" placeholder="Add your own…">
          </fieldset>`).join('')}
      </div>`).join('');
  }

  /* ---------- Build the explore checklist ---------- */
  const exploreBox = document.getElementById('exploreList');
  if (exploreBox) {
    exploreBox.innerHTML = EXPLORE.map(([cat, o]) =>
      `<label class="mf-check mf-check--big"><input type="checkbox" data-cat="${cat}" value="${esc(o)}"> <span>${esc(o)}</span></label>`
    ).join('');
  }

  /* ---------- Keep every checkbox for the same practice in step ---------- */
  function picked(cat) { return state.picks[cat] || []; }
  function syncChecks() {
    root.querySelectorAll('input[type="checkbox"][data-cat]').forEach(cb => {
      cb.checked = picked(cb.dataset.cat).includes(cb.value);
    });
    root.querySelectorAll('input[data-own]').forEach(inp => {
      inp.value = state.custom[inp.dataset.own] || '';
    });
  }
  function setPick(cat, value, on) {
    const list = picked(cat).filter(v => v !== value);
    if (on) list.push(value);
    state.picks[cat] = list;
  }
  root.addEventListener('change', e => {
    const cb = e.target.closest('input[type="checkbox"][data-cat]');
    if (!cb) return;
    setPick(cb.dataset.cat, cb.value, cb.checked);
    save(); syncChecks(); renderMenu(); updateButtons();
  });
  root.addEventListener('input', e => {
    const inp = e.target.closest('input[data-own]');
    if (!inp) return;
    state.custom[inp.dataset.own] = inp.value;
    save(); renderMenu(); updateButtons();
  });

  /* ---------- The menu ---------- */
  function itemsFor(cat) {
    const own = (state.custom[cat] || '').split(',').map(s => s.trim()).filter(Boolean);
    const all = [...picked(cat), ...own];
    return all.filter((v, i) => all.indexOf(v) === i);
  }
  function menuCount() { return CATEGORIES.reduce((n, c) => n + itemsFor(c.id).length, 0); }

  const menuBox = document.getElementById('menuGrid');
  function renderMenu() {
    if (!menuBox) return;
    const rows = [1, 2, 3, 4, 5, 6];
    const cell = cat => {
      const c = CATEGORIES.find(x => x.id === cat);
      const items = itemsFor(cat);
      return `
        <div class="mf-cell${items.length ? '' : ' is-empty'}">
          <p class="mf-cell-head"><span class="mf-code">${c.id}</span> ${esc(c.name)}</p>
          ${items.length
            ? `<ul class="mf-cell-list">${items.map(i => `<li>${esc(i)}</li>`).join('')}</ul>`
            : `<p class="mf-cell-none">Nothing here yet</p>`}
        </div>`;
    };
    menuBox.innerHTML = `
      <div class="mf-grid-head"></div>
      <div class="mf-grid-head"><strong>Column A</strong><span>Inner currents</span></div>
      <div class="mf-grid-head"><strong>Column B</strong><span>Outer currents</span></div>
      ${rows.map(r => `<div class="mf-row-num">${r}</div>${cell('A' + r)}${cell('B' + r)}`).join('')}`;
    const count = document.getElementById('menuCount');
    if (count) count.textContent = menuCount();
  }

  function menuAsText() {
    const a = state.answers;
    let out = 'MY WELLNESS CUISINE · Move W.i.s.e Foundations\n';
    if (a.felt) out += '\nMy felt sense of wellness: ' + a.felt.trim();
    if (a.cue) out += '\nMy anchor: ' + a.cue.trim();
    ['A', 'B'].forEach(col => {
      out += '\n\n' + COLUMNS[col].name.toUpperCase();
      CATEGORIES.filter(c => c.col === col).forEach(c => {
        const items = itemsFor(c.id);
        out += `\n${c.id} ${c.name}: ${items.length ? items.join(', ') : '(nothing yet)'}`;
      });
    });
    return out + '\n';
  }

  /* ---------- Fill in saved answers ---------- */
  root.querySelectorAll('textarea[data-save]').forEach(ta => {
    const key = ta.dataset.save;
    if (state.answers[key]) ta.value = state.answers[key];
    ta.addEventListener('input', () => { state.answers[key] = ta.value; save(); updateButtons(); });
  });
  function renderShown() {
    root.querySelectorAll('[data-show]').forEach(el => {
      const value = (state.answers[el.dataset.show] || '').trim();
      el.textContent = value ? (el.dataset.showPrefix || '') + value : '';
    });
  }

  /* ---------- Continue buttons wait for an answer ---------- */
  function updateButtons() {
    root.querySelectorAll('[data-requires]').forEach(btn => {
      const ta = document.getElementById(btn.dataset.requires);
      btn.disabled = !(ta && ta.value.trim());
    });
    root.querySelectorAll('[data-requires-menu]').forEach(btn => { btn.disabled = menuCount() === 0; });
  }

  /* ---------- Progress dots ---------- */
  if (progress) {
    progress.innerHTML = STAGES.map((s, i) =>
      `<li><button type="button" class="fd-dot-btn" data-stage="${i}">` +
      `<span class="fd-dot"></span><span class="fd-dot-label">${s.label}</span></button></li>`
    ).join('');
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
      const reachable = i <= state.furthest;
      btn.disabled = !reachable;
      btn.title = reachable ? 'Go to ' + STAGES[i].label : STAGES[i].label + ' (not reached yet)';
      li.classList.toggle('is-reached', reachable);
      li.classList.toggle('is-done', i < current || (reachable && i !== current));
      li.classList.toggle('is-current', i === current);
      if (i === current) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
    });
  }

  /* ---------- Moving between steps ---------- */
  function show(name, { remember = true, scroll = true } = {}) {
    const next = steps.find(s => s.dataset.step === name);
    if (!next) return;
    if (remember && state.step && state.step !== name) state.trail.push(state.step);
    state.step = name;
    const stage = stageOf(name);
    if (stage > state.furthest) state.furthest = stage;
    state.lastIn[stage] = name;
    save();

    steps.forEach(s => { s.hidden = s !== next; });
    renderShown(); renderMenu(); updateButtons(); renderProgress(name);
    root.querySelectorAll('video, audio').forEach(m => { if (!next.contains(m)) m.pause(); });

    if (scroll) document.getElementById('journey').scrollIntoView({ behavior: 'smooth', block: 'start' });
    const heading = next.querySelector('h2');
    if (heading) { heading.setAttribute('tabindex', '-1'); heading.focus({ preventScroll: true }); }
  }

  root.addEventListener('click', e => {
    const go = e.target.closest('[data-go]');
    if (go && !go.disabled) { show(go.dataset.go); return; }

    if (e.target.closest('[data-back]')) {
      let prev = state.trail.pop();
      while (prev && prev === state.step) prev = state.trail.pop();
      show(prev || 'welcome', { remember: false });
      return;
    }

    // Yes / still-learning buttons that reveal a response in place
    const reveal = e.target.closest('[data-reveal]');
    if (reveal) {
      const group = reveal.dataset.group;
      root.querySelectorAll(`.fd-reveal[data-group="${group}"]`).forEach(r => { r.hidden = r.id !== reveal.dataset.reveal; });
      root.querySelectorAll(`[data-reveal][data-group="${group}"]`).forEach(b => b.classList.toggle('is-picked', b === reveal));
      state.answers['choice-' + group] = reveal.dataset.reveal;
      save();
      return;
    }

    // Add the three foundational tools to the menu
    if (e.target.closest('[data-add-foundations]')) {
      FOUNDATIONAL.forEach(([cat, v]) => setPick(cat, v, true));
      save(); syncChecks(); renderMenu(); updateButtons();
      const note = root.querySelector('.mf-added');
      if (note) note.hidden = false;
      return;
    }

    if (e.target.closest('[data-print]')) { window.print(); return; }

    const copyBtn = e.target.closest('[data-copy-menu]');
    if (copyBtn) {
      const text = menuAsText();
      const done = () => { copyBtn.textContent = 'Copied ✓'; setTimeout(() => { copyBtn.textContent = 'Copy my menu'; }, 2000); };
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, () => window.prompt('Copy your menu:', text));
      else window.prompt('Copy your menu:', text);
      return;
    }

    if (e.target.closest('[data-restart]')) {
      if (!window.confirm('Start over? This clears your answers and your menu in this browser.')) return;
      state = fresh(); save();
      root.querySelectorAll('textarea[data-save]').forEach(ta => { ta.value = ''; });
      root.querySelectorAll('.fd-reveal').forEach(r => { r.hidden = true; });
      root.querySelectorAll('[data-reveal]').forEach(b => b.classList.remove('is-picked'));
      syncChecks();
      show('welcome', { remember: false });
    }
  });

  /* ---------- Restore yes / still-learning choices ---------- */
  Object.keys(state.answers).filter(k => k.startsWith('choice-')).forEach(k => {
    const btn = root.querySelector(`[data-reveal="${state.answers[k]}"]`);
    if (btn) btn.click();
  });

  /* ---------- Start where they left off ---------- */
  syncChecks();
  show(state.step || 'welcome', { remember: false, scroll: false });
})();
