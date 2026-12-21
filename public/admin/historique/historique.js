/**
 * Change log for the product catalogue.
 *
 * Reads the commits that touched content/products from the GitHub API and
 * turns each one into "who, when, and which fields moved from what to what".
 * The repository is public, so reading needs no credentials at all; if the CMS
 * has already stored a token in this browser we reuse it, purely to get the
 * 5,000-requests-an-hour limit instead of 60. The token is never copied
 * anywhere and never sent to any host but api.github.com.
 */
(function () {
  var REPO = 'mortadhaechawech/El-Guichet';
  var PATH = 'content/products';
  var PAGE_SIZE = 15;
  var DETAIL_BUDGET = 15; // commits whose diff we expand per page

  var list = document.getElementById('list');
  var status = document.getElementById('status');
  var more = document.getElementById('more');
  var page = 1;

  /**
   * Sveltia stores its GitHub token in this origin's localStorage. The key name
   * is an implementation detail we must not depend on, so instead we look for a
   * value that is shaped like a GitHub token, in the raw string or inside a
   * JSON blob. Nothing is written back.
   */
  function findToken() {
    var pattern = /\b(gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,})\b/;
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var raw = localStorage.getItem(localStorage.key(i));
        if (typeof raw !== 'string') continue;
        var hit = raw.match(pattern);
        if (hit) return hit[1];
      }
    } catch (e) {
      /* storage blocked — carry on unauthenticated */
    }
    return null;
  }

  var token = findToken();

  function api(url) {
    var headers = { Accept: 'application/vnd.github+json' };
    if (token) headers.Authorization = 'Bearer ' + token;
    return fetch(url, { headers: headers }).then(function (r) {
      if (!r.ok) throw new Error('GitHub a répondu ' + r.status);
      return r.json();
    });
  }

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function when(iso) {
    var d = new Date(iso);
    return d.toLocaleString('fr-FR', {
      day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
    });
  }

  /**
   * Pull "key: value" pairs out of the removed and added lines of a unified
   * diff over pretty-printed JSON, then pair them by key. Keys that appear only
   * on one side are shown as an addition or a removal.
   */
  function fieldChanges(patch) {
    if (!patch) return [];
    var removed = {}, added = {}, order = [];
    patch.split('\n').forEach(function (line) {
      if (line.startsWith('+++') || line.startsWith('---')) return;
      var sign = line[0];
      if (sign !== '+' && sign !== '-') return;
      var m = line.slice(1).match(/^\s*"([^"]+)"\s*:\s*(.+?),?\s*$/);
      if (!m) return;
      var key = m[1], value = m[2];
      if (order.indexOf(key) === -1) order.push(key);
      (sign === '+' ? added : removed)[key] = value;
    });

    return order.map(function (key) {
      return { key: key, from: removed[key], to: added[key] };
    }).filter(function (c) {
      return c.from !== c.to;
    });
  }

  // The JSON keys are the field names the CMS writes; show them the way the
  // CMS labels them, so the history reads like the edit form.
  var LABELS = {
    name: 'nom', slug: 'identifiant d\u2019URL', category: 'catégorie',
    order: 'ordre d\u2019affichage', hidden: 'masqué', inStock: 'en stock',
    featured: 'mis en avant', badge: 'badge', icon: 'icône',
    accentColor: 'couleur d\u2019accent', image: 'image',
    activationMethod: 'méthode d\u2019activation', durationMonths: 'durée (mois)',
    priceTND: 'prix (DT)', oldPriceTND: 'ancien prix (DT)',
    fr: 'texte français', ar: 'texte arabe', en: 'texte anglais',
  };
  function label(key) {
    return '<code>' + esc(LABELS[key] || key) + '</code>';
  }

  function renderChange(c) {
    if (c.from === undefined) return '<li>' + label(c.key) + ' ajouté : <span class="new">' + esc(c.to) + '</span></li>';
    if (c.to === undefined) return '<li>' + label(c.key) + ' retiré (était <span class="old">' + esc(c.from) + '</span>)</li>';
    return '<li>' + label(c.key) + ' : <span class="old">' + esc(c.from) + '</span> → <span class="new">' + esc(c.to) + '</span></li>';
  }

  function renderCommit(commit, detail) {
    var li = document.createElement('li');
    var author = (commit.author && commit.author.login) || commit.commit.author.name || 'inconnu';
    var subject = commit.commit.message.split('\n')[0];

    var body = '<div class="subject">' + esc(subject) + '</div>' +
      '<div class="meta"><span>' + esc(author) + '</span><span>' + esc(when(commit.commit.author.date)) + '</span>' +
      '<a href="' + esc(commit.html_url) + '" target="_blank" rel="noopener noreferrer">voir sur GitHub</a></div>';

    if (detail) {
      var files = (detail.files || []).filter(function (f) { return f.filename.indexOf(PATH + '/') === 0; });
      files.forEach(function (f) {
        var product = f.filename.replace(PATH + '/', '').replace(/\.json$/, '');
        var changes = fieldChanges(f.patch);
        body += '<div class="changes-head" style="margin-top:8px;font-size:14px"><strong>' + esc(product) + '</strong>' +
          (f.status === 'added' ? ' — nouveau produit' : f.status === 'removed' ? ' — produit supprimé' : '') + '</div>';
        if (changes.length) {
          body += '<ul class="changes">' + changes.map(renderChange).join('') + '</ul>';
        } else if (f.status === 'modified') {
          body += '<p class="status" style="margin:4px 0 0">Modification trop grande pour être détaillée ici — voir sur GitHub.</p>';
        }
      });
    } else {
      body += '<p class="status" style="margin:6px 0 0">Détail non chargé (limite de requêtes GitHub atteinte).</p>';
    }

    li.innerHTML = body;
    return li;
  }

  function load() {
    more.hidden = true;
    status.textContent = 'Chargement…';
    var url = 'https://api.github.com/repos/' + REPO + '/commits?path=' + encodeURIComponent(PATH) +
      '&per_page=' + PAGE_SIZE + '&page=' + page;

    api(url)
      .then(function (commits) {
        if (!commits.length) {
          status.textContent = page === 1
            ? 'Aucune modification de produit pour l\u2019instant.'
            : 'Fin de l\u2019historique.';
          return;
        }
        status.textContent = token
          ? 'Connecté avec le jeton du CMS.'
          : 'Lecture anonyme (60 requêtes par heure).';

        // Fetch the per-commit diffs in parallel, but never more than the budget.
        var details = commits.slice(0, DETAIL_BUDGET).map(function (c) {
          return api('https://api.github.com/repos/' + REPO + '/commits/' + c.sha).catch(function () { return null; });
        });

        return Promise.all(details).then(function (resolved) {
          commits.forEach(function (c, i) {
            list.appendChild(renderCommit(c, resolved[i] || null));
          });
          page += 1;
          more.hidden = commits.length < PAGE_SIZE;
        });
      })
      .catch(function (err) {
        status.textContent = 'Impossible de lire l\u2019historique : ' + err.message +
          (token ? '' : ' — connectez-vous dans Produits pour lever la limite.');
      });
  }

  more.addEventListener('click', load);
  load();
})();
