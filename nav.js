// Header: shrinks to a thin logo-only bar while scrolling down, so case studies get
// the most room to read. Scrolling up (or reaching the top) brings the full nav back.
(function () {
  const header = document.querySelector('header');
  if (!header) return;
  const SHOW_FULL_ABOVE = 120; // px from the top where the full nav always shows
  const MIN_DELTA = 6;         // ignore tiny scroll jitters
  let lastY = window.scrollY;
  let ticking = false;

  function update() {
    const y = window.scrollY;
    const delta = y - lastY;
    if (y < SHOW_FULL_ABOVE) {
      header.classList.remove('is-compact');
    } else if (delta > MIN_DELTA) {
      header.classList.add('is-compact');
    } else if (delta < -MIN_DELTA) {
      header.classList.remove('is-compact');
    }
    if (Math.abs(delta) > MIN_DELTA || y < SHOW_FULL_ABOVE) lastY = y;
    ticking = false;
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  }, { passive: true });

  // Keyboard users tabbing into the header always get the full nav
  header.addEventListener('focusin', () => header.classList.remove('is-compact'));

  update();
})();
