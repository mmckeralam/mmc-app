/* Lets the portal page run outside Google: every google.script.run request goes to the Apps Script web app (doPost),
   with the same login token checks. No patient data is kept on GitHub – only these screens. */
(function () {
  function api(fn, args) {
    if (!window.MMC_API || /PASTE_YOUR/.test(window.MMC_API)) return Promise.reject(new Error('The app is not set up yet – put the web app URL in config.js.'));
    return fetch(window.MMC_API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ fn: fn, args: args }), redirect: 'follow' })
      .then(function (r) { if (!r.ok) throw new Error('NetworkError: HTTP ' + r.status); return r.json(); });
  }
  function runner(ok, fail) {
    return new Proxy({}, { get: function (_, k) {
      if (k === 'withSuccessHandler') return function (f) { return runner(f, fail); };
      if (k === 'withFailureHandler') return function (f) { return runner(ok, f); };
      if (k === 'withUserObject') return function () { return runner(ok, fail); };
      return function () {
        var a = [].slice.call(arguments), bad = function (m) { if (fail) fail(new Error(m)); };
        if (navigator.onLine === false) { setTimeout(function () { bad('NetworkError: no network'); }); return; }
        api(k, a).then(function (o) { if (o && o.ok) { if (ok) ok(o.r); } else bad(o ? o.e : 'Empty reply'); })
          .catch(function (e) { var m = String(e && e.message || e); bad(/set up yet/.test(m) ? m : (/NetworkError/.test(m) ? m : 'NetworkError: ' + m)); });
      };
    } });
  }
  window.google = { script: { get run() { return runner(null, null); },
    url: { getLocation: function (cb) { var p = {}; new URLSearchParams(location.search).forEach(function (v, k) { p[k] = v; }); cb({ parameter: p, parameters: {}, hash: location.hash.slice(1) }); } },
    host: { close: function () {}, setHeight: function () {} } } };
})();
