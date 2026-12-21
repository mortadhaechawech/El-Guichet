// The Umami share link is public-by-design: it is a read-only dashboard and it
// carries no token for the account. It is hardcoded in this page at the owner's
// request so the dashboard opens with no setup step.
//
// Be aware of the trade-off: /admin is reachable by anyone who knows the URL
// (it is noindex, not password-protected), so anyone who finds /admin/stats/
// can read the traffic figures. Nobody can change anything with it, and it
// gives no access to GitHub or to the site. To revoke it, turn sharing off in
// Umami (Settings -> Websites -> elGuichet -> Edit -> Share URL); a new link is
// generated and this page then needs the new one.
(function () {
  var frame = document.getElementById('frame');
  var blocked = document.getElementById('blocked');
  if (!frame || !blocked) return;

  // There is no reliable way to detect a frame refused by the far end, so just
  // surface the way out after a few seconds if nothing has loaded.
  var loaded = false;
  frame.addEventListener('load', function () { loaded = true; }, { once: true });
  setTimeout(function () { if (!loaded) blocked.hidden = false; }, 6000);
})();
