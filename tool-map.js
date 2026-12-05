/* =========================================================
   tool-map.js – the pinch-and-zoom map for T.O.O.L.S. pages
   Journey Home Vitals
   ---------------------------------------------------------
   HOW IT WORKS
   - <div class="tmap"> holds a .tmap-viewport (the window you
     look through) and inside it a .tmap-canvas (the big map).
   - The canvas has a fixed size in data-width / data-height.
     Everything on it is placed with left / top / width / height
     in those same units, so it all scales together.
   - Pinch (phones), Ctrl + scroll or trackpad pinch (computers),
     the + and − buttons, or tapping a coloured region zooms in.
     Drag to move around. ⤢ shows the whole map again.
   - Anything with data-zoom zooms in when tapped.
   - Links (href="#entry-id") open that entry below, through tool.js.
     If the page is still locked by the email gate, they bring
     the visitor to the gate first and open the entry after.
   Load it after gate.js and before tool.js.
   ========================================================= */

(function () {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('.tmap').forEach(init);

  function init(root) {
    const vp = root.querySelector('.tmap-viewport');
    const cv = root.querySelector('.tmap-canvas');
    if (!vp || !cv) return;

    const W = +cv.dataset.width;
    const H = +cv.dataset.height;
    cv.style.width = W + 'px';
    cv.style.height = H + 'px';

    let s = 1, x = 0, y = 0, fit = 1;
    const MAX = 7;          // how far in you can zoom, compared to the whole map

    function size() { return { w: vp.clientWidth, h: vp.clientHeight }; }

    function computeFit() {
      const { w, h } = size();
      fit = Math.min(w / W, h / H);
    }

    function clamp() {
      const { w, h } = size();
      const cw = W * s, ch = H * s;
      x = cw <= w ? (w - cw) / 2 : Math.min(0, Math.max(w - cw, x));
      y = ch <= h ? (h - ch) / 2 : Math.min(0, Math.max(h - ch, y));
    }

    function apply(animate) {
      clamp();
      if (animate && !reduceMotion) {
        cv.classList.add('is-animating');
        clearTimeout(apply.t);
        apply.t = setTimeout(() => cv.classList.remove('is-animating'), 420);
      }
      cv.style.transform = `translate(${x}px, ${y}px) scale(${s})`;
      cv.style.setProperty('--tmap-zoom', (s / fit).toFixed(3));
    }

    function zoomAt(newS, px, py, animate) {
      newS = Math.min(fit * MAX, Math.max(fit, newS));
      x = px - (px - x) * (newS / s);
      y = py - (py - y) * (newS / s);
      s = newS;
      apply(animate);
    }

    function showAll(animate) {
      computeFit();
      s = fit;
      apply(animate);
    }

    function zoomToBox(el) {
      const { w, h } = size();
      const bw = el.offsetWidth, bh = el.offsetHeight;
      // fill the window with the box, but always zoom in at least 2x
      s = Math.min(fit * MAX, Math.max(fit * 2, Math.min(w / bw, h / bh) * 0.92));
      x = w / 2 - (el.offsetLeft + bw / 2) * s;
      y = h / 2 - (el.offsetTop + bh / 2) * s;
      apply(true);
    }

    function center() { const { w, h } = size(); return [w / 2, h / 2]; }

    /* ---------- Buttons ---------- */
    root.querySelector('[data-tmap="in"]')?.addEventListener('click', () => zoomAt(s * 1.5, ...center(), true));
    root.querySelector('[data-tmap="out"]')?.addEventListener('click', () => zoomAt(s / 1.5, ...center(), true));
    root.querySelector('[data-tmap="all"]')?.addEventListener('click', () => showAll(true));

    /* ---------- Ctrl + scroll, or trackpad pinch ---------- */
    vp.addEventListener('wheel', e => {
      if (!e.ctrlKey && !e.metaKey) return;   // plain scrolling still scrolls the page
      e.preventDefault();
      const r = vp.getBoundingClientRect();
      zoomAt(s * Math.exp(-e.deltaY * 0.01), e.clientX - r.left, e.clientY - r.top);
    }, { passive: false });

    /* ---------- Drag and pinch (mouse, finger, pen) ---------- */
    const pointers = new Map();
    let moved = 0, pinchDist = 0, pinchMid = null, suppressClick = false;

    const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });

    vp.addEventListener('pointerdown', e => {
      if (e.target.closest('.tmap-controls')) return;
      const r = vp.getBoundingClientRect();
      pointers.set(e.pointerId, { x: e.clientX - r.left, y: e.clientY - r.top });
      if (pointers.size === 1) moved = 0;
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        pinchDist = dist(a, b);
        pinchMid = mid(a, b);
      }
    });

    vp.addEventListener('pointermove', e => {
      if (!pointers.has(e.pointerId)) return;
      const r = vp.getBoundingClientRect();
      const prev = pointers.get(e.pointerId);
      const now = { x: e.clientX - r.left, y: e.clientY - r.top };
      pointers.set(e.pointerId, now);

      if (pointers.size === 1) {
        moved += Math.abs(now.x - prev.x) + Math.abs(now.y - prev.y);
        if (moved < 6) return;               // still a tap, not a drag
        if (!vp.classList.contains('is-dragging')) {
          vp.classList.add('is-dragging');
          try { vp.setPointerCapture(e.pointerId); } catch (err) {}
        }
        x += now.x - prev.x;
        y += now.y - prev.y;
        apply();
      } else if (pointers.size === 2) {
        moved = 99;
        const [a, b] = [...pointers.values()];
        const d = dist(a, b), m = mid(a, b);
        if (pinchDist) {
          x += m.x - pinchMid.x;
          y += m.y - pinchMid.y;
          zoomAt(s * (d / pinchDist), m.x, m.y);
        }
        pinchDist = d;
        pinchMid = m;
      }
    });

    function endPointer(e) {
      if (!pointers.has(e.pointerId)) return;
      pointers.delete(e.pointerId);
      if (pointers.size < 2) pinchDist = 0;
      if (pointers.size === 0) {
        if (moved >= 6) {
          suppressClick = true;
          setTimeout(() => { suppressClick = false; }, 60);
        }
        vp.classList.remove('is-dragging');
      }
    }
    vp.addEventListener('pointerup', endPointer);
    vp.addEventListener('pointercancel', endPointer);
    vp.addEventListener('dragstart', e => e.preventDefault());

    /* ---------- Taps: open entries, or zoom into regions ---------- */
    vp.addEventListener('click', e => {
      if (suppressClick) {                  // that was a drag, not a tap
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      const link = e.target.closest('.tmap-canvas a[href^="#"]');
      if (link) {
        const gate = document.getElementById('unlock');
        const locked = document.querySelector('[data-gated]') &&
          !document.documentElement.classList.contains('tools-unlocked');
        if (locked && gate) {
          // remember where they were headed; tool.js opens it after unlocking
          e.preventDefault();
          e.stopPropagation();
          history.replaceState(null, '', link.getAttribute('href'));
          gate.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
        }
        return;                              // unlocked: tool.js opens the entry
      }
      const zone = e.target.closest('[data-zoom]');
      if (zone) zoomToBox(zone);
    });

    /* ---------- Keyboard: keep the focused link in view ---------- */
    cv.addEventListener('focusin', e => {
      const el = e.target;
      const { w, h } = size();
      const left = x + el.offsetLeft * s, top = y + el.offsetTop * s;
      const right = left + el.offsetWidth * s, bottom = top + el.offsetHeight * s;
      if (left < 0 || top < 0 || right > w || bottom > h) {
        x = w / 2 - (el.offsetLeft + el.offsetWidth / 2) * s;
        y = h / 2 - (el.offsetTop + el.offsetHeight / 2) * s;
        apply(true);
      }
    });
    vp.addEventListener('scroll', () => { vp.scrollTop = 0; vp.scrollLeft = 0; });

    /* ---------- Start by showing the whole map; refit on resize ---------- */
    showAll(false);
    if ('ResizeObserver' in window) {
      new ResizeObserver(() => {
        const wasAll = Math.abs(s - fit) < 0.001;
        computeFit();
        if (wasAll || s < fit) s = fit;
        apply();
      }).observe(vp);
    }
  }
})();
