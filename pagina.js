// Pone primero lo que sirve en el equipo de quien visita, y enlaza siempre la última versión publicada.
(function () {
  var REPO = 'willia77-ops/patholab-actualizaciones';
  var $ = function (id) { return document.getElementById(id); };
  var ua = navigator.userAgent;
  var ipad = /iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  var eq = /Android/.test(ua) ? 'android' : /iPhone|iPod/.test(ua) || ipad ? 'apple' : /Windows/.test(ua) ? 'windows' : '';
  var p = $('principal'); var s = $('segundo');
  function poner(a, texto, href) { a.textContent = texto; a.href = href; }
  function bajar(id) { return $(id).href; }
  function principal() {
    if (eq === 'windows') { poner(p, 'Descargar para Windows', bajar('bajar-exe')); poner(s, 'Iniciar sesión sin instalar', 'app/'); }
    else if (eq === 'android') { poner(p, 'Descargar para Android', bajar('bajar-apk')); poner(s, 'Iniciar sesión sin instalar', 'app/'); }
    else if (eq === 'apple') { poner(p, ipad ? 'Abrir en este iPad' : 'Abrir en este iPhone', 'app/'); poner(s, 'Otros equipos', '#equipos'); }
  }
  principal();
  function dato(id, r, a) {
    $('bajar-' + id).href = a.browser_download_url;
    $('dato-' + id).textContent = 'Versión ' + String(r.tag_name).replace(/^v/i, '') + ', ' + Math.round(a.size / 1048576) + ' MB';
  }
  fetch('https://api.github.com/repos/' + REPO + '/releases?per_page=15', { headers: { Accept: 'application/vnd.github+json' } })
    .then(function (r) { return r.ok ? r.json() : []; })
    .then(function (l) {
      l = l.filter(function (r) { return !r.draft && !r.prerelease; });
      [['exe', /\.exe$/i], ['apk', /\.apk$/i]].forEach(function (x) {
        for (var i = 0; i < l.length; i++) {
          var a = (l[i].assets || []).filter(function (f) { return x[1].test(f.name) && f.browser_download_url.indexOf('https://github.com/' + REPO + '/') === 0; })[0];
          if (a) { dato(x[0], l[i], a); return; }
        }
      });
      principal();
    }).catch(function () { /* sin respuesta: los botones llevan a la página de la última versión */ });
})();
