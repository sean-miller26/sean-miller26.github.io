// Light/dark toggle. Follows the device setting until the visitor picks a theme;
// their pick is remembered. Choosing the theme that matches the device again
// clears the saved pick, so the site goes back to following the device.
(function () {
  const root = document.documentElement;
  const system = window.matchMedia('(prefers-color-scheme: dark)');
  const systemTheme = () => (system.matches ? 'dark' : 'light');

  function saved() {
    try { return localStorage.getItem('theme'); } catch (e) { return null; }
  }
  function save(value) {
    try {
      if (value) localStorage.setItem('theme', value);
      else localStorage.removeItem('theme');
    } catch (e) { /* storage unavailable: the choice lasts for this page only */ }
  }

  function apply(theme) {
    root.dataset.theme = theme;
    document.querySelectorAll('.theme-toggle').forEach(btn => {
      const next = theme === 'dark' ? 'light' : 'dark';
      btn.setAttribute('aria-label', `Switch to ${next} mode`);
      btn.title = `Switch to ${next} mode`;
    });
  }

  document.querySelectorAll('.theme-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      save(next === systemTheme() ? null : next);
      apply(next);
    });
  });

  // If the visitor hasn't picked a theme, keep following the device as it changes
  system.addEventListener('change', () => {
    if (!saved()) apply(systemTheme());
  });

  apply(root.dataset.theme || systemTheme());
})();
