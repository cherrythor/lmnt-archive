/* Main page: intro cluster, Awards Hall, By award, Highlights, Catalogue. */
(function (L) {
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var esc = L.esc;

  L.load().then(function (recs) {
    document.getElementById('updated').textContent = '소장품 목록 시트 기준 · ' + L.updated;

    buildStory(recs);
    buildChapters();
    buildHall(recs);
    buildCards(recs);
    buildHighlights(recs);
    buildCatalogue(recs);
  }).catch(function (err) {
    console.error(err);
    document.getElementById('updated').textContent = '기록을 불러오지 못했어요. 새로고침해 주세요.';
  });

  /* ---------- Intro: a scroll story in four scenes ----------
   * 1. "lmntcompany archive" alone on white
   * 2. archive pictures float in, some real, most faint
   * 3. they spread out and the statement appears
   * 4. every record gathers into its room, seven clusters in a ring
   */
  var STORY = { titleOut: [0.03, 0.11], tilesIn: [0.06, 0.2], spread: [0.28, 0.4], statementIn: [0.32, 0.4],
    statementOut: [0.54, 0.6], gather: [0.58, 0.8], rooms: 0.78 };
  // Where pictures float in scene 2: left, top as a share of the screen, width in px at 1440 wide, p = portrait.
  var SLOTS = [
    [0.15, 0.04, 110, 'p'], [0.42, 0.08, 250, 'p'], [0.73, -0.02, 210, 'l'], [-0.01, 0.38, 110, 'p'],
    [0.12, 0.5, 150, 'p'], [0.43, 0.44, 280, 'l'], [0.9, 0.38, 200, 'p'], [0.66, 0.72, 170, 'l'],
    [0.73, 0.64, 210, 'p'], [0.2, 0.8, 190, 'p'], [0.03, 0.88, 110, 'l'], [0.47, 0.86, 210, 'l'],
    [0.86, 0.86, 230, 'l'], [0.3, 0.24, 90, 'p'], [0.6, 0.24, 120, 'p'], [0.31, 0.62, 140, 'l']
  ];

  function buildStory(recs) {
    var story = document.getElementById('intro');
    var stage = story.querySelector('.story-stage');
    var box = document.getElementById('tiles');
    var roomsEl = document.getElementById('rooms');
    var title = document.getElementById('s-title');
    var statement = document.getElementById('s-statement');
    var seed = 11;
    var rnd = function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    var greys = ['#1D1D1F', '#3A3A3C', '#56565A', '#6E6E73', '#86868B', '#A1A1A6', '#AEAEB2', '#C7C7CC'];

    var rooms = L.config.rooms.map(function (room) { return Object.assign({ n: 0 }, room); });
    var roomOf = function (r) {
      for (var i = 0; i < rooms.length; i++) if (rooms[i].test(r)) return i;
      return -1;
    };

    // One tile per record, plus two smaller echoes, so each room reads as a cluster.
    var tiles = [];
    recs.forEach(function (r) {
      var ri = roomOf(r); if (ri < 0) return;
      rooms[ri].n++;
      for (var e = 0; e < 3; e++) tiles.push({ room: ri, img: e === 0 || rnd() < 0.5 ? r.img : '', echo: e > 0, code: r.code });
    });
    // A faint scatter in the middle of the ring, as in Getty's picture.
    for (var k = 0; k < 46; k++) tiles.push({ room: -1, img: '', ambient: true });

    // Scene 2: the first pictures go into the slots, real images first, then faint ones.
    var withImg = tiles.filter(function (t) { return t.img && !t.echo; });
    var faint = tiles.filter(function (t) { return !t.img && !t.echo && !t.ambient; });
    SLOTS.forEach(function (slot, i) {
      var t = (i % 2 === 0 ? withImg.shift() : faint.shift()) || withImg.shift() || faint.shift();
      if (!t) return;
      t.slot = slot; t.order = i;
    });

    tiles.forEach(function (t) {
      t.grey = greys[Math.floor(rnd() * greys.length)];
      t.size = 0.55 + rnd() * 0.9;   // cluster size factor
      t.ang = rnd() * Math.PI * 2; t.rad = Math.sqrt(rnd());
      t.from = { x: rnd(), y: rnd() };   // where non-slot tiles appear from
      t.delay = rnd();
      var el = document.createElement('div');
      el.className = 'tile' + (t.img ? '' : ' is-faint');
      if (t.img) el.innerHTML = '<img src="' + esc(t.img) + '" alt="" loading="lazy" decoding="async">';
      else el.style.background = t.ambient ? '#E8E8ED' : t.grey;
      t.veil = document.createElement('div');
      t.veil.style.cssText = 'position:absolute;inset:0;background:#F4F4F6';
      if (!t.img) el.appendChild(t.veil);
      t.el = el;
      box.appendChild(el);
    });

    var y0 = recs.map(function (r) { return L.year(r.date); }).sort()[0];
    document.getElementById('story-core').innerHTML = recs.length + ' records<br>' + y0 + '–2026';

    // Room labels.
    var labels = rooms.map(function (room) {
      var a = document.createElement('a');
      a.className = 'room' + (room.href ? '' : ' is-soon');
      a.href = room.href || '#catalog';
      a.innerHTML = '<div class="room-name">' + esc(room.name) + '</div>' +
        '<div class="room-sub">' + esc(room.label) + ' · ' + room.n + '</div>' +
        '<div class="room-enter">' + (room.href ? 'Enter ›' : 'Catalogue에서 보기 ›') + '</div>';
      roomsEl.appendChild(a);
      return a;
    });

    var W, H, narrow, geo = [];
    function measure() {
      W = stage.clientWidth; H = stage.clientHeight; narrow = W < 760;
      var s = Math.min(W / 1440, H / 900) * (narrow ? 1.5 : 1);
      var rx = W * (narrow ? 0.35 : 0.25), ry = H * (narrow ? 0.27 : 0.3);
      geo = rooms.map(function (room, i) {
        var ang = -Math.PI / 2 + (i / rooms.length) * Math.PI * 2;
        var cx = W / 2 + Math.cos(ang) * rx, cy = H / 2 + Math.sin(ang) * ry;
        var spread = (narrow ? 18 : 26) + Math.sqrt(room.n) * (narrow ? 7 : 13) * Math.max(0.7, s);
        var lx = W / 2 + Math.cos(ang) * rx * (narrow ? 1.25 : 1.5), ly = H / 2 + Math.sin(ang) * ry * (narrow ? 1.42 : 1.38);
        var c = Math.cos(ang);
        var align = c > 0.3 ? 'left' : (c < -0.3 ? 'right' : 'center');
        // On a phone there is no room beside the ring, so each label sits just under its cluster.
        if (narrow) { align = 'center'; lx = cx; ly = cy + spread * 0.95 + 30; }
        var lab = labels[i];
        // Keep every label on screen and below the floating nav.
        var lw = lab.offsetWidth || (narrow ? 116 : 230), lh = lab.offsetHeight || 60;
        var left = align === 'left' ? lx : (align === 'right' ? lx - lw : lx - lw / 2);
        left = Math.max(8, Math.min(W - lw - 8, left));
        var top = Math.max(narrow ? 92 : 104, Math.min(H - lh - 12, ly - lh / 2));
        lab.style.left = left + 'px'; lab.style.top = top + 'px'; lab.style.textAlign = align;
        lab.style.transform = 'none';
        return { cx: cx, cy: cy, spread: spread };
      });
      var unit = Math.max(9, (narrow ? 13 : 20) * Math.min(1.2, W / 1440 * 1.1));
      tiles.forEach(function (t) {
        // Final place in the ring.
        var csz = Math.round(unit * t.size * (t.ambient ? 0.75 : 1));
        if (t.ambient) {
          t.c = { x: W / 2 + Math.cos(t.ang) * t.rad * rx * 0.55 - csz / 2, y: H / 2 + Math.sin(t.ang) * t.rad * ry * 0.6 - csz / 2, w: csz };
        } else {
          var g = geo[t.room];
          t.c = { x: g.cx + Math.cos(t.ang) * t.rad * g.spread - csz / 2, y: g.cy + Math.sin(t.ang) * t.rad * g.spread * 0.9 - csz / 2, w: csz };
        }
        // Scene 2 slot, and where it drifts in scene 3.
        if (t.slot) {
          var sl = t.slot, f = narrow ? 0.55 : Math.min(1.1, W / 1440);
          var w = Math.round(sl[2] * f), h = Math.round(w * (sl[3] === 'p' ? 1.32 : 0.74));
          var x = sl[0] * W, y = sl[1] * H;
          t.base = { w: w, h: h };
          t.s = { x: x, y: y };
          // Scene 3: move each picture out of the statement's way, keeping its direction from the centre.
          var mx = x + w / 2 - W / 2, my = y + h / 2 - H / 2;
          var nx = mx / (W / 2), ny = my / (H / 2), len = Math.hypot(nx, ny) || 1;
          if (len < 0.05) { nx = 0.3; ny = 1; len = Math.hypot(nx, ny); }
          var reach = Math.max(len * 1.25, narrow ? 1.02 : 0.92);
          t.d = { x: W / 2 + nx / len * reach * (W / 2) - w / 2, y: H / 2 + ny / len * reach * (H / 2) - h / 2 };
        } else {
          t.base = { w: csz, h: csz };
          var edge = t.from;
          t.s = t.d = { x: edge.x * W, y: edge.y * H };
        }
        t.el.style.width = t.base.w + 'px'; t.el.style.height = t.base.h + 'px';
      });
      render();
    }

    function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
    function span(p, r) { return clamp01((p - r[0]) / (r[1] - r[0])); }
    function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
    function progress() {
      var top = story.offsetTop, range = story.offsetHeight - stage.clientHeight;
      return clamp01((window.scrollY - top) / range);
    }
    story._progressAt = function (p) { return story.offsetTop + p * (story.offsetHeight - stage.clientHeight); };

    var ticking = false;
    function render() {
      ticking = false;
      var p = reduceMotion ? 1 : progress();
      title.style.opacity = 1 - span(p, STORY.titleOut);
      title.style.transform = 'translate(-50%, calc(-50% - ' + (span(p, STORY.titleOut) * 24) + 'px))';
      var sIn = span(p, STORY.statementIn), sOut = span(p, STORY.statementOut);
      statement.style.opacity = sIn * (1 - sOut);
      statement.style.transform = 'translate(-50%, calc(-50% + ' + ((1 - sIn) * 24 - sOut * 24) + 'px))';
      statement.classList.toggle('is-live', sIn > 0.9 && sOut < 0.1);
      var sp = ease(span(p, STORY.spread)), ga = ease(span(p, STORY.gather));

      tiles.forEach(function (t) {
        var x, y, k, op, veil;
        if (t.slot) {
          var tin = span(p, [STORY.tilesIn[0] + t.order * 0.007, STORY.tilesIn[0] + t.order * 0.007 + 0.07]);
          var bx = t.s.x + (t.d.x - t.s.x) * sp, by = t.s.y + (t.d.y - t.s.y) * sp + (1 - ease(tin)) * 40;
          x = bx + (t.c.x - bx) * ga; y = by + (t.c.y - by) * ga;
          k = 1 + (t.c.w / t.base.w - 1) * ga;
          op = ease(tin);
          veil = 0.94 * (1 - ga);
        } else {
          var gin = ease(span(p, [STORY.gather[0] + t.delay * 0.08, STORY.gather[0] + t.delay * 0.08 + 0.12]));
          x = t.s.x + (t.c.x - t.s.x) * gin; y = t.s.y + (t.c.y - t.s.y) * gin;
          k = 1;
          op = t.ambient ? gin * 0.45 : gin;
          veil = t.ambient ? 0 : 0.85 * (1 - gin);
        }
        t.el.style.opacity = op.toFixed(3);
        t.el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) scale(' + k.toFixed(4) + ')';
        if (!t.img) t.veil.style.opacity = veil.toFixed(3);
      });
      story.classList.toggle('is-gathered', p >= STORY.rooms);
    }
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(render); } }, { passive: true });
    window.addEventListener('resize', measure);
    document.getElementById('scroll-down').addEventListener('click', function () {
      window.scrollTo({ top: story._progressAt(0.84), behavior: 'smooth' });
    });
    measure();
  }

  /* ---------- Chapter bar on the right edge ---------- */
  function buildChapters() {
    var bar = document.getElementById('chapters');
    var story = document.getElementById('intro');
    var marks = [
      { name: 'Archive', at: function () { return story._progressAt(0); } },
      { name: 'Collection', at: function () { return story._progressAt(0.2); } },
      { name: 'Statement', at: function () { return story._progressAt(0.44); } },
      { name: 'Rooms', at: function () { return story._progressAt(0.84); } },
      { name: 'Awards Hall', id: 'awards', dark: true },
      { name: 'By award', sel: '.by-award' },
      { name: 'Highlights', id: 'highlights' },
      { name: 'Catalogue', id: 'catalog' }
    ];
    marks.forEach(function (m) {
      if (!m.at) {
        var el = m.id ? document.getElementById(m.id) : document.querySelector(m.sel);
        m.el = el;
        m.at = function () { return el.getBoundingClientRect().top + window.scrollY - 1; };
      }
      var b = document.createElement('button');
      b.setAttribute('aria-label', m.name + '(으)로 이동');
      b.title = m.name;
      b.innerHTML = '<span></span>';
      b.addEventListener('click', function () { window.scrollTo({ top: m.at() + 2, behavior: 'smooth' }); });
      bar.appendChild(b);
      m.btn = b;
    });
    var ticking = false;
    function update() {
      ticking = false;
      var y = window.scrollY + 4, cur = 0;
      var tops = marks.map(function (m) { return m.at(); });
      tops.forEach(function (t, i) { if (y >= t) cur = i; });
      var next = tops[cur + 1] != null ? tops[cur + 1] : document.documentElement.scrollHeight - window.innerHeight;
      var fill = Math.max(0, Math.min(1, (y - tops[cur]) / Math.max(1, next - tops[cur])));
      marks.forEach(function (m, i) {
        m.btn.setAttribute('aria-current', i === cur ? 'step' : 'false');
        m.btn.firstChild.style.height = i === cur ? Math.round(fill * 100) + '%' : '0';
      });
      // Light bar over white sections, dark bar over the black hall.
      var hall = document.getElementById('awards').getBoundingClientRect();
      var mid = window.innerHeight / 2;
      bar.classList.toggle('on-dark', hall.top < mid && hall.bottom > mid);
    }
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* ---------- Awards Hall: cover flow of every award ---------- */
  function buildHall(recs) {
    var items = recs.filter(function (r) { return r.type === '어워드'; })
      .sort(function (a, b) { var ka = L.sortKey(a.date), kb = L.sortKey(b.date); return ka === kb ? (a.code < b.code ? -1 : 1) : (ka < kb ? -1 : 1); });
    var fams = {};
    items.forEach(function (r) { var a = L.awardOf(r); if (a) fams[a.key] = 1; });
    document.getElementById('hall-lede').textContent = '어워드 ' + Object.keys(fams).length + '곳에서 받은 ' + items.length + '개의 상';

    var flow = document.getElementById('flow');
    var pager = document.getElementById('flow-pager');
    var playBtn = document.getElementById('flow-play');
    var n = items.length;
    var idx = Math.max(0, n - 2), hov = null, t = 0, paused = reduceMotion;

    var sleeves = items.map(function (r, i) {
      var a = L.awardOf(r) || {};
      var name = L.projectName(r);
      var b = document.createElement('button');
      b.className = 'sleeve';
      b.setAttribute('role', 'option');
      b.setAttribute('aria-label', name + ', ' + L.awardLine(r));
      var face = r.img
        ? '<img src="' + esc(r.img) + '" alt="" loading="lazy">'
        : '<div class="text-cover" style="background:' + a.spine + ';color:' + a.spineInk + '">' + esc(name) + '</div>';
      b.innerHTML =
        '<div class="sleeve-face">' + face + '</div>' +
        '<div class="sleeve-mirror" aria-hidden="true" style="background:' + (r.img ? '#DDDDDA' : a.spine) + '">' + (r.img ? '<img src="' + esc(r.img) + '" alt="" loading="lazy">' : '') + '</div>' +
        '<div class="spine spine-l" style="background:' + a.spine + ';color:' + a.spineInk + '"><span>' + esc(r.code) + '</span></div>' +
        '<div class="spine spine-r" style="background:' + a.spine + ';color:' + a.spineInk + '"><span>' + esc(r.code) + '</span></div>';
      b.addEventListener('click', function () { go(i); });
      b.addEventListener('mouseenter', function () { if (i !== idx) { hov = i; layout(); } });
      b.addEventListener('mouseleave', function () { if (hov === i) { hov = null; layout(); } });
      flow.appendChild(b);
      return b;
    });

    var dots = items.map(function (r, i) {
      var d = document.createElement('button');
      d.setAttribute('aria-label', L.projectName(r) + ' 보기');
      d.innerHTML = '<span></span>';
      d.addEventListener('click', function () { go(i); });
      pager.appendChild(d);
      return d;
    });

    function go(i) { idx = (i + n) % n; hov = null; t = 0; layout(); }

    function layout() {
      var narrow = window.innerWidth < 760;
      var gap = narrow ? 34 : 52, first = narrow ? 150 : 215;
      sleeves.forEach(function (el, i) {
        var d = i - idx, ad = Math.abs(d), isHov = hov === i && d !== 0, tf;
        var x = (d < 0 ? -1 : 1) * (first + (ad - 1) * gap);
        if (d === 0) tf = 'translateZ(90px)';
        else if (isHov) tf = 'translateX(' + x + 'px) translateY(-36px) translateZ(20px) rotateY(' + (d < 0 ? 38 : -38) + 'deg)';
        else tf = 'translateX(' + x + 'px) translateZ(-60px) rotateY(' + (d < 0 ? 68 : -68) + 'deg)';
        el.style.transform = tf;
        el.style.zIndex = isHov ? 150 : 100 - ad;
        el.setAttribute('aria-selected', d === 0 ? 'true' : 'false');
        el.tabIndex = d === 0 ? 0 : -1;
      });
      var shown = items[hov != null ? hov : idx];
      document.getElementById('flow-project').textContent = L.projectName(shown);
      var line = L.awardLine(shown).split(' · ')[0];
      document.getElementById('flow-award').textContent = line;
      dots.forEach(function (d, i) {
        d.setAttribute('aria-current', i === idx ? 'true' : 'false');
        d.firstChild.style.width = i === idx ? Math.round(t * 100) + '%' : '0';
      });
    }

    flow.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { go(idx + 1); e.preventDefault(); }
      if (e.key === 'ArrowLeft') { go(idx - 1); e.preventDefault(); }
    });
    // Swipe on touch screens.
    var sx = null;
    flow.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    flow.addEventListener('touchend', function (e) {
      if (sx == null) return;
      var dx = e.changedTouches[0].clientX - sx; sx = null;
      if (Math.abs(dx) > 40) go(idx + (dx < 0 ? 1 : -1));
    });

    function setPaused(p) {
      paused = p;
      playBtn.setAttribute('aria-pressed', p ? 'true' : 'false');
      playBtn.setAttribute('aria-label', p ? '자동 넘김 재생' : '자동 넘김 멈추기');
    }
    playBtn.addEventListener('click', function () { setPaused(!paused); });
    setPaused(paused);

    // Advance only while the hall is on screen.
    var visible = false;
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }, { threshold: 0.3 }).observe(flow);
    setInterval(function () {
      if (paused || !visible || hov != null || document.hidden) return;
      t += 0.025;
      if (t >= 1) { t = 0; idx = (idx + 1) % n; }
      layout();
    }, 100);
    window.addEventListener('resize', layout);
    layout();
  }

  /* ---------- By award: one card per award, list in a modal ---------- */
  function buildCards(recs) {
    var track = document.getElementById('card-track');
    var modal = document.getElementById('award-modal');
    var awardsRecs = recs.filter(function (r) { return r.type === '어워드'; });

    L.config.awards.forEach(function (a) {
      var list = awardsRecs.filter(function (r) { return a.match.test(r.source); })
        .sort(function (x, y) { return L.sortKey(x.date) < L.sortKey(y.date) ? -1 : 1; });
      if (!list.length) return;
      var names = [];
      list.forEach(function (r) { if (r.project && names.indexOf(r.project) < 0) names.push(r.project); });
      var body = a.body || names.join(', ');
      var ic = a.icon;
      var tile = ic.logo
        ? '<img src="' + esc(ic.logo) + '" alt="" style="object-fit:' + ic.fit + '">'
        : '<span class="letter" style="color:' + ic.ink + '">' + esc(ic.letter) + '</span>';

      var card = document.createElement('button');
      card.className = 'award-card';
      card.setAttribute('aria-label', a.name + ' 수상 ' + list.length + '건 보기');
      card.innerHTML =
        '<p class="eyebrow">' + esc(a.eyebrow) + '</p>' +
        '<p class="name">' + esc(a.name) + '</p>' +
        '<p class="body">' + esc(body) + '</p>' +
        '<div class="app-icon" aria-hidden="true">' +
          '<div class="app-tile" style="background:' + ic.tile + ';padding:' + (ic.pad || 0) + 'px">' + tile + '<span class="app-gloss"></span></div>' +
          '<span class="app-badge">' + list.length + '</span>' +
        '</div>';
      card.addEventListener('click', function () { openAward(a, list, card); });
      track.appendChild(card);
    });

    function openAward(a, list, opener) {
      document.getElementById('modal-eyebrow').textContent = a.eyebrow;
      document.getElementById('modal-title').textContent = a.name;
      document.getElementById('modal-list').innerHTML = list.map(function (r) {
        var tag = r.link ? 'a' : 'div';
        var href = r.link ? ' href="' + esc(r.link) + '" target="_blank" rel="noopener"' : '';
        var thumb = r.img ? '<img src="' + esc(r.img) + '" alt="" loading="lazy">' : '';
        var bg = r.img ? '' : ' style="background:' + a.spine + '"';
        return '<' + tag + ' class="modal-row"' + href + '>' +
          '<div class="modal-thumb"' + bg + '>' + thumb + '</div>' +
          '<div><p class="modal-row-title">' + esc(L.projectName(r)) + '</p>' +
          '<p class="modal-row-sub">' + esc(L.awardLine(r)) + '</p></div></' + tag + '>';
      }).join('');
      document.getElementById('modal-more').href = 'awards.html?view=award#' + a.key;
      L.openModal(modal, opener);
    }
    modal.addEventListener('click', function (e) { if (e.target.closest('[data-close]')) L.closeModal(modal); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && modal.classList.contains('is-open')) L.closeModal(modal); });

    // Prev / next arrows under the rail.
    var rail = document.getElementById('card-rail');
    var prev = document.getElementById('rail-prev'), next = document.getElementById('rail-next');
    function step() { var c = track.firstElementChild; return c ? c.getBoundingClientRect().width + 20 : 392; }
    function sync() {
      prev.disabled = rail.scrollLeft <= 2;
      next.disabled = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 2;
    }
    prev.addEventListener('click', function () { rail.scrollBy({ left: -step(), behavior: 'smooth' }); });
    next.addEventListener('click', function () { rail.scrollBy({ left: step(), behavior: 'smooth' }); });
    rail.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync);
    sync();
  }

  /* ---------- Highlights: newest records with a picture ---------- */
  function buildHighlights(recs) {
    var cfg = L.config.highlights;
    var list = recs.filter(function (r) { return cfg[r.code] && r.img; }).sort(L.newestFirst).slice(0, L.config.highlightCount);
    var frame = document.getElementById('hl-frame');
    var pager = document.getElementById('hl-pager');
    var cur = 0;
    var slides = list.map(function (r, i) {
      var h = cfg[r.code];
      var el = document.createElement(r.link ? 'a' : 'div');
      el.className = 'hl-slide';
      if (r.link) { el.href = r.link; el.target = '_blank'; el.rel = 'noopener'; }
      el.innerHTML = '<img src="' + esc(r.img) + '" alt="" style="object-position:' + (h.pos || 'center') + '">' +
        '<p class="hl-title" style="color:' + (h.ink || '#F5F5F7') + '">' + esc(h.title) + '</p>';
      frame.appendChild(el);
      var d = document.createElement('button');
      d.setAttribute('aria-label', (i + 1) + '번째 하이라이트: ' + h.title);
      d.addEventListener('click', function () { show(i); restart(); });
      pager.appendChild(d);
      return { el: el, dot: d };
    });
    function show(i) {
      cur = i;
      slides.forEach(function (s, k) {
        s.el.classList.toggle('is-current', k === i);
        s.el.setAttribute('aria-hidden', k === i ? 'false' : 'true');
        s.el.tabIndex = k === i ? 0 : -1;
        s.dot.setAttribute('aria-current', k === i ? 'true' : 'false');
      });
    }
    var timer = null;
    function restart() {
      clearInterval(timer);
      if (reduceMotion || slides.length < 2) return;
      timer = setInterval(function () { if (!document.hidden) show((cur + 1) % slides.length); }, 6000);
    }
    if (slides.length) { show(0); restart(); }
  }

  /* ---------- Catalogue: search and filter every record ---------- */
  function buildCatalogue(recs) {
    var rows = recs.slice().sort(L.newestFirst);
    var q = document.getElementById('q');
    var body = document.getElementById('cat-body');
    var countEl = document.getElementById('cat-count');
    var typesEl = document.getElementById('cat-types');
    var state = { q: '', scope: '', type: '' };
    var types = ['어워드', '언론 기사', '해외 매체', '강연·학회', '칼럼·기고', '저서', '기타'];

    typesEl.innerHTML = ['전체 유형'].concat(types).map(function (tp, i) {
      return '<button class="chip" aria-pressed="' + (i === 0) + '" data-type="' + (i === 0 ? '' : esc(tp)) + '">' + esc(tp) + '</button>';
    }).join('');

    function render() {
      var words = state.q.toLowerCase().split(/\s+/).filter(Boolean);
      var out = rows.filter(function (r) {
        if (state.scope && r.scope !== state.scope) return false;
        if (state.type && r.type !== state.type) return false;
        if (!words.length) return true;
        var hay = [r.code, r.type, r.title, r.source, r.note, r.project, r.date].join(' ').toLowerCase();
        return words.every(function (w) { return hay.indexOf(w) > -1; });
      });
      countEl.textContent = out.length === rows.length ? '전체 ' + rows.length + '건' : rows.length + '건 중 ' + out.length + '건';
      if (!out.length) { body.innerHTML = '<tr><td colspan="6" class="cat-empty">맞는 기록이 없어요.</td></tr>'; return; }
      body.innerHTML = out.map(function (r) {
        var title = r.link ? '<a href="' + esc(r.link) + '" target="_blank" rel="noopener">' + esc(r.title) + '</a>' : esc(r.title);
        return '<tr><td class="c-code">' + esc(r.code) + '</td><td class="c-muted" style="color:var(--ink)">' + esc(r.type) + '</td>' +
          '<td class="c-muted">' + esc(r.scope) + '</td><td class="c-muted">' + esc(r.date) + '</td>' +
          '<td class="c-title">' + title + '</td><td class="c-src">' + esc(r.source) + '</td></tr>';
      }).join('');
    }

    q.addEventListener('input', function () { state.q = q.value.trim(); render(); });
    document.getElementById('cat-scope').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      state.scope = b.getAttribute('data-scope');
      this.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      render();
    });
    typesEl.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      state.type = b.getAttribute('data-type');
      typesEl.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      render();
    });
    document.querySelectorAll('[data-focus-search]').forEach(function (a) {
      a.addEventListener('click', function () { setTimeout(function () { q.focus({ preventScroll: true }); }, 500); });
    });
    render();
  }
})(window.LMNT);
