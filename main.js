// Home page behaviour.

// Email link: copy the address to the clipboard instead of opening a mail app.
// Falls back to the normal mailto link if the clipboard isn't available.
document.querySelectorAll('.copy-email').forEach(link => {
  const label = link.querySelector('.copy-email-label');
  const status = document.getElementById('copy-status');
  const original = label.textContent;
  let timer;

  link.addEventListener('click', async e => {
    if (!navigator.clipboard) return; // let mailto: open as usual
    e.preventDefault();
    try {
      await navigator.clipboard.writeText(link.dataset.email);
      label.textContent = 'Copied to clipboard';
      link.classList.add('copied');
      if (status) status.textContent = 'Email address copied to clipboard';
      clearTimeout(timer);
      timer = setTimeout(() => {
        label.textContent = original;
        link.classList.remove('copied');
        if (status) status.textContent = '';
      }, 2000);
    } catch {
      window.location.href = link.href;
    }
  });
});
