// Motion effects. The scroll-driven ones are skipped for visitors who ask for reduced motion.
//  - Home: project cards start as line drawings; a lens under the cursor shows the finished screen.
//  - Case studies: an exploded view takes a page apart into tokens, components and patterns on scroll.
//  - Every page: the top section drifts up slightly faster than the page as it scrolls.
//  - Case studies: Before / After labels write in on scroll; the laptop in the hero tilts toward the pointer, like a model on the desk,
//    and rests at a slight angle when the pointer leaves the window.
(function () {
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hoverPointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

  // Blueprint to build (home cards): a line drawing, with a lens that shows the finished screen.
  // Mouse: the lens follows the cursor. Touch: a window held still in the middle of the screen shows the
  // finished screen, so each card turns real as it scrolls through it and back to a drawing after.
  const cards = document.querySelectorAll('.sheet-img[data-lines]');
  if (cards.length && !(reduceMotion && !hoverPointer)) {
    const banded = [];
    cards.forEach(box => {
      const key = box.dataset.lines;
      const real = box.querySelector('img');
      real.classList.add('bp-real');
      // one drawing per theme: vector (from Figma) or traced
      const ext = box.dataset.linesType === 'svg' ? '.svg' : '.webp';
      const versions = [['light', key + '-light' + ext], ['dark', key + '-dark' + ext]];
      versions.forEach(([kind, file]) => {
        const l = document.createElement('img');
        l.className = 'bp-lines ' + kind;
        l.src = 'Images/lines/' + file;
        l.alt = ''; l.loading = 'lazy'; l.decoding = 'async';
        box.insertBefore(l, real);
      });
      const ring = document.createElement('span'); ring.className = 'bp-ring'; ring.setAttribute('aria-hidden', 'true');
      const readout = document.createElement('span'); readout.className = 'bp-readout'; readout.setAttribute('aria-hidden', 'true');
      box.append(ring, readout);
      box.classList.add('bp-ready');
      if (hoverPointer) {
        box.addEventListener('pointermove', e => {
          const r = box.getBoundingClientRect();
          const x = e.clientX - r.left, y = e.clientY - r.top;
          box.style.setProperty('--mx', x + 'px');
          box.style.setProperty('--my', y + 'px');
          readout.textContent = 'x ' + Math.round(x / r.width * 1920) + '  y ' + Math.round(y / r.height * 1200);
          box.classList.add('is-lit');
        });
        box.addEventListener('pointerleave', () => box.classList.remove('is-lit'));
      } else {
        box.classList.add('bp-band');
        banded.push(box);
      }
    });
    if (banded.length) {
      let queued = false;
      const update = () => {
        queued = false;
        const vh = window.innerHeight;
        const a = vh * 0.3, b = vh * 0.7;        // the window: the middle 40% of the screen
        banded.forEach(box => {
          const r = box.getBoundingClientRect();
          if (r.bottom < -40 || r.top > vh + 40) return;
          box.style.setProperty('--ba', (a - r.top).toFixed(1) + 'px');
          box.style.setProperty('--bb', (b - r.top).toFixed(1) + 'px');
        });
      };
      window.addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
      window.addEventListener('resize', update);
      update();
    }
  }

  // Exploded view: switch which page is taken apart. The new page's layers are loaded and decoded first,
  // then cross-fade in over the old ones, so nothing blinks out in between.
  document.querySelectorAll('.exploded').forEach(ex => {
    const stack = ex.querySelector('.exploded-stack');
    const buttons = ex.querySelectorAll('.exploded-switch button');
    const sets = [...buttons].map(b => b.dataset.set);
    const srcFor = (img, set, dark) => {
      const light = img.getAttribute('data-src-' + set);
      return img.hasAttribute('data-dark-src') && dark ? light.replace(/\.webp$/, '-dark.webp') : light;
    };
    // fetch the other pages' layers ahead of time, once the section is close
    const warm = () => {
      const dark = document.documentElement.dataset.theme === 'dark';
      sets.forEach(set => ex.querySelectorAll('img[data-src-' + set + ']').forEach(img => {
        const pre = new Image(); pre.src = srcFor(img, set, dark);
      }));
    };
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { warm(); io.disconnect(); } }, { rootMargin: '800px 0px' });
      io.observe(ex);
    } else { warm(); }

    let job = 0;
    buttons.forEach(btn => btn.addEventListener('click', async () => {
      if (btn.getAttribute('aria-pressed') === 'true') return;
      buttons.forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
      const set = btn.dataset.set, me = ++job;
      const dark = document.documentElement.dataset.theme === 'dark';
      ex.querySelectorAll('.xf-in').forEach(n => n.remove());      // a switch already under way gives way to this one
      const imgs = [...ex.querySelectorAll('img[data-src-' + set + ']')];
      const incoming = imgs.map(img => {
        const next = srcFor(img, set, dark);
        if (img.hasAttribute('data-dark-src')) {   // keep theme.js's light / dark swap in step
          img.dataset.lightSrc = img.getAttribute('data-src-' + set);
          img.dataset.darkSrc = img.dataset.lightSrc.replace(/\.webp$/, '-dark.webp');
        }
        const n = document.createElement('img');
        n.className = 'xf-in'; n.alt = ''; n.setAttribute('aria-hidden', 'true'); n.decoding = 'async';
        n.src = next;
        img.after(n);
        return { img, n, next, alt: img.getAttribute('data-alt-' + set) || img.alt };
      });
      await Promise.all(incoming.map(({ n }) => n.decode().catch(() => {})));
      if (me !== job) return;
      stack.style.setProperty('--ratio', btn.dataset.ratio);
      requestAnimationFrame(() => incoming.forEach(({ img, n }) => { n.classList.add('is-in'); img.classList.add('is-out'); }));
      await new Promise(r => setTimeout(r, reduceMotion ? 0 : 420));
      if (me !== job) return;
      await Promise.all(incoming.map(({ img, next, alt }) => { img.src = next; img.alt = alt; return img.decode().catch(() => {}); }));
      if (me !== job) return;
      incoming.forEach(({ img, n }) => {
        img.style.transition = 'none';            // snap back under the new layer, which is identical by now
        img.classList.remove('is-out');
        void img.offsetWidth;
        n.remove();
        img.style.transition = '';
      });
    }));
  });

  if (reduceMotion) return;

  // Exploded view: scroll takes the page apart
  const runs = document.querySelectorAll('.exploded-run');
  if (runs.length) {
    let queued = false;
    const update = () => {
      queued = false;
      runs.forEach(run => {
        const r = run.getBoundingClientRect();
        const headerH = parseFloat(getComputedStyle(document.body).paddingTop) || 0;
        const span = r.height - (window.innerHeight - headerH);
        let p = Math.min(1, Math.max(0, (headerH - r.top) / (span * 0.88)));   // fully apart just before the section ends
        p = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;   // ease in and out
        const stack = run.querySelector('.exploded-stack');
        stack.style.setProperty('--gap', (stack.offsetHeight * 0.36).toFixed(0) + 'px');   // layers part by a share of their height
        stack.style.setProperty('--p', p.toFixed(3));
        const hint = run.querySelector('.exploded-hint');
        if (hint) hint.style.opacity = p > 0.9 ? 0 : 1;
      });
    };
    window.addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  // Before / After labels write themselves in as they scroll into view
  const tags = document.querySelectorAll('.mark-tag');
  if (tags.length && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        e.target.classList.remove('is-pending');
        e.target.classList.add('is-written');
        io.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -20% 0px' });
    tags.forEach(t => { t.classList.add('is-pending'); io.observe(t); });
  }

  // Parallax: the whole top section (home hero, or a case study's hero and overview)
  // drifts up a little faster than the page scrolls
  const top = document.querySelector('.bp-hero, .case-study-hero');
  if (top) {
    let queued = false;
    const update = () => {
      queued = false;
      const y = window.scrollY;
      if (y > top.offsetTop + top.offsetHeight + 200) return; // well past it
      top.style.setProperty('--parallax-top', (y * -0.08).toFixed(1) + 'px');
    };
    window.addEventListener('scroll', () => {
      if (!queued) { queued = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
  }

  // Case study laptop tilt
  const stage = document.querySelector('.case-study-hero');
  const frame = stage && stage.querySelector('.case-study-hero-image');
  if (frame) {
    frame.classList.add('is-tilting');
    const finePointer = hoverPointer;
    const rest = { x: 4, y: -7 };          // resting angle, in degrees
    const range = { x: 9, y: 14 };         // how far it leans toward the pointer
    let target = { ...rest }, now = { ...rest }, lift = 0, liftTarget = 0;
    let running = false;

    const render = () => {
      now.x += (target.x - now.x) * 0.08;
      now.y += (target.y - now.y) * 0.08;
      lift += (liftTarget - lift) * 0.08;
      frame.style.setProperty('--rx', now.x.toFixed(2) + 'deg');
      frame.style.setProperty('--ry', now.y.toFixed(2) + 'deg');
      frame.style.setProperty('--lift', lift.toFixed(1) + 'px');
      frame.style.setProperty('--shadow-x', (-now.y * 1.6).toFixed(1) + 'px');
      frame.style.setProperty('--shadow-y', (14 + now.x * 1.4 + lift * 0.4).toFixed(1) + 'px');
      const settled = Math.abs(target.x - now.x) < 0.02 && Math.abs(target.y - now.y) < 0.02 && Math.abs(liftTarget - lift) < 0.1;
      running = !settled;
      if (running) requestAnimationFrame(render);
    };
    const kick = () => { if (!running) { running = true; requestAnimationFrame(render); } };

    if (finePointer) {
      window.addEventListener('pointermove', e => {
        if (e.pointerType !== 'mouse') return;
        const r = frame.getBoundingClientRect();
        if (r.bottom < 0) return; // scrolled past the hero
        const px = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (window.innerWidth / 2)));
        const py = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (window.innerHeight / 2)));
        target = { x: -py * range.x, y: px * range.y };
        liftTarget = 18;
        kick();
      });
      document.documentElement.addEventListener('mouseleave', () => {
        target = { ...rest };
        liftTarget = 0;
        kick();
      });
    }
    kick();
  }
})();
