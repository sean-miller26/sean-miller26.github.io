// Lightbox: click (or press Enter/Space on) any .lightbox-trigger image to view it larger.
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightbox-img');
const lightboxClose = document.getElementById('lightbox-close');
let lastFocused = null;

function openLightbox(img) {
  lastFocused = img;
  lightboxImg.src = img.currentSrc || img.src;
  lightboxImg.alt = img.alt;
  lightbox.classList.add('active');
  document.body.classList.add('lightbox-open');
  lightboxClose.focus();
}

function closeLightbox() {
  lightbox.classList.remove('active');
  document.body.classList.remove('lightbox-open');
  if (lastFocused) lastFocused.focus();
}

document.querySelectorAll('.lightbox-trigger').forEach(img => {
  // Make each image reachable and usable from the keyboard
  img.tabIndex = 0;
  img.setAttribute('role', 'button');
  img.setAttribute('aria-label', `Enlarge image${img.alt ? ': ' + img.alt : ''}`);
  img.addEventListener('click', () => openLightbox(img));
  img.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openLightbox(img);
    }
  });
});

// Close on background click, close button, or Escape
lightbox.addEventListener('click', e => {
  if (e.target === lightbox) closeLightbox();
});

lightboxClose.addEventListener('click', e => {
  e.stopPropagation();
  closeLightbox();
});

document.addEventListener('keydown', e => {
  if (!lightbox.classList.contains('active')) return;
  if (e.key === 'Escape') closeLightbox();
  // Keep focus on the close button while open
  if (e.key === 'Tab') {
    e.preventDefault();
    lightboxClose.focus();
  }
});
