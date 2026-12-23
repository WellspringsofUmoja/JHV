/* =========================================================
   community-credit.js: the Community Credit example tool
   Journey Home Vitals
   ---------------------------------------------------------
   Everything lives in one object, S, saved in this browser.
   Each tab reads from S, so what's filled out in one tab
   shows up in the next:
     Your event  → the registration page's words and choices
     Budget      → the price per person, and the tasks (any
                   line marked "open to attendees")
     Registration→ a pretend guest, their tasks, and a
                   proposal for the council to approve
     How we decide → approves (or not) the registration
     Credit board  → every task, and confirming work
     Their share   → the guest's own page
   ========================================================= */
(function () {
  const KEY = 'jhv-community-credit-v1';
  const app = document.querySelector('.cc-app');
  if (!app) return;

  /* ---------- The example's starting point ---------- */
  let uid = 1000;
  const I = (n, q, u, open, d) => ({ id: ++uid, n, q, u, open: !!open, d: d || '' });

  function example() {
    uid = 1000;
    const cats = [
      { n: 'Food', open: true, items: [
        I('Groceries for shared meals', 1, 900),
        I('Kitchen crew', 3, 60, 1, 'Prep, cook, and serve two shared meals. Aprons and good company provided.'),
        I('Dish station', 2, 30, 1, 'Keep dishes flowing after meals, with music and a rotating team.')] },
      { n: 'Cleaning', items: [
        I('Cleaning supplies', 1, 80),
        I('Restroom reset', 2, 30, 1, 'Morning and evening tidy of the compost toilets and handwashing stations.'),
        I('Teardown on the last day', 4, 35, 1, 'Stack chairs, sweep, haul compost, and return the land to quiet.')] },
      { n: 'Workshops', items: [
        I('Teacher honorariums', 3, 150),
        I('Teach a session', 2, 60, 1, 'Offer a 60 to 90 minute workshop in your area of skill.'),
        I('Workshop host', 2, 40, 1, 'Welcome a session, keep time, and help with supplies.')] },
      { n: 'Coordination', items: [
        I('Insurance and permits', 1, 200),
        I('Welcome table', 2, 40, 1, 'Greet arrivals, hand out maps, and answer questions.'),
        I('Parking and shuttle', 2, 35, 1, 'Guide cars, and carry gear for people with mobility needs.')] },
      { n: 'Promotion', items: [
        I('Graphics and printing', 1, 60),
        I('Share before the event', 4, 15, 1, 'Post and invite your people. Graphics provided.'),
        I('Photos and follow-up', 1, 60, 1, 'Capture moments, and help send thank-yous afterward.')] },
      { n: 'Youth facilitation', items: [
        I('Activity supplies', 1, 70),
        I("Children's garden hour", 2, 45, 1, 'Lead a short, gentle activity for the younger guests.'),
        I('Teen fire watch', 2, 40, 1, 'Keep the teen circle safe and connected in the evenings.')] },
      { n: 'Space and fire', items: [
        I('Firewood', 1, 90),
        I('Tent and shelter rental', 1, 250),
        I('Fire tending, first night', 2, 30, 1, 'Keep the circle fire safe and warm.')] }
    ];
    const find = n => { for (const c of cats) for (const x of c.items) if (x.n === n) return x.id; };
    const kitchen = find('Kitchen crew'), fire = find('Fire tending, first night'), welcome = find('Welcome table');
    return {
      v: 1, nid: 1,
      ev: {
        name: 'Autumn Gathering at Homeoasis',
        vision: 'Three days of shared meals, fire circles, and learning together on two acres of off-grid land in north-central Florida. We would love for you to join us.',
        gain: 'Nourishing food cooked together, hands-on workshops led by neighbors and teachers, evenings around the fire, and a place to rest.',
        where: 'Homeoasis, north-central Florida',
        when: 'October 23 to 25',
        days: 3,
        who: 'Families, neighbors, and anyone ready to learn and give together. Every age is welcome.',
        money: 'The cost covers food, land care, supplies, and fair pay for the people who hold this event. Paying in money is one way to be part of it. Time, skill, and effort are just as valuable, and this gathering is only sustainable when all of them are welcome.',
        sleep: ['Tent (bring your own)', 'Bunk room', 'Camper or van'],
        pay: ['Crypto', 'Venmo', 'In person'],
        paynote: '',
        limit: 3,
        ref: 10,
        extra: ''
      },
      budget: {
        att: 30, rate: 25, cats,
        you: [{ n: 'Visioning and planning', h: 20 }, { n: 'Leading on site', h: 36 }, { n: 'Follow-up and care', h: 6 }]
      },
      gov: {
        method: null, decider: 'Ife', members: ['Ife', 'Lev', 'Maya', 'Dee'], me: 'Ife', log: [],
        props: [{ id: 1, t: 'Choose a date for the next planning call', d: 'Proposed: the Sunday after the full moon, in the evening.', type: 'gen', votes: {}, cm: [], res: null }]
      },
      regs: [
        { id: 'r1', example: true, approved: 'yes', name: 'Maya Brooks', email: '', people: 1, days: 3, overnight: true, sleep: 'Tent (bring your own)', diet: ['Ancestral Alignment'], giving: true, tasks: [kitchen], pay: 'Venmo' },
        { id: 'r2', example: true, approved: 'yes', name: 'Jonah Reyes', email: '', people: 2, days: 2, overnight: false, sleep: '', diet: ['Omnivore'], giving: false, tasks: [], pay: 'In person' },
        { id: 'r3', example: true, approved: 'yes', name: 'Dee Allen', email: '', people: 1, days: 3, overnight: true, sleep: 'Bunk room', diet: ['Vegetarian'], giving: true, tasks: [fire, welcome], pay: 'Crypto' }
      ],
      st: { ['r1:' + kitchen]: 'confirmed', ['r3:' + fire]: 'pending' },
      gifts: [],
      guest: null,
      draft: {}
    };
  }

  let S;
  function load() {
    try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { S = null; }
    if (!S || S.v !== 1) S = example();
    let m = 1000;
    S.budget.cats.forEach(c => c.items.forEach(x => { if (x.id > m) m = x.id; }));
    uid = m;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

  /* ---------- Little helpers ---------- */
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const usd = n => '$' + Math.round(n || 0).toLocaleString();
  const lines = s => esc(s).replace(/\n/g, '<br>');
  const opts = (a, b, cur, fn) => { let h = ''; for (let i = a; i <= b; i++) h += `<option value="${i}"${i == cur ? ' selected' : ''}>${fn ? fn(i) : i}</option>`; return h; };
  const plural = (n, one, many) => n + ' ' + (n == 1 ? one : many);
  const nextBtn = (tab, label) => `<div class="cc-next"><button type="button" class="btn-primary" data-tab="${tab}">${label} →</button></div>`;

  /* ---------- The numbers everything else builds on ---------- */
  function totals() {
    let items = 0, open = 0, you = 0;
    S.budget.cats.forEach(c => c.items.forEach(x => { const t = (+x.q || 0) * (+x.u || 0); items += t; if (x.open) open += t; }));
    S.budget.you.forEach(y => { you += (+y.h || 0) * (+S.budget.rate || 0); });
    const total = items + you, att = Math.max(1, +S.budget.att || 1), days = Math.max(1, +S.ev.days || 1);
    return { items, open, you, total, att, days, pp: total / att, ppd: total / att / days };
  }
  function tasks() {
    const out = [];
    S.budget.cats.forEach(c => c.items.forEach(x => { if (x.open && x.n.trim()) out.push({ id: x.id, cat: c.n, n: x.n, d: x.d, credit: +x.u || 0, spots: Math.max(1, +x.q || 1) }); }));
    return out;
  }
  const taskById = id => tasks().find(t => t.id === id);
  const takers = id => S.regs.filter(r => r.giving && r.tasks.includes(id));
  const status = (r, id) => S.st[r.id + ':' + id] || 'pledged';
  const STL = { pledged: 'pledged', pending: 'awaiting confirmation', confirmed: 'confirmed' };
  const price = r => (+r.people || 1) * (+r.days || 1) * totals().ppd;
  const regById = id => S.regs.find(r => r.id === id);
  const key = n => String(n || '').trim().toLowerCase();

  function share(r) {
    const P = price(r);
    let c = 0, pe = 0, pl = 0;
    if (r.giving) r.tasks.forEach(id => { const t = taskById(id); if (!t) return; const s = status(r, id); if (s === 'confirmed') c += t.credit; else if (s === 'pending') pe += t.credit; else pl += t.credit; });
    const refs = S.regs.filter(o => o !== r && key(o.ref) && key(o.ref) === key(r.name)).length * (+S.ev.ref || 0);
    let given = 0, kept = 0, rec = 0;
    S.gifts.forEach(g => { if (g.from === r.id) { if (g.kind === 'future') kept += g.amt; else given += g.amt; } if (g.to === r.id) rec += g.amt; });
    const avail = c + pe + pl + refs + rec - given - kept;
    const due = Math.max(0, P - avail);
    const extra = Math.max(0, avail - P);
    const giftable = Math.max(0, Math.min(extra, c + refs + rec - given - kept - Math.max(0, P - pe - pl)));
    const cover = Math.min(P, Math.max(0, avail));
    const conf = Math.min(cover, Math.max(0, c + refs + rec - given - kept));
    return { P, c, pe, pl, refs, given, kept, rec, avail, due, extra, giftable, cover, conf, pend: cover - conf };
  }
  function eventPicture() {
    const T = totals();
    let conf = 0, pend = 0, money = 0, shares = 0;
    S.regs.forEach(r => { if (r.approved === 'no') return; const s = share(r); conf += s.conf; pend += s.pend; money += s.due; shares += s.P; });
    return { total: T.total, conf, pend, money, left: Math.max(0, T.total - conf - pend - money), people: S.regs.filter(r => r.approved !== 'no').reduce((a, r) => a + (+r.people || 1), 0) };
  }
  function meter(pic) {
    const w = v => pic.total ? Math.min(100, v / pic.total * 100) : 0;
    return `<div class="cc-bar" role="img" aria-label="How the event cost is covered so far">
        <i class="cc-seg-conf" style="width:${w(pic.conf)}%"></i><i class="cc-seg-pend" style="width:${w(pic.pend)}%"></i><i class="cc-seg-money" style="width:${w(pic.money)}%"></i></div>
      <div class="cc-legend">
        <span><i class="cc-dot cc-seg-conf"></i><b>${usd(pic.conf)}</b> confirmed work</span>
        <span><i class="cc-dot cc-seg-pend"></i><b>${usd(pic.pend)}</b> work pledged</span>
        <span><i class="cc-dot cc-seg-money"></i><b>${usd(pic.money)}</b> money expected</span>
        <span><i class="cc-dot"></i><b>${usd(pic.left)}</b> still to cover together</span>
      </div>`;
  }

  /* =====================================================
     1. YOUR EVENT (organizer)
     ===================================================== */
  const EVQ = [
    ['name', 's', 'What is your event called?', 'The first thing people will see.'],
    ['vision', 'l', 'What is your vision for this event?', "Write it the way you'd say it to a friend. It becomes the welcome on your registration page."],
    ['gain', 'l', 'What do you want people to take home?', 'This appears under "What you\'ll take home."'],
    ['where', 's', 'Where is it?', 'Place name and town.'],
    ['when', 's', 'When is it?', 'For example: October 23 to 25.'],
    ['days', 'n', 'How many days is it?', 'The budget uses this to work out the cost per day.'],
    ['who', 'l', 'Who is it for?', 'Who is welcome, and is there anyone it might not be a fit for?'],
    ['money', 'l', 'How do you want to talk about the money?', 'What the cost covers, and how you see value beyond money.'],
    ['sleep', 'c', 'Where can people sleep?', 'These become the sleeping choices on the form.', ['Tent (bring your own)', 'Bunk room', 'Camper or van', 'Quiet corner indoors']],
    ['pay', 'c', 'How can people pay what their work doesn\'t cover?', 'Choose everything you accept.', ['Credit card', 'Crypto', 'Venmo', 'Barter', 'In person']],
    ['paynote', 'l', 'Any payment details to share?', 'Handles, addresses, or instructions. Leave blank if none.'],
    ['limit', 'n', 'How many tasks can one person take on?', 'People can ask you to do more.'],
    ['ref', 'n', 'How much credit for inviting a friend ($)?', 'Given when someone a person invited registers.'],
    ['extra', 'l', 'Anything else people should know?', 'In your words.']
  ];
  function renderEvent() {
    const f = ([id, t, q, h, o]) => {
      const v = S.ev[id], a = `data-ev="${id}" id="ev-${id}"`;
      let c;
      if (t === 's') c = `<input ${a} value="${esc(v)}">`;
      else if (t === 'l') c = `<textarea ${a} rows="3">${esc(v)}</textarea>`;
      else if (t === 'n') c = `<input ${a} type="number" min="${id === 'ref' ? 0 : 1}" value="${esc(v)}" class="cc-num">`;
      else {
        // The starting choices, plus any the organizer added themselves
        const all = o.concat(v.filter(x => !o.includes(x)));
        c = all.map(x => `<label class="cc-check"><input type="checkbox" data-evc="${id}" value="${esc(x)}"${v.includes(x) ? ' checked' : ''}><span>${esc(x)}</span></label>`).join('') +
          `<div class="cc-row cc-addown"><input id="add-${id}" data-newopt="${id}" placeholder="Add your own…" aria-label="Add your own choice">` +
          `<button type="button" class="cc-ghost" data-addopt="${id}">+ Add</button></div>`;
      }
      return `<div class="cc-q"><label class="cc-qlabel"${t === 'c' ? '' : ` for="ev-${id}"`}>${esc(q)}</label><p class="cc-hint">${esc(h)}</p>${c}</div>`;
    };
    $('cc-event').innerHTML = `
      <div class="cc-card cc-intro"><span class="cc-role cc-role--org">Organizer view</span>
        <h2>Describe your gathering</h2>
        <p>Answer in your own words. Whatever you write here appears on the guest's registration page exactly as you write it. We've filled in an example to begin with: change anything.</p></div>
      <div class="cc-card">${EVQ.map(f).join('')}</div>
      ${nextBtn('budget', 'Next: lay out the budget')}`;
  }

  // "Add your own" for the checkbox questions (sleeping, paying)
  function addOption(id) {
    const box = $('add-' + id), v = box ? box.value.trim() : '';
    if (!v) { if (box) box.focus(); return; }
    if (!S.ev[id].includes(v)) S.ev[id].push(v);   // added choices start checked
    save(); renderEvent();
    const again = $('add-' + id); if (again) again.focus();
  }
  app.addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target.dataset && e.target.dataset.newopt) { e.preventDefault(); addOption(e.target.dataset.newopt); }
  });

  /* =====================================================
     2. BUDGET (organizer)
     ===================================================== */
  function renderBudget() {
    const B = S.budget;
    const cats = B.cats.map((c, i) => `
      <details class="cc-cat"${c.open ? ' open' : ''} data-cat="${i}">
        <summary><span data-catname="${i}">${esc(c.n)}</span><b data-catsum="${i}"></b></summary>
        <div class="cc-cat-body">
          <label class="cc-small" for="cn${i}">Category name</label>
          <input id="cn${i}" data-cn="${i}" value="${esc(c.n)}">
          <div class="cc-it cc-it-head" aria-hidden="true"><span>Item</span><span>How many</span><span>Price each</span><span>Total</span><span></span></div>
          ${c.items.map((x, j) => `
            <div class="cc-it-wrap${x.open ? ' is-open' : ''}">
              <div class="cc-it">
                <input aria-label="Item" data-i="${i}-${j}" data-f="n" value="${esc(x.n)}" placeholder="What is it?">
                <input aria-label="How many" type="number" min="0" data-i="${i}-${j}" data-f="q" value="${x.q}">
                <input aria-label="Price each in dollars" type="number" min="0" step="any" data-i="${i}-${j}" data-f="u" value="${x.u}">
                <b data-tot="${x.id}"></b>
                <button type="button" class="cc-x" data-delitem="${i}-${j}" aria-label="Remove ${esc(x.n || 'item')}">×</button>
              </div>
              <label class="cc-open"><input type="checkbox" data-i="${i}-${j}" data-f="open"${x.open ? ' checked' : ''}> Open to attendees as a task</label>
              ${x.open ? `<div class="cc-open-more">
                  <p class="cc-hint">${plural(+x.q || 1, 'person', 'people')} can take this on, each earning <b data-cred="${x.id}">${usd(x.u)}</b> in credit.</p>
                  <input aria-label="What this task involves" data-i="${i}-${j}" data-f="d" value="${esc(x.d)}" placeholder="What does this task involve?"></div>` : ''}
            </div>`).join('')}
          <div class="cc-row"><button type="button" class="cc-ghost" data-additem="${i}">+ Add item</button><button type="button" class="cc-ghost cc-danger" data-delcat="${i}">Delete category</button></div>
        </div>
      </details>`).join('');

    $('cc-budget').innerHTML = `
      <div class="cc-sticky" aria-live="polite">
        <div><small>Total cost</small><b data-sum="total"></b></div>
        <div><small>Per person</small><b data-sum="pp"></b></div>
        <div><small>Per person, per day</small><b data-sum="ppd"></b></div>
        <div><small>Open to attendees</small><b data-sum="open"></b></div>
      </div>
      <div class="cc-card cc-intro"><span class="cc-role cc-role--org">Organizer view</span>
        <h2>Build your event budget</h2>
        <p>Open each category and enter what things will really cost. The totals update as you type, and the cost per person is worked out for you.</p>
        <div class="cc-grid2">
          <div><label class="cc-small" for="b-att">Expected attendees</label><input id="b-att" type="number" min="1" data-b="att" value="${B.att}" class="cc-num"></div>
          <div><label class="cc-small">Days of the event</label><p class="cc-fixed"><b>${totals().days}</b> <button type="button" class="cc-link" data-tab="event">change in Your event</button></p></div>
        </div>
      </div>
      <div class="cc-card cc-how">
        <h3>Who does each item?</h3>
        <p><b>Open to attendees:</b> guests can take this on as a task, in exchange for credit toward their own cost. It shows up on the registration page. "How many" becomes the number of people who can sign up, and "price each" becomes the credit each person earns.</p>
        <p><b>Not open:</b> simply a record of what needs to be bought or done. The leadership circle holds it, and guests won't see it as a task.</p>
      </div>
      ${cats}
      <div class="cc-row"><button type="button" class="cc-ghost" data-addcat>+ Add a category</button></div>
      <div class="cc-card cc-you">
        <h2>Don't forget you!</h2>
        <p>Your vision, planning, and presence are what hold this gathering together. Name what your time is worth, so this work sustains you too.</p>
        <label class="cc-small" for="b-rate">Your hourly value ($)</label><input id="b-rate" type="number" min="0" data-b="rate" value="${B.rate}" class="cc-num">
        <div class="cc-yit cc-it-head" aria-hidden="true"><span>What you'll do</span><span>Hours</span><span>Total</span><span></span></div>
        ${B.you.map((y, j) => `<div class="cc-yit">
            <input aria-label="What you'll do" data-y="${j}" data-f="n" value="${esc(y.n)}" placeholder="What will you do?">
            <input aria-label="Hours" type="number" min="0" data-y="${j}" data-f="h" value="${y.h}">
            <b data-ytot="${j}"></b><button type="button" class="cc-x" data-dely="${j}" aria-label="Remove">×</button></div>`).join('')}
        <div class="cc-row cc-spread"><button type="button" class="cc-ghost" data-addy>+ Add your time</button><span>Your pay: <b class="cc-big" data-sum="you"></b></span></div>
      </div>
      ${nextBtn('register', 'Next: see it as a guest')}`;
    budgetNumbers();
  }
  function budgetNumbers() {
    const T = totals();
    const set = (k, v) => document.querySelectorAll(`[data-sum="${k}"]`).forEach(e => { e.textContent = v; });
    set('total', usd(T.total)); set('pp', usd(T.pp)); set('ppd', usd(T.ppd)); set('open', usd(T.open)); set('you', usd(T.you));
    S.budget.cats.forEach((c, i) => {
      let s = 0;
      c.items.forEach(x => { const t = (+x.q || 0) * (+x.u || 0); s += t;
        const e = document.querySelector(`[data-tot="${x.id}"]`); if (e) e.textContent = usd(t);
        const cr = document.querySelector(`[data-cred="${x.id}"]`); if (cr) cr.textContent = usd(x.u); });
      const e = document.querySelector(`[data-catsum="${i}"]`); if (e) e.textContent = usd(s);
    });
    S.budget.you.forEach((y, j) => { const e = document.querySelector(`[data-ytot="${j}"]`); if (e) e.textContent = usd((+y.h || 0) * (+S.budget.rate || 0)); });
  }

  /* =====================================================
     3. REGISTRATION (guest)
     ===================================================== */
  const DIETS = ['Ancestral Alignment', 'Omnivore', 'Vegetarian', 'Vegan', 'Keto', 'Gluten free', 'Dairy free'];
  function renderRegister(thanks) {
    const E = S.ev, D = S.draft, T = totals(), TK = tasks();
    if (thanks) {
      const r = regById(S.guest), s = share(r);
      $('cc-register').innerHTML = `
        <div class="cc-card cc-intro"><span class="cc-role cc-role--guest">Guest view</span>
          <h2>Thank you, ${esc(r.name.split(' ')[0])}!</h2>
          <p>Your registration is in. The leadership circle will review it, and once you're approved, your own page opens with your tasks, the event's cost, and your progress.</p>
          ${summaryBox(s)}
          <p class="cc-hint">In the example, you can now step into the council's role and approve this registration yourself.</p>
          <div class="cc-row">
            <button type="button" class="btn-primary" data-tab="council">Next: the council decides →</button>
            <button type="button" class="cc-ghost" data-tab="share">See their share</button>
            <button type="button" class="cc-ghost" data-newguest>Register another pretend guest</button>
          </div>
        </div>`;
      return;
    }
    const sleepOpts = E.sleep.filter(x => x !== 'No overnight stays');
    const cats = {};
    TK.forEach(t => { (cats[t.cat] = cats[t.cat] || []).push(t); });
    const picked = D.tasks || [];
    const taskHtml = Object.keys(cats).map((c, ci) => `
      <details class="cc-cat"${ci ? '' : ' open'}><summary><span>${esc(c)}</span></summary><div class="cc-cat-body">
        ${cats[c].map(t => { const full = takers(t.id).length >= t.spots, on = picked.includes(t.id);
          return `<div class="cc-task">
            <label class="cc-task-top"><input type="checkbox" data-task="${t.id}"${on ? ' checked' : ''}${full && !on ? ' disabled' : ''}>
              <span class="cc-task-name">${esc(t.n)}</span><span class="cc-credit">${usd(t.credit)}</span></label>
            ${t.d ? `<p class="cc-hint">${esc(t.d)}</p>` : ''}
            <p class="cc-spots">${full ? 'All spots filled' : (t.spots - takers(t.id).length) + ' of ' + plural(t.spots, 'spot', 'spots') + ' open'}</p>
          </div>`; }).join('')}
      </div></details>`).join('');
    const others = S.regs.map(r => r.name);

    $('cc-register').innerHTML = `
      <div class="cc-pricebar" aria-live="polite">
        <span><small>Cost if paying with money only</small> <b data-rp="all"></b></span>
        <span data-rp-show hidden><small>Your work credit</small> <b data-rp="cred"></b></span>
        <span data-rp-show hidden><small>Remaining</small> <b data-rp="left"></b></span>
      </div>
      <div class="cc-guest-band"><span class="cc-role cc-role--guest">Guest view</span>
        <h2>${esc(E.name) || 'Your event name'}</h2>
        <p>${[esc(E.where), esc(E.when)].filter(Boolean).join(' · ')}</p></div>
      ${E.vision ? `<div class="cc-card"><h3>Welcome</h3><p>${lines(E.vision)}</p></div>` : ''}
      ${E.gain ? `<div class="cc-card"><h3>What you'll take home</h3><p>${lines(E.gain)}</p></div>` : ''}
      ${E.who ? `<div class="cc-card"><h3>Who this is for</h3><p>${lines(E.who)}</p></div>` : ''}
      ${E.money ? `<div class="cc-card"><h3>About the money</h3><p>${lines(E.money)}</p><p class="cc-hint">The full cost for one person is <b>${usd(T.ppd)}</b> a day, from the event's open budget.</p></div>` : ''}
      ${E.extra ? `<div class="cc-card"><h3>Good to know</h3><p>${lines(E.extra)}</p></div>` : ''}

      <form class="cc-card" id="cc-regform" autocomplete="off">
        <h2>Your registration</h2>
        <p class="cc-hint">You're a pretend guest here, so use any name you like.</p>
        <div class="cc-grid2">
          <div><label class="cc-small" for="g-name">Full name</label><input id="g-name" data-g="name" required value="${esc(D.name)}"></div>
          <div><label class="cc-small" for="g-email">Email</label><input id="g-email" data-g="email" type="email" required value="${esc(D.email)}" placeholder="pretend@example.com"></div>
          <div><label class="cc-small" for="g-people">How many people are coming, including you?</label><select id="g-people" data-g="people">${opts(1, 8, D.people || 1)}</select></div>
          <div><label class="cc-small" for="g-days">How many days will you attend?</label><select id="g-days" data-g="days">${opts(1, T.days, Math.min(D.days || T.days, T.days), i => plural(i, 'day', 'days'))}</select></div>
          ${sleepOpts.length ? `
          <div><label class="cc-small" for="g-over">Staying overnight?</label><select id="g-over" data-g="overnight"><option value="0">No</option><option value="1"${D.overnight ? ' selected' : ''}>Yes</option></select></div>
          <div${D.overnight ? '' : ' hidden'} data-sleepwrap><label class="cc-small" for="g-sleep">Sleeping preference</label><select id="g-sleep" data-g="sleep">${sleepOpts.map(x => `<option${D.sleep === x ? ' selected' : ''}>${esc(x)}</option>`).join('')}</select></div>` : ''}
        </div>
        <p class="cc-small" style="margin-top:1rem">Dietary preference (choose all that apply)</p>
        <div class="cc-chips">${DIETS.map(x => `<label class="cc-check"><input type="checkbox" data-diet value="${esc(x)}"${(D.diet || []).includes(x) ? ' checked' : ''}><span>${esc(x)}</span></label>`).join('')}</div>
        <label class="cc-small" for="g-ref">Did someone invite you? (optional)</label>
        <input id="g-ref" data-g="ref" list="cc-people" value="${esc(D.ref)}" placeholder="Start typing their name">
        <datalist id="cc-people">${others.map(n => `<option value="${esc(n)}">`).join('')}</datalist>
        ${+E.ref ? `<p class="cc-hint">Whoever invited you earns ${usd(E.ref)} in credit once you're registered.</p>` : ''}

        <h3 style="margin-top:1.6rem">Other ways to give</h3>
        <p>Are you interested in contributing in other ways, like work, skill, or time?</p>
        <div class="cc-choice">
          <label class="cc-check cc-check--big"><input type="radio" name="g-giving" value="no"${D.giving ? '' : ' checked'}><span><b>Money only</b><br>I'll pay the full cost.</span></label>
          <label class="cc-check cc-check--big"><input type="radio" name="g-giving" value="yes"${D.giving ? ' checked' : ''}><span><b>Yes, I want to give in other ways</b><br>Choose tasks to lower my cost.</span></label>
        </div>
        <div data-taskwrap${D.giving ? '' : ' hidden'}>
          <h3 style="margin-top:1.4rem">Choose up to ${plural(+E.limit || 3, 'task', 'tasks')}</h3>
          <p class="cc-hint">Open a category, read what each task involves, and tick the ones you'd enjoy.</p>
          ${TK.length ? taskHtml : '<p class="cc-note">No tasks are open to attendees yet. In the Budget tab, mark a line "open to attendees" to offer it here.</p>'}
          <div class="cc-note" data-limit hidden>You've chosen the starting limit. Would you like to offer more?
            <label class="cc-small" for="g-more">What else would you like to do?</label><textarea id="g-more" data-g="more" rows="2">${esc(D.more)}</textarea></div>
          <p class="cc-note">If your tasks add up to more than your cost, you can save the extra credit for future events, or gift it to another guest.</p>
        </div>
        <div data-regsum></div>
        <div data-paywrap>
          <h3 style="margin-top:1.4rem">How would you like to pay the rest?</h3>
          <div class="cc-chips">${E.pay.map((p, i) => `<label class="cc-check"><input type="radio" name="g-pay" value="${esc(p)}"${(D.pay ? D.pay === p : !i) ? ' checked' : ''}><span>${esc(p)}</span></label>`).join('') || '<p class="cc-hint">No payment ways chosen yet, in Your event.</p>'}</div>
          ${E.paynote ? `<p class="cc-hint">${lines(E.paynote)}</p>` : ''}
        </div>
        <button type="submit" class="btn-primary cc-wide">Send my registration</button>
      </form>`;
    regNumbers();
  }
  function draftReg() {
    const D = S.draft;
    return { people: +D.people || 1, days: Math.min(+D.days || totals().days, totals().days), giving: !!D.giving, tasks: (D.tasks || []).filter(id => taskById(id)) };
  }
  function summaryBox(s) {
    return `<div class="cc-sum">
      <div><span>Price of attendance</span><b>${usd(s.P)}</b></div>
      <div><span>Work credit</span><b>−${usd(Math.min(s.P, s.c + s.pe + s.pl))}</b></div>
      ${s.refs ? `<div><span>Invitation credit</span><b>−${usd(s.refs)}</b></div>` : ''}
      <div class="cc-sum-total"><span>${s.due ? 'Still to cover' : 'Covered'}</span><b>${usd(s.due)}</b></div></div>`;
  }
  function regNumbers() {
    const form = $('cc-regform'); if (!form) return;
    const r = draftReg(), P = price(r);
    let C = 0; if (r.giving) r.tasks.forEach(id => { C += taskById(id).credit; });
    const due = Math.max(0, P - C), ex = Math.max(0, C - P);
    const set = (k, v) => { const e = document.querySelector(`[data-rp="${k}"]`); if (e) e.textContent = v; };
    set('all', usd(P)); set('cred', '−' + usd(Math.min(C, P))); set('left', usd(due));
    document.querySelectorAll('[data-rp-show]').forEach(e => { e.hidden = !C; });
    form.querySelector('[data-regsum]').innerHTML = `<div class="cc-sum">
      <div><span>Price of attendance <small>(${plural(r.people, 'person', 'people')} × ${plural(r.days, 'day', 'days')} × ${usd(totals().ppd)})</small></span><b>${usd(P)}</b></div>
      <div><span>Work credit</span><b>−${usd(Math.min(C, P))}</b></div>
      <div class="cc-sum-total"><span>${due ? 'Due' : 'Covered'}</span><b>${usd(due)}</b></div></div>
      ${ex ? `<p class="cc-note">Your tasks go beyond your cost by ${usd(ex)}. You can save that credit for future events, or gift it to another guest.</p>` : ''}`;
    form.querySelector('[data-paywrap]').hidden = !due;
    const lim = +S.ev.limit || 3, n = r.giving ? r.tasks.length : 0;
    form.querySelectorAll('[data-task]').forEach(b => {
      const t = taskById(+b.dataset.task), full = t && takers(t.id).length >= t.spots;
      b.disabled = !b.checked && (n >= lim || full);
    });
    const l = form.querySelector('[data-limit]'); if (l) l.hidden = n < lim;
  }

  /* =====================================================
     4. HOW WE DECIDE (council)
     ===================================================== */
  const MS = {
    un: ['Unanimous agreement', 'Everyone on the council must agree before any change is made.'],
    co: ['Consensus / Sociocracy', 'Everyone agrees fully or is within their window of acceptance. Concerns are heard, and the group goes back and forth looking for a remedy until the person feels satisfied enough to agree or stay neutral.'],
    m1: ['Consensus minus one', 'Same as consensus, but a decision can go through if one person does not agree.'],
    mj: ['Majority rule', 'At least 51% of the council must agree.'],
    ld: ['Leadership rule', 'One person makes the final decision.']
  };
  const VL = { a: 'Agree', n: 'Within my window', c: 'I have a concern' };
  const G = () => S.gov;
  const now = () => new Date().toLocaleString();
  const glog = x => G().log.push(now() + ' · ' + x);
  function count(p) { const k = { a: 0, n: 0, c: 0 }; G().members.forEach(m => { const v = p.votes[m]; if (v) k[v]++; }); k.w = G().members.length - k.a - k.n - k.c; return k; }
  function judge(p) {
    const k = count(p), M = G().method, T = G().members.length;
    if (M === 'ld') { const v = p.votes[G().decider]; return v === 'a' || v === 'n' ? 'pass' : v === 'c' ? 'fail' : 'wait'; }
    if (M === 'un') return k.a === T ? 'pass' : k.c ? 'talk' : 'wait';
    if (M === 'co') return k.w === 0 && k.c === 0 && k.a > 0 ? 'pass' : k.c ? 'talk' : 'wait';
    if (M === 'm1') return k.w === 0 && k.c <= 1 && k.a > 0 ? 'pass' : k.c > 1 ? 'talk' : 'wait';
    return k.a / T >= .51 ? 'pass' : (k.a + k.w) / T < .51 ? 'fail' : 'wait';
  }
  function settle(p) {
    if (p.res || !G().method) return;
    const r = judge(p); if (r !== 'pass' && r !== 'fail') return;
    p.res = r;
    if (p.type === 'meth' && r === 'pass') { G().method = p.to; if (p.dec) G().decider = p.dec; glog('Passed: ' + p.t + '. Our method is now ' + MS[p.to][0] + '.'); return; }
    if (p.type === 'reg') { const g = regById(p.reg); if (g) g.approved = r === 'pass' ? 'yes' : 'no'; }
    glog((r === 'pass' ? 'Passed: ' : 'Not passed: ') + p.t + ' (under ' + MS[G().method][0] + ')');
  }
  function renderCouncil() {
    const g = G(), M = g.method;
    const decSel = id => `<select id="${id}">${g.members.map(m => `<option${m === g.decider ? ' selected' : ''}>${esc(m)}</option>`).join('')}</select>`;
    const members = `<div class="cc-card"><h3>The council</h3><div class="cc-chips">${g.members.map(m => `<span class="cc-chip">${esc(m)}${g.members.length > 2 && m !== g.decider ? `<button type="button" data-rm="${esc(m)}" aria-label="Remove ${esc(m)}">×</button>` : ''}</span>`).join('')}</div>
      <div class="cc-row cc-end"><div style="flex:1"><label class="cc-small" for="gv-add">Add a member</label><input id="gv-add"></div><button type="button" class="cc-ghost" data-addmember>Add</button></div></div>`;
    let h = `<div class="cc-card cc-intro"><span class="cc-role cc-role--council">Council view</span>
      <h2>How we decide</h2>
      <p>The leadership council chooses its own way of making decisions. Every choice in the system, from approving a registration to changing this method, follows it.</p></div>`;
    if (!M) {
      h += `<div class="cc-card"><h3>Choose how your council decides</h3><p>This first choice takes effect right away. After that, changing it takes agreement under the method you pick now.</p>
        ${Object.keys(MS).map((k, i) => `<label class="cc-check cc-check--big"><input type="radio" name="gv-m" value="${k}"${i ? '' : ' checked'}><span><b>${MS[k][0]}</b><br>${MS[k][1]}</span></label>`).join('')}
        <label class="cc-small" for="gv-sd">If Leadership rule, who decides?</label>${decSel('gv-sd')}
        <div class="cc-row"><button type="button" class="btn-primary" data-setmethod>Set our method</button></div>
        <p class="cc-hint">Tip for the example: with Leadership rule, one vote approves a registration. With consensus, you'll switch "Acting as" and vote as each member.</p></div>` + members;
      $('cc-council').innerHTML = h; return;
    }
    const prop = p => {
      const open = !p.res, k = count(p), r = open ? judge(p) : p.res;
      const tag = p.res ? (p.res === 'pass' ? ['ok', 'Passed'] : ['no', 'Not passed']) : r === 'talk' ? ['talk', 'Concerns open: keep talking until they are resolved'] : ['wait', 'Waiting for ' + plural(k.w, 'more vote', 'more votes')];
      return `<article class="cc-card cc-prop${p.type === 'reg' && p.reg === S.guest ? ' cc-prop--mine' : ''}">
        <span class="cc-tag cc-tag--${tag[0]}">${tag[1]}</span>
        <h3>${esc(p.t)}</h3>${p.d ? `<p>${esc(p.d)}</p>` : ''}
        <div class="cc-chips">${g.members.map(m => { const v = p.votes[m]; return `<span class="cc-vote cc-vote--${v || 'none'}">${esc(m)}: ${v ? VL[v] : 'no vote yet'}</span>`; }).join('')}</div>
        ${open ? `<div class="cc-row">${['a', 'n', 'c'].map(v => `<button type="button" class="${p.votes[g.me] === v ? 'btn-primary' : 'cc-ghost'}" data-vote="${p.id}:${v}">${VL[v]}</button>`).join('')}</div>
          ${M === 'ld' ? `<p class="cc-hint">Under Leadership rule, ${esc(g.decider)} decides. Other votes are advice.</p>` : ''}` : ''}
        ${p.cm.map(c => `<div class="cc-comment"><b>${esc(c.by)}:</b> ${esc(c.tx)}</div>`).join('')}
        ${open ? `<label class="cc-small" for="gc${p.id}">Share a concern or a possible remedy</label><textarea id="gc${p.id}" rows="2"></textarea>
          <div class="cc-row"><button type="button" class="cc-ghost" data-comment="${p.id}">Add to the conversation</button></div>` : ''}
        ${p.type === 'reg' && p.res === 'pass' ? `<div class="cc-row"><button type="button" class="cc-ghost" data-tab="board">See them on the credit board →</button></div>` : ''}
      </article>`;
    };
    h += `<div class="cc-card cc-current"><p class="cc-kicker">Our current method</p><h3>${MS[M][0]}</h3><p>${MS[M][1]}${M === 'ld' ? ` <b>Decider: ${esc(g.decider)}</b>` : ''}</p></div>
      <div class="cc-card cc-actingas"><label class="cc-small" for="gv-me">Acting as</label>
        <select id="gv-me" data-me>${g.members.map(m => `<option${m === g.me ? ' selected' : ''}>${esc(m)}</option>`).join('')}</select>
        <p class="cc-hint">In the example, pick a council member to vote as them.</p></div>
      <h2 class="cc-on-band">Proposals</h2>
      ${g.props.slice().reverse().map(prop).join('')}
      <div class="cc-card"><h3>New proposal</h3><label class="cc-small" for="gv-pt">What do you want decided?</label><input id="gv-pt">
        <label class="cc-small" for="gv-pd">Details</label><textarea id="gv-pd" rows="2"></textarea>
        <div class="cc-row"><button type="button" class="cc-ghost" data-newprop>Add proposal</button></div></div>
      <div class="cc-card"><h3>Change how we decide</h3><p class="cc-hint">A change only takes effect once the council agrees to it under our current method, ${MS[M][0]}.</p>
        <div class="cc-grid2"><div><label class="cc-small" for="gv-nm">New method</label><select id="gv-nm">${Object.keys(MS).filter(k => k !== M).map(k => `<option value="${k}">${MS[k][0]}</option>`).join('')}</select></div>
          <div><label class="cc-small" for="gv-nd">If Leadership rule, who decides?</label>${decSel('gv-nd')}</div></div>
        <label class="cc-small" for="gv-nr">Why do you want this change?</label><textarea id="gv-nr" rows="2"></textarea>
        <div class="cc-row"><button type="button" class="cc-ghost" data-propmethod>Propose this change</button></div></div>
      ${members}
      <div class="cc-card"><h3>Decision log</h3><ol class="cc-log">${g.log.length ? g.log.slice().reverse().map(x => `<li>${esc(x)}</li>`).join('') : '<li>Nothing decided yet.</li>'}</ol></div>
      ${nextBtn('board', 'Next: the credit board')}`;
    $('cc-council').innerHTML = h;
  }

  /* =====================================================
     5. CREDIT BOARD (everyone)
     ===================================================== */
  function renderBoard() {
    const pic = eventPicture(), T = totals(), TK = tasks();
    const cards = TK.map(t => {
      const who = takers(t.id), dots = Array.from({ length: t.spots }, (_, i) => `<span class="${i < who.length ? 'is-filled' : ''}"></span>`).join('');
      return `<article class="cc-taskcard">
        <span class="cc-credit">${usd(t.credit)} credit</span>
        <h3>${esc(t.n)}</h3><p class="cc-hint">${esc(t.cat)}${t.d ? ' · ' + esc(t.d) : ''}</p>
        <div class="cc-dots" aria-label="${who.length} of ${t.spots} spots filled">${dots}</div>
        <div class="cc-who">${who.map(r => { const s = status(r, t.id);
          return `<div class="${r.id === S.guest ? 'is-guest' : ''}"><span>${esc(r.name)}${r.approved === 'pending' ? ' <small>(awaiting approval)</small>' : ''} <span class="cc-tag cc-tag--${s}">${STL[s]}</span></span>
            <button type="button" class="cc-ghost cc-tiny" data-confirm="${r.id}:${t.id}">${s === 'confirmed' ? 'Undo' : 'Confirm done'}</button></div>`; }).join('') || '<p class="cc-hint">No one yet.</p>'}</div>
      </article>`;
    }).join('');
    $('cc-board').innerHTML = `
      <div class="cc-card cc-intro"><span class="cc-role">Everyone's view</span>
        <h2>${esc(S.ev.name)}: the credit board</h2>
        <p>Every task, who has signed up, and what's been confirmed, visible to everyone. Once someone's work is done, the leadership circle confirms it here, and their credit counts.</p></div>
      <div class="cc-card">
        <div class="cc-statrow">
          <div><small>Event cost</small><b>${usd(T.total)}</b></div>
          <div><small>People registered</small><b>${pic.people} of ${T.att}</b></div>
          <div><small>Still to cover together</small><b>${usd(pic.left)}</b></div>
        </div>
        ${meter(pic)}
        <p class="cc-hint">"Still to cover" shrinks as more people register. Each person's share is ${usd(T.ppd)} a day, paid in work, money, or both.</p>
      </div>
      <p class="cc-on-band"><b>Leadership circle:</b> the "Confirm done" buttons are what you'd see. Guests see the same board without them.</p>
      <div class="cc-taskgrid">${cards || '<div class="cc-card"><p>No tasks are open to attendees yet. Mark budget lines "open to attendees" in the Budget tab.</p></div>'}</div>
      ${nextBtn('share', "Next: the guest's own page")}`;
  }

  /* =====================================================
     6. THEIR SHARE (guest)
     ===================================================== */
  function renderShare() {
    const real = S.regs.filter(r => !r.example);
    const pickId = S.guest && regById(S.guest) ? S.guest : (real[0] || S.regs[0]).id;
    const r = regById(pickId), s = share(r), T = totals(), pic = eventPicture();
    const appr = { yes: ['ok', 'Approved by the council'], no: ['no', 'Not approved by the council'], pending: ['wait', 'Awaiting the council\'s approval'] }[r.approved || 'pending'];
    const myTasks = r.giving ? r.tasks.map(id => { const t = taskById(id); if (!t) return ''; const st = status(r, id);
      return `<div class="cc-mrow"><div><b>${esc(t.n)}</b><div class="cc-hint">${usd(t.credit)} credit · ${STL[st]}</div></div>
        ${st === 'confirmed' ? '<span class="cc-tag cc-tag--confirmed">confirmed</span>' : `<button type="button" class="cc-ghost cc-tiny" data-did="${r.id}:${id}">${st === 'pending' ? 'Undo' : 'I did this'}</button>`}</div>`; }).join('') : '';
    const need = S.regs.filter(o => o !== r && o.approved !== 'no' && share(o).due > 0);
    const w = v => s.P ? Math.min(100, v / s.P * 100) : 0;
    $('cc-share').innerHTML = `
      <div class="cc-card cc-intro"><span class="cc-role cc-role--guest">Guest view</span>
        <div class="cc-spread cc-row"><h2 style="margin:0">${esc(r.name)}, your share</h2>
          <span><label class="cc-small" for="sh-who">Viewing as</label>
          <select id="sh-who" data-viewas>${S.regs.map(o => `<option value="${o.id}"${o.id === r.id ? ' selected' : ''}>${esc(o.name)}${o.example ? ' (example guest)' : ''}</option>`).join('')}</select></span></div>
        <span class="cc-tag cc-tag--${appr[0]}">${appr[1]}</span>
        ${r.approved === 'pending' ? `<p class="cc-hint">In a live version, this page opens once the council approves you. <button type="button" class="cc-link" data-tab="council">Approve in How we decide</button></p>` : ''}
        ${real.length ? '' : `<p class="cc-note">You haven't registered a pretend guest yet, so you're seeing an example guest. <button type="button" class="cc-link" data-tab="register">Register as a guest</button></p>`}
      </div>
      <div class="cc-card">
        <p class="cc-big">${usd(s.P)}</p>
        <p class="cc-hint">${plural(+r.people || 1, 'person', 'people')} × ${plural(+r.days || 1, 'day', 'days')} × ${usd(T.ppd)} a day, paid in work or money</p>
        <div class="cc-bar" role="img" aria-label="Your share covered so far"><i class="cc-seg-conf" style="width:${w(s.conf)}%"></i><i class="cc-seg-pend" style="width:${w(s.pend)}%"></i></div>
        <div class="cc-stat"><span>Confirmed work</span><b>${usd(s.c)}</b></div>
        <div class="cc-stat"><span>Marked done, awaiting confirmation</span><b>${usd(s.pe)}</b></div>
        <div class="cc-stat"><span>Pledged, not yet done</span><b>${usd(s.pl)}</b></div>
        ${s.refs ? `<div class="cc-stat"><span>Credit for inviting friends</span><b>${usd(s.refs)}</b></div>` : ''}
        ${s.rec ? `<div class="cc-stat"><span>Gifted to you by others</span><b>${usd(s.rec)}</b></div>` : ''}
        ${s.given ? `<div class="cc-stat"><span>Gifted by you</span><b>${usd(s.given)}</b></div>` : ''}
        ${s.kept ? `<div class="cc-stat"><span>Saved for future events</span><b>${usd(s.kept)}</b></div>` : ''}
        <div class="cc-stat cc-stat--total"><span>${s.due ? 'Still to cover with money or more work' : 'Your share is covered'}</span><b>${s.due ? usd(s.due) : 'Yes'}</b></div>
        ${s.due && r.pay ? `<p class="cc-hint">You chose to pay the rest by: <b>${esc(r.pay)}</b>.${S.ev.paynote ? ' ' + lines(S.ev.paynote) : ''}</p>` : ''}
        ${s.extra ? `<div class="cc-stat"><span>Credit beyond your share</span><b>${usd(s.extra)}</b></div>` : ''}
      </div>
      ${s.giftable > 0 ? `<div class="cc-card cc-gift"><h3>You have ${usd(s.giftable)} of extra confirmed credit</h3>
        <p class="cc-hint">Keep it for future gatherings, or gift it to someone whose share isn't covered yet.</p>
        <div class="cc-row"><button type="button" class="cc-ghost" data-keep="${r.id}">Keep for future events</button></div>
        ${need.length ? `<div class="cc-grid2"><div><label class="cc-small" for="gift-to">Gift to</label><select id="gift-to">${need.map(o => `<option value="${o.id}">${esc(o.name)} (still needs ${usd(share(o).due)})</option>`).join('')}</select></div>
          <div><label class="cc-small" for="gift-amt">Amount ($)</label><input id="gift-amt" type="number" min="1" max="${Math.round(s.giftable)}" value="${Math.round(Math.min(s.giftable, share(need[0]).due))}" class="cc-num"></div></div>
          <div class="cc-row"><button type="button" class="btn-primary" data-gift="${r.id}">Gift this credit</button></div>` : '<p class="cc-hint">No one else has a share left to cover right now.</p>'}</div>` : ''}
      <div class="cc-card"><h3>What you said you'd do</h3>
        ${myTasks || `<p>${r.giving ? 'No tasks chosen.' : 'You chose to pay with money only.'}</p>`}
        ${r.more ? `<p class="cc-note"><b>You offered to do more:</b> ${esc(r.more)}</p>` : ''}
        ${myTasks ? '<p class="cc-hint">"I did this" marks a task as awaiting confirmation. Credit counts once the leadership circle confirms it on the credit board.</p>' : ''}</div>
      <div class="cc-card"><h3>What you told us</h3>
        <div class="cc-stat"><span>Coming</span><b>${plural(+r.people || 1, 'person', 'people')}, ${plural(+r.days || 1, 'day', 'days')}</b></div>
        <div class="cc-stat"><span>Staying overnight</span><b>${r.overnight ? 'Yes' + (r.sleep ? ', ' + esc(r.sleep) : '') : 'No'}</b></div>
        <div class="cc-stat"><span>Diet</span><b>${esc((r.diet || []).join(', ') || 'Not shared')}</b></div>
        ${r.ref ? `<div class="cc-stat"><span>Invited by</span><b>${esc(r.ref)}</b></div>` : ''}</div>
      <div class="cc-card"><h3>The whole gathering</h3>${meter(pic)}</div>
      <div class="cc-card cc-intro"><h3>That's the whole loop</h3>
        <p>From a vision, to an open budget, to guests choosing how they'll give, to a council deciding together, to everyone seeing the same numbers. Change anything in the earlier tabs, and watch it ripple through.</p>
        <div class="cc-row"><button type="button" class="cc-ghost" data-tab="welcome">Back to the welcome</button><button type="button" class="cc-ghost" data-newguest>Register another pretend guest</button><button type="button" class="cc-ghost" data-reset>Start the example over</button></div></div>`;
  }

  /* =====================================================
     Tabs
     ===================================================== */
  const TABS = ['welcome', 'event', 'budget', 'register', 'council', 'board', 'share'];
  const RENDER = { event: renderEvent, budget: renderBudget, register: () => renderRegister(false), council: renderCouncil, board: renderBoard, share: renderShare };
  let current = 'welcome';
  function show(tab, scroll) {
    if (!TABS.includes(tab)) tab = 'welcome';
    current = tab;
    if (RENDER[tab]) RENDER[tab]();
    TABS.forEach(t => { const p = $('cc-' + t); if (p) p.hidden = t !== tab; });
    app.querySelectorAll('.cc-tabs [data-tab]').forEach(b => { const on = b.dataset.tab === tab; b.setAttribute('aria-selected', on); b.classList.toggle('is-on', on); });
    if (location.hash !== '#tab-' + tab) history.replaceState(null, '', '#tab-' + tab);
    if (scroll) app.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* =====================================================
     Everything you type
     ===================================================== */
  app.addEventListener('input', e => {
    const t = e.target, d = t.dataset;
    if (d.ev) { S.ev[d.ev] = t.type === 'number' ? (+t.value || 0) : t.value; save(); return; }
    if (d.b) { S.budget[d.b] = +t.value || 0; save(); budgetNumbers(); return; }
    if (d.cn !== undefined) { S.budget.cats[d.cn].n = t.value; const s = document.querySelector(`[data-catname="${d.cn}"]`); if (s) s.textContent = t.value; save(); return; }
    if (d.i && d.f && d.f !== 'open') { const [i, j] = d.i.split('-'), x = S.budget.cats[i].items[j]; x[d.f] = (d.f === 'n' || d.f === 'd') ? t.value : (+t.value || 0); save(); budgetNumbers(); return; }
    if (d.y !== undefined) { const y = S.budget.you[d.y]; if (d.f === 'n') y.n = t.value; else y.h = +t.value || 0; save(); budgetNumbers(); return; }
    if (d.g) { S.draft[d.g] = t.value; save(); regNumbers(); }
  });
  app.addEventListener('change', e => {
    const t = e.target, d = t.dataset;
    if (d.evc) { const a = S.ev[d.evc], v = t.value; if (t.checked && !a.includes(v)) a.push(v); if (!t.checked) a.splice(a.indexOf(v), 1); save(); return; }
    if (d.i && d.f === 'open') { const [i, j] = d.i.split('-'); S.budget.cats[i].items[j].open = t.checked; S.budget.cats[i].open = true; save(); renderBudget(); return; }
    if (d.g === 'overnight') { S.draft.overnight = t.value === '1'; save(); const w = app.querySelector('[data-sleepwrap]'); if (w) w.hidden = !S.draft.overnight; return; }
    if (d.g) { S.draft[d.g] = t.value; save(); regNumbers(); return; }
    if (t.name === 'g-giving') { S.draft.giving = t.value === 'yes'; save(); const w = app.querySelector('[data-taskwrap]'); if (w) w.hidden = !S.draft.giving; regNumbers(); return; }
    if (t.name === 'g-pay') { S.draft.pay = t.value; save(); return; }
    if (d.diet !== undefined) { S.draft.diet = [...app.querySelectorAll('[data-diet]:checked')].map(x => x.value); save(); return; }
    if (d.task) { const id = +d.task, a = S.draft.tasks = (S.draft.tasks || []); if (t.checked && !a.includes(id)) a.push(id); if (!t.checked) a.splice(a.indexOf(id), 1); save(); regNumbers(); return; }
    if (d.me !== undefined) { G().me = t.value; save(); renderCouncil(); return; }
    if (d.viewas !== undefined) { S.guest = t.value; save(); renderShare(); }
  });
  app.addEventListener('toggle', e => { const d = e.target; if (d.dataset && d.dataset.cat !== undefined) { S.budget.cats[d.dataset.cat].open = d.open; save(); } }, true);

  app.addEventListener('submit', e => {
    if (e.target.id !== 'cc-regform') return;
    e.preventDefault();
    const D = S.draft, r = draftReg();
    const reg = { id: 'g' + Date.now(), example: false, approved: 'pending', name: (D.name || '').trim(), email: (D.email || '').trim(), people: r.people, days: r.days,
      overnight: !!D.overnight, sleep: D.overnight ? (D.sleep || S.ev.sleep[0] || '') : '', diet: D.diet || [], ref: (D.ref || '').trim(), giving: r.giving,
      tasks: r.giving ? r.tasks : [], more: D.more || '', pay: D.pay || S.ev.pay[0] || '' };
    S.regs.push(reg); S.guest = reg.id; S.draft = {};
    const tk = reg.tasks.map(id => taskById(id).n);
    S.gov.props.push({ id: ++S.nid + 100, t: 'Approve registration: ' + reg.name, type: 'reg', reg: reg.id, votes: {}, cm: [], res: null,
      d: `${plural(reg.people, 'person', 'people')} for ${plural(reg.days, 'day', 'days')}. ${tk.length ? 'Chose: ' + tk.join(', ') + '.' : 'Paying with money only.'}` });
    save(); renderRegister(true); app.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  /* =====================================================
     Every button
     ===================================================== */
  app.addEventListener('click', e => {
    const b = e.target.closest('button, a[data-tab]'); if (!b) return;
    const d = b.dataset;
    if (d.tab) { e.preventDefault(); show(d.tab, true); return; }
    if (d.reset !== undefined) {
      if (!d.armed) { b.dataset.armed = 1; b.textContent = 'Click again to clear everything'; return; }
      S = example(); save(); show('welcome', true); const r = app.querySelector('[data-reset][data-armed]'); if (r) { delete r.dataset.armed; r.textContent = 'Start the example over'; } return;
    }
    if (d.addopt) { addOption(d.addopt); return; }
    if (d.newguest !== undefined) { S.draft = {}; save(); show('register', true); return; }
    // Budget
    if (d.additem !== undefined) { S.budget.cats[d.additem].items.push(I('', 1, 0)); S.budget.cats[d.additem].open = true; save(); renderBudget(); return; }
    if (d.delitem) { const [i, j] = d.delitem.split('-'); S.budget.cats[i].items.splice(j, 1); save(); renderBudget(); return; }
    if (d.addcat !== undefined) { S.budget.cats.push({ n: 'New category', open: true, items: [I('', 1, 0)] }); save(); renderBudget(); return; }
    if (d.delcat !== undefined) { if (!d.armed) { b.dataset.armed = 1; b.textContent = 'Click again to delete'; return; } S.budget.cats.splice(d.delcat, 1); save(); renderBudget(); return; }
    if (d.addy !== undefined) { S.budget.you.push({ n: '', h: 0 }); save(); renderBudget(); return; }
    if (d.dely !== undefined) { S.budget.you.splice(d.dely, 1); save(); renderBudget(); return; }
    // Council
    const g = G();
    if (d.setmethod !== undefined) { const m = app.querySelector('input[name=gv-m]:checked').value; g.method = m; g.decider = $('gv-sd').value; glog('Council chose ' + MS[m][0] + (m === 'ld' ? ' with ' + g.decider + ' as decider' : '')); g.props.forEach(settle); save(); renderCouncil(); return; }
    if (d.vote) { const [id, v] = d.vote.split(':'), p = g.props.find(x => x.id == id); if (p && !p.res) { p.votes[g.me] = v; settle(p); } save(); renderCouncil(); return; }
    if (d.comment) { const p = g.props.find(x => x.id == d.comment), tx = $('gc' + d.comment).value.trim(); if (tx) { p.cm.push({ by: g.me, tx }); save(); renderCouncil(); } return; }
    if (d.newprop !== undefined) { const t = $('gv-pt').value.trim(); if (!t) { $('gv-pt').focus(); return; } g.props.push({ id: ++S.nid + 100, t, d: $('gv-pd').value.trim(), type: 'gen', votes: {}, cm: [], res: null }); save(); renderCouncil(); return; }
    if (d.propmethod !== undefined) { const to = $('gv-nm').value; g.props.push({ id: ++S.nid + 100, t: 'Change how we decide to ' + MS[to][0], d: $('gv-nr').value.trim(), type: 'meth', to, dec: to === 'ld' ? $('gv-nd').value : null, votes: {}, cm: [], res: null }); save(); renderCouncil(); return; }
    if (d.addmember !== undefined) { const n = $('gv-add').value.trim(); if (n && !g.members.includes(n)) { g.members.push(n); save(); renderCouncil(); } return; }
    if (d.rm) { g.members = g.members.filter(m => m !== d.rm); g.props.forEach(p => { delete p.votes[d.rm]; settle(p); }); if (g.me === d.rm) g.me = g.members[0]; save(); renderCouncil(); return; }
    // Board and share
    if (d.confirm) { const k = d.confirm.split(':'), key2 = k[0] + ':' + k[1]; S.st[key2] = status({ id: k[0] }, +k[1]) === 'confirmed' ? 'pledged' : 'confirmed'; save(); renderBoard(); return; }
    if (d.did) { const k = d.did.split(':'), key2 = k[0] + ':' + k[1], s = status({ id: k[0] }, +k[1]); if (s !== 'confirmed') S.st[key2] = s === 'pending' ? 'pledged' : 'pending'; save(); renderShare(); return; }
    if (d.keep) { const s = share(regById(d.keep)); if (s.giftable > 0) S.gifts.push({ from: d.keep, to: '', amt: s.giftable, kind: 'future' }); save(); renderShare(); return; }
    if (d.gift) { const s = share(regById(d.gift)), amt = Math.min(s.giftable, +$('gift-amt').value || 0), to = $('gift-to').value; if (amt > 0 && to) S.gifts.push({ from: d.gift, to, amt, kind: 'person' }); save(); renderShare(); }
  });

  /* Tabs at the top, and links like Community-Credit.html#tab-budget */
  app.querySelector('.cc-tabs').addEventListener('keydown', e => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const i = TABS.indexOf(current) + (e.key === 'ArrowRight' ? 1 : -1);
    if (i >= 0 && i < TABS.length) { show(TABS[i]); app.querySelector(`.cc-tabs [data-tab="${TABS[i]}"]`).focus(); }
  });
  window.addEventListener('hashchange', () => { const h = location.hash.replace('#tab-', ''); if (TABS.includes(h) && h !== current) show(h, true); });

  load();
  const start = location.hash.startsWith('#tab-') ? location.hash.slice(5) : 'welcome';
  show(start, false);
})();
