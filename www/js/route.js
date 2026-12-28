// Page addresses. On a website they are real ones, like /games or /unit/loops (GitHub Pages puts
// /Coducation in front). Opened straight from a folder there is no server, so they go after a #.
const Route = (() => {
  const web = location.protocol.startsWith('http'), root = window.COD_ROOT || '/', fns = [];
  const get = () => { if (!web) return location.hash.slice(1); try { return decodeURIComponent(location.pathname.slice(root.length)).replace(/\/+$/, ''); } catch (_) { return ''; } };
  const changed = () => fns.forEach(f => f());
  const swap = to => history.replaceState(null, '', web ? root + to : '#' + to);
  /** Goes to a page. Whoever asked finishes first, then the page changes. */
  function go(to) { if (get() === to) return; if (web) { history.pushState(null, '', root + to); queueMicrotask(changed); } else location.hash = to; }
  addEventListener(web ? 'popstate' : 'hashchange', changed);
  // Two ways in from outside: 404.html passes the page on as ?/games, and older links look like #games.
  const from = web && (location.search.startsWith('?/') ? location.search.slice(2) : /^#[a-z]/.test(location.hash) ? location.hash.slice(1) : '');
  if (from) swap(from.replace(/^\/+/, '').replace(/^index\.html$/, '') + (location.search.startsWith('?/') ? location.hash : '')); // a share link keeps its project after the #
  return { web, root, get, go, swap, onChange: f => fns.push(f) };
})();
