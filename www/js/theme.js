// Runs before the page draws so dark mode never flashes white.
(function () {
  const dark = matchMedia('(prefers-color-scheme: dark)');
  const get = () => { try { return localStorage.getItem('cod:theme') || 'auto'; } catch (_) { return 'auto'; } };
  const apply = () => {
    const t = get();
    document.documentElement.dataset.theme = t === 'auto' ? (dark.matches ? 'dark' : 'light') : t;
  };
  dark.addEventListener('change', apply);
  window.Theme = { get, set(t) { try { localStorage.setItem('cod:theme', t); } catch (_) { /* storage off */ } apply(); } };
  apply();
})();
