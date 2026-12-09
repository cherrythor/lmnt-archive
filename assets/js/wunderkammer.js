/* Wunderkammer: every room but Awards, plus the full list of records, on one page.
   ?room=press opens a room; no room (or ?room=all) shows the whole catalogue as a table. */
(function (L) {
  var esc = L.esc;
  var STEP = 12;

  L.load().then(function (recs) {
    recs = recs.slice().sort(L.newestFirst);
    var rooms = L.config.rooms.filter(function (r) { return r.key; });
    var tabs = [{ key: 'all', name: 'All', test: function () { return true; } }].concat(rooms);

    var tabsEl = document.getElementById('wk-tabs');
    var q = document.getElementById('q');
    var countEl = document.getElementById('cat-count');
    var cards = document.getElementById('wk-cards');
    var table = document.getElementById('wk-table');
    var body = document.getElementById('cat-body');
    var moreBtn = document.getElementById('cat-more');

    var params = new URLSearchParams(location.search);
    var cur = tabs.filter(function (t) { return t.key === params.get('room'); })[0] || tabs[0];
    var limit = STEP;

    tabsEl.innerHTML = tabs.map(function (t) {
      var n = recs.filter(t.test).length;
      return '<button class="chip" role="tab" data-key="' + t.key + '">' + esc(t.name) + ' <span class="chip-n">' + n + '</span></button>';
    }).join('');

    function card(r) {
      var a = L.awardOf(r);
      var pic = r.img
        ? '<img src="' + esc(r.img) + '" alt="" loading="lazy">'
        : '<div class="text-tile wk-tile"><span>' + esc(r.source) + '</span></div>';
      var t = r.link ? '<a href="' + esc(r.link) + '" target="_blank" rel="noopener">' + esc(r.title) + '</a>' : esc(r.title);
      var media = pic + (a ? L.awardBadge(r) : '');
      // The picture opens the link too, not just the title.
      media = r.link ? '<a class="work-media" href="' + esc(r.link) + '" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true">' + media + '</a>' : '<div class="work-media">' + media + '</div>';
      return '<div class="work">' + media +
        '<div class="work-title">' + t + '</div><div class="work-sub">' + esc(r.source) + ' · ' + esc(r.date) + '</div></div>';
    }
    function row(r) {
      var title = r.link ? '<a href="' + esc(r.link) + '" target="_blank" rel="noopener">' + esc(r.title) + '</a>' : esc(r.title);
      return '<tr><td class="c-muted" style="color:var(--ink)">' + esc(r.type) + '</td>' +
        '<td class="c-muted">' + esc(r.scope) + '</td><td class="c-muted">' + esc(r.date) + '</td>' +
        '<td class="c-title">' + title + '</td><td class="c-src">' + esc(r.source) + '</td></tr>';
    }

    function render() {
      tabsEl.querySelectorAll('button').forEach(function (b) {
        var on = b.getAttribute('data-key') === cur.key;
        b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      var inRoom = recs.filter(cur.test);
      var out = inRoom.filter(function (r) { return L.matches(r, q.value); });
      countEl.textContent = (q.value.trim() ? out.length + ' of ' + inRoom.length : inRoom.length) + ' records';
      var shown = out.slice(0, limit);
      moreBtn.hidden = out.length <= limit;
      moreBtn.lastChild.textContent = 'Show more · ' + (out.length - limit);
      var isAll = cur.key === 'all';
      cards.hidden = isAll; table.hidden = !isAll;
      if (isAll) body.innerHTML = shown.map(row).join('') || '<tr><td colspan="5" class="cat-empty">맞는 기록이 없어요.</td></tr>';
      else cards.innerHTML = shown.map(card).join('') || '<p class="cat-empty">맞는 기록이 없어요.</p>';
    }

    tabsEl.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      cur = tabs.filter(function (t) { return t.key === b.getAttribute('data-key'); })[0];
      limit = STEP;
      history.replaceState(null, '', cur.key === 'all' ? 'wunderkammer.html' : '?room=' + cur.key);
      render();
    });
    q.addEventListener('input', function () { limit = STEP; render(); });
    moreBtn.addEventListener('click', function () { limit += STEP * 2; render(); });
    render();
  });
})(window.LMNT);
