/* Version B (desk.html): the Design Desk layout.
   Left: every record as a card, newest first, with room chips. A card opens its record on the right.
   Right: the archive ring, the awards hall and the by-award cards (the last two come from main.js).
   "Show all records" opens a full view with Grid / List. */
(function (L) {
  var esc = L.esc;
  var STEP = 14;

  // Date and Seoul time under the logo, the same clock as Design Desk.
  function tick() {
    var now = new Date();
    document.getElementById('dk-count').innerHTML =
      new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Seoul', weekday: 'long', month: 'long', day: 'numeric' }).format(now) +
      '<br>Seoul, ' + new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Seoul', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).format(now);
  }
  tick(); setInterval(tick, 1000);

  L.load().then(function (recs) {
    recs = recs.slice().sort(L.newestFirst);
    var rooms = L.config.rooms;
    var roomOf = function (r) { return rooms.filter(function (rm) { return rm.test(r); })[0]; };

    /* ---------- new records: badge on "Show all records" and a dot on the card, like Design Desk ----------
       New = dated within the last 30 days and not opened yet in this browser. */
    var byCode = {}; recs.forEach(function (r) { byCode[r.code] = r; });
    var READ_KEY = 'lmnt-archive-read', read = {};
    try { read = JSON.parse(localStorage.getItem(READ_KEY) || '{}'); } catch (e) {}
    var today = new Date();
    function isRecent(r) {
      var m = String(r.date || '').match(/^(\d{4})-(\d{2})(?:-(\d{2}))?$/); if (!m) return false;
      var d = new Date(+m[1], +m[2] - 1, m[3] ? +m[3] : 28);
      return (today - d) / 864e5 <= 30;
    }
    function isNew(r) { return isRecent(r) && !read[r.code]; }
    function markRead(code) { read[code] = 1; try { localStorage.setItem(READ_KEY, JSON.stringify(read)); } catch (e) {} updateBadge(); }
    var showAllBtn = document.getElementById('dk-all'), badge = document.createElement('span');
    badge.className = 'dk-badge'; showAllBtn.appendChild(badge);
    function updateBadge() {
      var n = recs.filter(isNew).length;
      badge.textContent = n; badge.hidden = !n; showAllBtn.title = n ? n + ' new record' + (n > 1 ? 's' : '') : '';
      document.querySelectorAll('.dk-card[data-code]').forEach(function (c) { var r = byCode[c.getAttribute('data-code')]; c.classList.toggle('is-new', !!r && isNew(r)); });
    }

    /* Awards (and records with no link) open on the right; every other record goes straight to its own link. */
    function isOwnPage(r) { return r.type === '어워드' || !r.link; }
    function openLink(r) {
      return isOwnPage(r) ? 'href="#r=' + esc(r.code) + '"' : 'href="' + esc(r.link) + '" target="_blank" rel="noopener"';
    }
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a[target="_blank"][data-code]'); if (a) markRead(a.getAttribute('data-code'));
    });

    /* ---------- left: room chips + cards ---------- */
    var chips = document.getElementById('dk-rooms');
    var cardsEl = document.getElementById('dk-cards');
    var curRoom = null, limit = STEP;
    chips.innerHTML = '<button class="dk-chip" data-room="" aria-pressed="true">All <span>' + recs.length + '</span></button>' +
      rooms.map(function (rm) {
        var n = recs.filter(rm.test).length;
        return '<button class="dk-chip" data-room="' + esc(rm.name) + '" aria-pressed="false">' + esc(rm.name) + ' <span>' + n + '</span></button>';
      }).join('');

    function thumb(r) {
      return r.img ? '<img src="' + esc(r.img) + '" alt="" loading="lazy">' : L.placeholder();
    }
    function drawCards() {
      var list = curRoom ? recs.filter(curRoom.test) : recs;
      cardsEl.innerHTML = list.slice(0, limit).map(function (r) {
        var rm = roomOf(r);
        return '<a class="dk-card" ' + openLink(r) + ' data-code="' + esc(r.code) + '">' +
          '<span class="dk-card-img' + (r.grain ? ' grain' : '') + '">' + thumb(r) + '</span>' +
          '<span class="dk-card-body"><span class="dk-meta">' + esc(rm ? rm.name : r.type) + ' · ' + esc(r.date) + '</span>' +
          '<span class="dk-card-title">' + esc(r.title) + '</span><span class="dk-meta">' + esc(r.source) + '</span></span></a>';
      }).join('') + (list.length > limit ? '<button class="dk-card dk-more" id="dk-more">Show more · ' + (list.length - limit) + '</button>' : '');
      var more = document.getElementById('dk-more');
      if (more) more.addEventListener('click', function () { limit += STEP * 2; drawCards(); });
      markActive(); updateBadge();
    }
    function setRoom(name) {
      curRoom = rooms.filter(function (rm) { return rm.name === name; })[0] || null;
      limit = STEP;
      chips.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-room') === (curRoom ? curRoom.name : '') ? 'true' : 'false'); });
      drawCards();
    }
    chips.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) setRoom(b.getAttribute('data-room')); });
    drawCards();

    /* ---------- right: record detail ---------- */
    var home = document.getElementById('dk-home'), detail = document.getElementById('dk-detail');
    function markActive() {
      var code = (location.hash.match(/^#r=(.+)$/) || [])[1];
      cardsEl.querySelectorAll('.dk-card[data-code]').forEach(function (c) { c.classList.toggle('is-active', c.getAttribute('data-code') === code); });
    }
    function showRecord(code) {
      var r = recs.filter(function (x) { return x.code === code; })[0];
      if (!r) { detail.hidden = true; home.hidden = false; markActive(); return; }
      markRead(r.code);
      var rm = roomOf(r);
      var intro = (L.config.intros || {})[r.code] || '';
      var related = r.project ? recs.filter(function (x) { return x !== r && x.project && (x.project.indexOf(r.project) > -1 || r.project.indexOf(x.project) > -1); }) : [];
      detail.innerHTML =
        '<a class="dk-pill dk-back" href="#">← Back</a>' +
        '<article class="dk-panel dk-rec">' +
          (r.img ? '<div class="dk-rec-img' + (r.grain ? ' grain' : '') + '">' + '<img src="' + esc(r.img) + '" alt="">' + L.awardBadge(r) + '</div>' : '') +
          '<div class="dk-rec-text">' +
            '<p class="dk-mute dk-small">' + esc(rm ? rm.name : r.type) + '</p>' +
            '<h1>' + esc(r.title) + '</h1>' +
            (intro ? '<p class="dk-intro">' + esc(intro) + '</p>' : '') +
            '<dl class="dk-facts"><div><dt>' + (r.type === '저서' ? 'Publisher' : 'Source') + '</dt><dd>' + esc(r.source) + '</dd></div><div><dt>Date</dt><dd>' + esc(r.date) + '</dd></div>' +
              (r.project ? '<div><dt>Project</dt><dd>' + esc(r.project) + '</dd></div>' : '') +
              '<div><dt>Scope</dt><dd>' + esc(r.scope) + '</dd></div></dl>' +
            (r.link ? '<a class="dk-pill dk-pill--white" href="' + esc(r.link) + '" target="_blank" rel="noopener">Open site ↗</a>' : (intro ? '' : '<p class="dk-mute dk-small">링크 없음</p>')) +
          '</div>' +
        '</article>' +
        (related.length ? '<section class="dk-panel dk-rel"><p class="dk-mute dk-small">Related records</p>' + related.map(function (x) {
          return '<a class="dk-rel-row" href="#r=' + esc(x.code) + '"><span>' + esc(x.title) + '</span><span class="dk-mute">' + esc(x.source) + ' · ' + esc(x.date) + '</span></a>';
        }).join('') + '</section>' : '');
      home.hidden = true; detail.hidden = false;
      window.scrollTo({ top: 0 });
      markActive();
    }
    function route() {
      var h = location.hash, m = h.match(/^#r=(.+)$/);
      if (m) showRecord(decodeURIComponent(m[1]));
      else { detail.hidden = true; home.hidden = false; markActive(); }
      if (h === '#all') { history.replaceState(null, '', location.pathname); openAll(); }
    }
    window.addEventListener('hashchange', route);

    /* ---------- right: awards cards ----------
       Switch off (default): one card per win, newest first.
       Switch on: one card per award (newest award first) with every winning project listed under it. */
    buildWins(recs);

    /* Phones: two tabs under the archive, like PORTO ROCHA's About us / Studio updates. */
    function setMobileTab(m) {
      document.body.classList.toggle('m-awards', m === 'awards');
      document.body.classList.toggle('m-records', m === 'records');
      document.querySelectorAll('.dk-mtab').forEach(function (x) { x.setAttribute('aria-selected', x.getAttribute('data-m') === m ? 'true' : 'false'); });
    }
    document.querySelectorAll('.dk-mtab').forEach(function (b) {
      b.addEventListener('click', function () { setMobileTab(b.getAttribute('data-m')); });
    });
    var isPhone = window.matchMedia('(max-width: 900px)');
    // A room picked on the archive ring: on phones, switch to All records and bring the list into view.
    function pickRoom(name) {
      setRoom(name);
      if (isPhone.matches) {
        setMobileTab('records');
        var tabs = document.querySelector('.dk-mtabs');
        if (tabs) window.scrollTo({ top: tabs.getBoundingClientRect().top + window.scrollY - 8, behavior: 'smooth' });
      } else {
        document.getElementById('dk-nav').scrollTo({ top: 0, behavior: 'smooth' });
      }
    }

    /* ---------- right: the archive ring ---------- */
    buildRing(recs, rooms, pickRoom);

    /* ---------- all records: Grid / List ---------- */
    var allView = document.getElementById('dk-allview');
    var q = document.getElementById('dk-q'), grid = document.getElementById('dk-grid'), listEl = document.getElementById('dk-list'), modeEl = document.getElementById('dk-mode');
    var filters = document.getElementById('dk-filters');
    var mode = 'grid', fRoom = null;
    filters.innerHTML = '<button class="dk-chip" data-room="" aria-pressed="true">All</button>' + rooms.map(function (rm) {
      return '<button class="dk-chip" data-room="' + esc(rm.name) + '" aria-pressed="false">' + esc(rm.name) + '</button>';
    }).join('');
    // In the full view a record opens its own link (article, award page) in a new tab; only records without one open on the right.
    function openAttrs(r) {
      return openLink(r) + (isOwnPage(r) ? ' data-close-all' : '');
    }
    function drawAll() {
      var out = recs.filter(function (r) { return (!fRoom || fRoom.test(r)) && L.matches(r, q.value); });
      grid.hidden = mode !== 'grid'; listEl.hidden = mode !== 'list';
      if (mode === 'grid') grid.innerHTML = out.map(function (r) {
        return '<a class="dk-tile" ' + openAttrs(r) + '>' +
          '<span class="dk-tile-img' + (r.grain ? ' grain' : '') + '">' + (r.img ? '<img src="' + esc(r.img) + '" alt="" loading="lazy">' : L.placeholder()) + '</span>' +
          '<span class="dk-tile-cap"><span>' + esc(r.title) + '</span><span class="dk-mute">' + esc(r.source) + ' · ' + esc(r.date) + '</span></span></a>';
      }).join('') || '<p class="dk-mute">맞는 기록이 없어요.</p>';
      else listEl.innerHTML = out.map(function (r) {
        var rm = roomOf(r);
        return '<a class="dk-lrow" ' + openAttrs(r) + '>' +
          '<span class="dk-l-room">' + esc(rm ? rm.name : r.type) + '</span><span class="dk-l-title">' + esc(r.title) + '</span>' +
          '<span class="dk-l-src">' + esc(r.source) + '</span><span class="dk-l-date">' + esc(r.date) + '</span></a>';
      }).join('') || '<p class="dk-mute">맞는 기록이 없어요.</p>';
    }
    L.openSearch = openAll;  // '/' opens the full view with its search box
    function openAll() { allView.hidden = false; document.body.classList.add('has-modal'); drawAll(); setTimeout(function () { q.focus(); }, 30); }
    function closeAll() { allView.hidden = true; document.body.classList.remove('has-modal'); }
    document.getElementById('dk-all').addEventListener('click', openAll);
    document.getElementById('dk-close').addEventListener('click', closeAll);
    allView.addEventListener('click', function (e) { if (e.target.closest('[data-close-all]')) closeAll(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !allView.hidden) closeAll(); });
    q.addEventListener('input', drawAll);
    filters.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      fRoom = rooms.filter(function (rm) { return rm.name === b.getAttribute('data-room'); })[0] || null;
      filters.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      drawAll();
    });
    modeEl.addEventListener('change', function () { mode = modeEl.checked ? 'list' : 'grid'; drawAll(); });
    route();
  });

  function buildWins(recs) {
    var grid = document.getElementById('dk-wins'), toggle = document.getElementById('dk-wins-toggle');
    var wins = recs.filter(function (r) { return r.type === '어워드'; });   // already newest first
    function icon(a) {
      var ic = a.icon || {};
      var inner = ic.logo ? '<img src="' + esc(ic.logo) + '" alt="" style="object-fit:' + ic.fit + '">' : '<span class="letter" style="color:' + ic.ink + '">' + esc(ic.letter) + '</span>';
      return '<span class="dk-win-icon" style="background:' + ic.tile + ';padding:' + Math.round((ic.pad || 0) * 0.1) + 'px">' + inner + '</span>';
    }
    function pic(r) { return r && r.img ? '<img src="' + esc(r.img) + '" alt="" loading="lazy">' : L.placeholder(); }
    function linkOpen(r, inner) { return r.link ? '<a href="' + esc(r.link) + '" target="_blank" rel="noopener">' + inner + '</a>' : inner; }
    // One card each, like PORTO ROCHA's news cards: picture on top, then a grey line, a title and grey text.
    function card(img, meta, title, text) {
      return '<article class="dk-win">' + (img ? '<div class="dk-win-img">' + img + '</div>' : '') +
        '<p class="dk-win-meta">' + meta + '</p><h3 class="dk-win-title">' + title + '</h3>' + (text ? '<div class="dk-win-text">' + text + '</div>' : '') + '</article>';
    }
    function byAward() {
      var fams = L.config.awards.map(function (a) {
        return { a: a, list: wins.filter(function (r) { return a.match.test(r.source); }) };
      }).filter(function (f) { return f.list.length; });
      // Most wins first; a tie goes to the award won most recently.
      fams.sort(function (x, y) {
        if (y.list.length !== x.list.length) return y.list.length - x.list.length;
        return L.sortKey(x.list[0].date) < L.sortKey(y.list[0].date) ? 1 : -1;
      });
      return fams.map(function (f) {
        var lead = f.list.filter(function (r) { return r.img; })[0];
        return card(lead ? linkOpen(lead, pic(lead)) : '',
          icon(f.a) + esc(f.a.eyebrow || '') ,
          esc(f.a.name) + ' <span class="room-count">' + f.list.length + '</span>',
          f.list.map(function (r) {
            return '<p>' + linkOpen(r, esc(L.projectName(r))) + ' · ' + esc(L.awardLine(r).split(' · ')[0]) + '</p>';
          }).join(''));
      }).join('');
    }
    function latest() {
      return wins.map(function (r) {
        var a = L.awardOf(r) || {};
        var line = L.awardLine(r).split(' · ');
        var intro = (L.config.intros || {})[r.code];
        // PORTO ROCHA news card: award and category on the grey line, the project as title, a short summary below.
        return card(linkOpen(r, pic(r)), icon(a) + esc(line[0]) + (line[1] ? ' · ' + esc(line[1]) : ''), linkOpen(r, esc(L.projectName(r))),
          intro ? '<p>' + esc(intro) + '</p>' : '');
      }).join('');
    }
    function draw() {
      grid.innerHTML = toggle.checked ? byAward() : latest();
      toggle.title = toggle.checked ? 'By award' : 'Latest';
    }
    toggle.addEventListener('change', draw);
    draw();
  }

  /* The ring: every record as a tile, gathered by room around a circle, turning slowly.
     Hovering a room brings it forward; clicking it filters the list on the left. */
  function buildRing(recs, rooms, onRoom) {
    var box = document.getElementById('dk-ring');
    var seed = 7; function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    var tiles = [], labels = [];
    var arc = (Math.PI * 2 / rooms.length) * 0.8;
    rooms.forEach(function (rm, ri) {
      var mine = recs.filter(rm.test);
      var n = Math.max(mine.length, 16);
      var ang = -Math.PI / 2 + ri * (Math.PI * 2 / rooms.length);
      for (var i = 0; i < n; i++) {
        var r = mine[i];
        var el = document.createElement('div');
        el.className = 'dk-tile-dot' + (r && r.img ? ' has-img' : '') + (r ? '' : ' is-faint');
        if (r && r.img) el.innerHTML = '<img src="' + L.esc(r.img) + '" alt="" loading="lazy">';
        box.appendChild(el);
        tiles.push({ el: el, room: ri, a: ang + (rnd() - 0.5) * arc, rr: 0.82 + rnd() * 0.36, s: 0.6 + rnd() * 0.8 });
      }
      var lab = document.createElement('button');
      lab.className = 'dk-room';
      lab.innerHTML = '<span class="dk-room-name">' + L.esc(rm.name) + ' <span class="room-count">' + mine.length + '</span></span><span class="dk-mute">' + L.esc(rm.en || '') + '</span>';
      lab.addEventListener('click', function () {
        onRoom(rm.name);
      });
      lab.addEventListener('mouseenter', function () { focus = ri; });
      lab.addEventListener('mouseleave', function () { focus = null; });
      box.appendChild(lab);
      labels.push({ el: lab, a: ang });
    });
    for (var k = 0; k < 40; k++) {
      var el = document.createElement('div'); el.className = 'dk-tile-dot is-faint';
      box.appendChild(el);
      tiles.push({ el: el, room: -1, a: rnd() * Math.PI * 2, rr: 0.2 + rnd() * 0.5, s: 0.4 + rnd() * 0.5 });
    }
    var focus = null, rot = 0;
    box.addEventListener('mousemove', function (e) {
      var b = box.getBoundingClientRect(), x = e.clientX - b.left - b.width / 2, y = e.clientY - b.top - b.height / 2;
      var d = Math.hypot(x / (b.width * 0.3), y / (b.height * 0.3));
      if (d < 0.6 || d > 1.5) { if (!e.target.closest('.dk-room')) focus = null; return; }
      var a = Math.atan2(y, x) - rot + Math.PI / 2;
      a = ((a % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      focus = Math.round(a / (Math.PI * 2 / rooms.length)) % rooms.length;
    });
    box.addEventListener('mouseleave', function () { focus = null; });
    var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function frame() {
      var W = box.clientWidth, H = box.clientHeight, narrow = W < 520, R = Math.min(W, H) * (narrow ? 0.25 : 0.32), unit = Math.max(7, Math.min(W, H) / 34);
      if (!still) rot += 0.0006;
      tiles.forEach(function (t) {
        var a = t.a + rot, x = W / 2 + Math.cos(a) * R * t.rr, y = H / 2 + Math.sin(a) * R * t.rr * 0.92, sz = unit * t.s;
        t.el.style.transform = 'translate(' + (x - sz / 2).toFixed(1) + 'px,' + (y - sz / 2).toFixed(1) + 'px)';
        t.el.style.width = t.el.style.height = sz.toFixed(1) + 'px';
        t.el.style.opacity = focus == null ? '' : (t.room === focus ? '1' : '0.15');
      });
      labels.forEach(function (l, i) {
        var a = l.a + rot, x = W / 2 + Math.cos(a) * R * (narrow ? 1.5 : 1.45), y = H / 2 + Math.sin(a) * R * (narrow ? 1.6 : 1.32);
        var hw = (l.el.offsetWidth || 120) / 2 + 4; x = Math.max(hw, Math.min(W - hw, x));
        l.el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) translate(-50%,-50%)';
        l.el.style.opacity = focus == null || focus === i ? '1' : '0.3';
      });
      requestAnimationFrame(frame);
    }
    frame();
  }
})(window.LMNT);
