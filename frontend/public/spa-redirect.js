// GitHub Pages SPA redirect: restores the deep-link path saved by 404.html.
// Kept as an external file so the production Content-Security-Policy can
// allow scripts from 'self' without 'unsafe-inline' or a brittle hash
// (CRA minifies inline scripts in the production HTML).
(function () {
  var redirect = sessionStorage.redirect;
  delete sessionStorage.redirect;
  if (redirect && redirect !== location.href) {
    history.replaceState(null, null, redirect);
  }
})();
