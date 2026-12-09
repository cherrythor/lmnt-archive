/* Shared helpers: load the records and describe them. */
window.LMNT = window.LMNT || {};

(function (L) {
  L.esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };

  // "2026-11-28" > "2026-11" > "2026" > "2024/25" all sort by their first 10 chars.
  L.sortKey = function (date) {
    var d = String(date || '');
    var m = d.match(/^(\d{4})(?:\/(\d{2}))?(?:-(\d{2}))?(?:-(\d{2}))?/);
    if (!m) return '0000';
    if (m[2]) return '20' + m[2] + '-00-00'; // season 2024/25 counts as 2025
    return m[1] + '-' + (m[3] || '00') + '-' + (m[4] || '00');
  };
  L.year = function (date) {
    var k = L.sortKey(date);
    return k.slice(0, 4);
  };
  L.newestFirst = function (a, b) {
    var ka = L.sortKey(a.date), kb = L.sortKey(b.date);
    if (ka !== kb) return ka < kb ? 1 : -1;
    return a.code < b.code ? 1 : -1;
  };

  L.awardOf = function (r) {
    var list = L.config.awards;
    for (var i = 0; i < list.length; i++) if (list[i].match.test(r.source)) return list[i];
    return null;
  };

  // "Red Dot 2026 · Brand Design"
  L.awardLine = function (r) {
    var a = L.awardOf(r);
    var title = String(r.title);
    var cat = title.indexOf('–') > -1 ? title.split('–').slice(1).join('–').trim() : '';
    if (a && (a.key === 'sema' || a.key === 'nca')) cat = '';
    var level = r.note && !/Winner/.test(r.note) && !/최장순/.test(r.note) ? ' ' + r.note : '';
    var yr = r.date.indexOf('/') > -1 ? r.date.slice(0, 7) : L.year(r.date);
    return (a ? a.short : r.source) + level + ' ' + yr + (cat ? ' · ' + cat : '');
  };

  L.projectName = function (r) {
    return L.config.hallNames[r.code] || r.project || r.title;
  };

  L.load = function () {
    return fetch('data/records.json', { cache: 'no-cache' })
      .then(function (res) { return res.json(); })
      .then(function (json) {
        var f = json.fields;
        var recs = json.records.map(function (row) {
          var o = {};
          f.forEach(function (k, i) { o[k] = row[i]; });
          o.img = L.config.images[o.code] || '';
          return o;
        });
        L.updated = json.updated;
        L.records = recs;
        return recs;
      });
  };

  // Lock page scroll while a modal is open and give focus back afterwards.
  // Small app-icon of an award, for thumbnails.
  L.awardBadge = function (r) {
    var a = L.awardOf(r); if (!a || !a.icon) return '';
    var ic = a.icon;
    var inner = ic.logo
      ? '<img src="' + L.esc(ic.logo) + '" alt="" style="object-fit:' + ic.fit + '">'
      : '<span class="letter" style="color:' + ic.ink + '">' + L.esc(ic.letter) + '</span>';
    var pad = ic.pad ? Math.round(ic.pad * 0.24) : 0;
    return '<span class="award-badge" title="' + L.esc(a.name) + '" style="background:' + ic.tile + ';padding:' + pad + 'px">' + inner + '<span class="sr">' + L.esc(a.name) + '</span></span>';
  };
  L.openModal = function (modal, opener) {
    modal._opener = opener || document.activeElement;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('has-modal');
    var close = modal.querySelector('.modal-close');
    if (close) close.focus();
  };
  L.closeModal = function (modal) {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('has-modal');
    if (modal._opener && modal._opener.focus) modal._opener.focus();
  };
})(window.LMNT);
