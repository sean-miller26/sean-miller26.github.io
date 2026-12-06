// Home page: gentle parallax on the hero text.
// Runs at most once per frame and is skipped for visitors who prefer reduced motion.
const heroInner = document.querySelector('.hero-inner');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (heroInner && !reduceMotion) {
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY;
      // Only move while the hero is on screen
      if (y < window.innerHeight) {
        heroInner.style.transform = `translateY(${y * 0.2}px)`;
      }
      ticking = false;
    });
  }, { passive: true });
}
