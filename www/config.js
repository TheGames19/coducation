// Where the account server is. Empty means the server that also serves this page
// (a page opened straight from a folder looks for it at http://localhost:8091).
// GitHub Pages can't run a server, so there it uses the one on Render (see render.yaml).
// A phone app needs the full address too.
window.COD_CONFIG = { api: location.hostname.endsWith('.github.io') ? 'https://coducation-api.onrender.com' : '' };
