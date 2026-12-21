// The share URL is deliberately NOT stored in the repo: /admin is reachable by
// anyone who knows the address, and an Umami share link grants read access to
// the statistics to whoever holds it. It lives in this browser only.
(function () {
  var KEY = 'elguichet.umami.share';
  var setup = document.getElementById('setup');
  var viewer = document.getElementById('viewer');
  var frame = document.getElementById('frame');
  var open = document.getElementById('open');
  var input = document.getElementById('url');
  var blocked = document.getElementById('blocked');

  function show(url) {
    if (!url) { setup.hidden = false; viewer.hidden = true; return; }
    setup.hidden = true; viewer.hidden = false;
    open.href = url;
    frame.src = url;
    // There is no reliable way to detect a frame refused by the far end, so
    // just offer the way out after a few seconds if nothing has loaded.
    var loaded = false;
    frame.addEventListener('load', function () { loaded = true; }, { once: true });
    setTimeout(function () { if (!loaded) blocked.hidden = false; }, 6000);
  }

  function valid(url) {
    try { var u = new URL(url); return u.protocol === 'https:'; } catch (e) { return false; }
  }

  document.getElementById('save').addEventListener('click', function () {
    var url = input.value.trim();
    if (!valid(url)) { alert('Entrez une adresse https:// valide.'); return; }
    localStorage.setItem(KEY, url);
    show(url);
  });

  document.getElementById('change').addEventListener('click', function () {
    localStorage.removeItem(KEY);
    input.value = '';
    show(null);
  });

  show(localStorage.getItem(KEY));
})();
