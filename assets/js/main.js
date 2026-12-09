/* Main page: intro cluster, Awards Hall, By award, Highlights, Catalogue. */
(function (L) {
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var esc = L.esc;

  L.load().then(function (recs) {
    document.getElementById('updated').textContent = '소장품 목록 시트 기준 · ' + L.updated;

    buildStory(recs);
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
  // Share of the intro's scroll length at which each scene starts and ends. Long holds keep it from rushing.
  var STORY = { titleOut: [0.025, 0.08], tilesIn: [0.05, 0.2], spread: [0.27, 0.37], statementIn: [0.31, 0.38],
    statementOut: [0.48, 0.53], gather: [0.52, 0.72], rooms: 0.7, drift: [0.52, 1] };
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
    var tri = function () { return (rnd() + rnd()) / 2; };   // bunches toward the middle
    var greys = ['#1D1D1F', '#3A3A3C', '#56565A', '#6E6E73', '#86868B', '#A1A1A6', '#AEAEB2', '#C7C7CC'];
    var DARK = document.documentElement.classList.contains('theme-dark');

    var rooms = L.config.rooms.map(function (room) { return Object.assign({ n: 0 }, room); });
    var N = rooms.length;
    var roomOf = function (r) {
      for (var i = 0; i < rooms.length; i++) if (rooms[i].test(r)) return i;
      return -1;
    };

    // One tile per record plus two smaller echoes. Rooms with few records are topped up with pale
    // filler, so all seven arcs together still read as one full circle.
    var tiles = [];
    recs.forEach(function (r) {
      var ri = roomOf(r); if (ri < 0) return;
      rooms[ri].n++;
      for (var e = 0; e < 3; e++) tiles.push({ room: ri, img: e === 0 || rnd() < 0.5 ? r.img : '', echo: e > 0 });
    });
    rooms.forEach(function (room, ri) {
      for (var k = room.n * 3; k < 34; k++) tiles.push({ room: ri, img: '', echo: true, filler: true });
    });
    for (var k = 0; k < 54; k++) tiles.push({ room: -1, img: '', ambient: true });

    // Scene 2: the first pictures go into the slots, real images first, then faint ones.
    var withImg = tiles.filter(function (t) { return t.img && !t.echo; });
    var faint = tiles.filter(function (t) { return !t.img && !t.echo && !t.ambient; });
    SLOTS.forEach(function (slot, i) {
      var t = (i % 2 === 0 ? withImg.shift() : faint.shift()) || withImg.shift() || faint.shift();
      if (!t) return;
      t.slot = slot; t.order = i;
    });

    var arc = (Math.PI * 2 / N) * 0.82;
    tiles.forEach(function (t) {
      t.grey = t.filler ? (DARK ? '#2A2A2C' : '#DCDCE0') : greys[Math.floor(rnd() * greys.length)];
      t.size = 0.55 + rnd() * 0.9;
      // Polar place on the ring: angle along the room's arc, radius within a band.
      if (t.ambient) { t.pa = rnd() * Math.PI * 2; t.pr = Math.sqrt(rnd()) * 0.62; }
      else { t.pa = -Math.PI / 2 + (t.room / N) * Math.PI * 2 + (tri() - 0.5) * arc; t.pr = 1 + (tri() - 0.5) * 0.36; }
      t.from = { x: rnd(), y: rnd() };
      t.delay = rnd();
      var el = document.createElement('div');
      el.className = 'tile' + (t.img ? '' : ' is-faint');
      if (t.img) el.innerHTML = '<img src="' + esc(t.img) + '" alt="" loading="lazy" decoding="async">';
      else el.style.background = t.ambient ? (DARK ? '#232325' : '#E8E8ED') : t.grey;
      t.veil = document.createElement('div');
      t.veil.style.cssText = 'position:absolute;inset:0;background:' + (DARK ? '#161618' : '#F4F4F6');
      if (!t.img) el.appendChild(t.veil);
      t.el = el;
      box.appendChild(el);
    });

    var y0 = recs.map(function (r) { return L.year(r.date); }).sort()[0];
    document.getElementById('story-core').textContent = recs.length;

    var labels = rooms.map(function (room, i) {
      var a = document.createElement('a');
      a.className = 'room';
      a.href = room.href || '#catalog';
      a.innerHTML = '<div class="room-name">' + esc(room.name) + '<span class="room-count">' + room.n + '</span></div>' +
        '<div class="room-sub">' + esc(room.en || room.label) + '</div>' +
        '<div class="room-enter">Enter ›</div>';
      if (!room.href && room.find) a.addEventListener('click', function () { if (L.findInCatalogue) L.findInCatalogue(room.find); });
      a.addEventListener('mouseenter', function () { focus(i); });
      a.addEventListener('mouseleave', function () { focus(-1); });
      a.addEventListener('focus', function () { focus(i); });
      a.addEventListener('blur', function () { focus(-1); });
      roomsEl.appendChild(a);
      return a;
    });

    // Hovering a room brings its pictures forward and fades the rest, as in Getty's patrons ring.
    var focused = -1;
    function focus(i) {
      if (i === focused) return;
      focused = i;
      story.classList.toggle('has-focus', i >= 0);
      tiles.forEach(function (t) { t.el.classList.toggle('is-focus', i >= 0 && t.room === i); });
      labels.forEach(function (l, k) { l.classList.toggle('is-focus', k === i); });
    }

    var W, H, narrow, RX, RY, rot = 0;
    function measure() {
      W = stage.clientWidth; H = stage.clientHeight; narrow = W < 760;
      RX = W * (narrow ? 0.25 : 0.25); RY = H * (narrow ? 0.2 : 0.25);
      rooms.forEach(function (room, i) {
        var ang = -Math.PI / 2 + (i / N) * Math.PI * 2;
        var cx = W / 2 + Math.cos(ang) * RX, cy = H / 2 + Math.sin(ang) * RY;
        var lx = W / 2 + Math.cos(ang) * RX * (narrow ? 1.62 : 1.5), ly = H / 2 + Math.sin(ang) * RY * (narrow ? 1.62 : 1.52);
        var c = Math.cos(ang);
        var align = c > 0.3 ? 'left' : (c < -0.3 ? 'right' : 'center');
        // On a phone the labels sit centred just outside a smaller ring.
        if (narrow) align = 'center';
        var lab = labels[i];
        var lw = lab.offsetWidth || (narrow ? 108 : 230), lh = lab.offsetHeight || 60;
        var left = align === 'left' ? lx : (align === 'right' ? lx - lw : lx - lw / 2);
        left = Math.max(8, Math.min(W - lw - 8, left));
        var top = Math.max(narrow ? 92 : 96, Math.min(H - lh - 12, ly - lh / 2));
        lab.style.left = left + 'px'; lab.style.top = top + 'px'; lab.style.textAlign = align;
        lab.style.transform = 'none';
      });
      var unit = Math.max(9, (narrow ? 12 : 19) * Math.min(1.2, W / 1440 * 1.1));
      tiles.forEach(function (t) {
        t.csz = Math.round(unit * t.size * (t.ambient ? 0.75 : 1));
        if (t.slot) {
          var sl = t.slot, f = narrow ? 0.55 : Math.min(1.1, W / 1440);
          var w = Math.round(sl[2] * f), h = Math.round(w * (sl[3] === 'p' ? 1.32 : 0.74));
          var x = sl[0] * W, y = sl[1] * H;
          t.base = { w: w, h: h };
          t.s = { x: x, y: y };
          // Scene 3: move each picture out of the statement's way, keeping its direction from the centre.
          var nx = (x + w / 2 - W / 2) / (W / 2), ny = (y + h / 2 - H / 2) / (H / 2), len = Math.hypot(nx, ny) || 1;
          if (len < 0.05) { nx = 0.3; ny = 1; len = Math.hypot(nx, ny); }
          var reach = Math.max(len * 1.25, narrow ? 1.02 : 0.92);
          t.d = { x: W / 2 + nx / len * reach * (W / 2) - w / 2, y: H / 2 + ny / len * reach * (H / 2) - h / 2 };
        } else {
          t.base = { w: t.csz, h: t.csz };
          t.s = t.d = { x: t.from.x * W, y: t.from.y * H };
        }
        t.el.style.width = t.base.w + 'px'; t.el.style.height = t.base.h + 'px';
      });
      render();
    }
    function ringXY(t) {
      var a = t.pa + (t.ambient ? rot * 0.5 : rot);
      return { x: W / 2 + Math.cos(a) * t.pr * RX - t.csz / 2, y: H / 2 + Math.sin(a) * t.pr * RY - t.csz / 2 };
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
      var tOut = span(p, STORY.titleOut);
      title.style.opacity = 1 - tOut;
      title.style.transform = 'translate(-50%, calc(-50% - ' + (tOut * 24) + 'px))';
      var sIn = span(p, STORY.statementIn), sOut = span(p, STORY.statementOut);
      statement.style.opacity = sIn * (1 - sOut);
      statement.style.transform = 'translate(-50%, calc(-50% + ' + ((1 - sIn) * 24 - sOut * 24) + 'px))';
      statement.classList.toggle('is-live', sIn > 0.9 && sOut < 0.1);
      var sp = ease(span(p, STORY.spread)), ga = ease(span(p, STORY.gather));
      // Once gathering starts, everything drifts slowly round the circle, so the ring never stands still.
      rot = reduceMotion ? 0 : span(p, STORY.drift) * 0.26;

      tiles.forEach(function (t) {
        var x, y, k, op, veil, c = ringXY(t);
        if (t.slot) {
          var tin = span(p, [STORY.tilesIn[0] + t.order * 0.008, STORY.tilesIn[0] + t.order * 0.008 + 0.06]);
          var bx = t.s.x + (t.d.x - t.s.x) * sp, by = t.s.y + (t.d.y - t.s.y) * sp + (1 - ease(tin)) * 40;
          x = bx + (c.x - bx) * ga; y = by + (c.y - by) * ga;
          k = 1 + (t.csz / t.base.w - 1) * ga;
          op = ease(tin);
          veil = 0.94 * (1 - ga);
        } else {
          var gin = ease(span(p, [STORY.gather[0] + t.delay * 0.08, STORY.gather[0] + t.delay * 0.08 + 0.12]));
          x = t.s.x + (c.x - t.s.x) * gin; y = t.s.y + (c.y - t.s.y) * gin;
          k = 1;
          op = t.ambient ? gin * 0.4 : (t.filler ? gin * 0.55 : gin);
          veil = t.ambient || t.filler ? 0 : 0.85 * (1 - gin);
        }
        t.el.style.opacity = op.toFixed(3);
        t.el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) scale(' + k.toFixed(4) + ')';
        // Rounded corners that look the same at every size: about 12% of the visible width, 3 to 10px on screen.
        var shown = t.base.w * k, rad = Math.max(3, Math.min(10, shown * 0.12));
        t.el.style.borderRadius = (rad / k).toFixed(2) + 'px';
        if (!t.img) t.veil.style.opacity = veil.toFixed(3);
      });
      var gathered = p >= STORY.rooms;
      story.classList.toggle('is-gathered', gathered);
      if (!gathered && focused >= 0) focus(-1);
    }

    // Pointer over the ring picks the room under it.
    stage.addEventListener('mousemove', function (e) {
      if (!story.classList.contains('is-gathered')) return;
      if (e.target.closest && e.target.closest('.room')) return;
      var r = stage.getBoundingClientRect();
      var dx = (e.clientX - r.left - W / 2) / RX, dy = (e.clientY - r.top - H / 2) / RY;
      var d = Math.hypot(dx, dy);
      if (d < 0.7 || d > 1.4) { focus(-1); return; }
      var a = Math.atan2(dy, dx) - rot + Math.PI / 2;
      a = ((a % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      focus(Math.round(a / (Math.PI * 2 / N)) % N);
    });
    stage.addEventListener('mouseleave', function () { focus(-1); });
    stage.addEventListener('click', function (e) {
      if (focused < 0 || (e.target.closest && e.target.closest('a,button'))) return;
      labels[focused].click();
    });

    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(render); } }, { passive: true });
    window.addEventListener('resize', measure);
    document.getElementById('scroll-down').addEventListener('click', function () {
      window.scrollTo({ top: story._progressAt(0.76), behavior: 'smooth' });
    });
    measure();
  }

  /* ---------- Chapter bar on the right edge ---------- */
  /* ---------- Awards Hall: cover flow of every award ---------- */
  function buildHall(recs) {
    var items = recs.filter(function (r) { return r.type === '어워드'; })
      .sort(function (a, b) { var ka = L.sortKey(a.date), kb = L.sortKey(b.date); return ka === kb ? (a.code < b.code ? -1 : 1) : (ka < kb ? -1 : 1); });
    var fams = {};
    items.forEach(function (r) { var a = L.awardOf(r); if (a) fams[a.key] = 1; });
    document.getElementById('hall-count').textContent = items.length;

    var flow = document.getElementById('flow');
    var pager = document.getElementById('flow-pager');
    var n = items.length;
    // Cover flow on a continuous position: `pos` glides toward `target`, so dragging,
    // trackpad swipes and clicks all move the row smoothly and always settle with one cover centred.
    var pos = Math.max(0, n - 2), target = pos, shownIdx = -1, raf = null;
    // On a mouse, hovering a side cover pulls it a little out of the row, like taking a record from a crate.
    var canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    var hv = items.map(function () { return 0; }), hovI = null;

    var sleeves = items.map(function (r, i) {
      var a = L.awardOf(r) || {};
      var name = L.projectName(r);
      var b = document.createElement('button');
      b.className = 'sleeve';
      b.setAttribute('role', 'option');
      b.setAttribute('aria-label', name + ', ' + L.awardLine(r));
      var face = r.img
        ? '<img src="' + esc(r.img) + '" alt="" loading="lazy" draggable="false">'
        : '<div class="text-cover" style="background:' + a.spine + ';color:' + a.spineInk + '">' + esc(name) + '</div>';
      b.innerHTML =
        '<div class="sleeve-face">' + face + '</div>' +
        '<div class="sleeve-mirror" aria-hidden="true" style="background:' + (r.img ? '#1D1D1F' : a.spine) + '">' + (r.img ? '<img src="' + esc(r.img) + '" alt="" loading="lazy" draggable="false">' : '') + '</div>';
      b.addEventListener('click', function () { if (!dragged) go(i); });
      if (canHover) {
        b.addEventListener('mouseenter', function () { hovI = i; kick(); });
        b.addEventListener('mouseleave', function () { if (hovI === i) { hovI = null; kick(); } });
      }
      flow.appendChild(b);
      return b;
    });

    var dots = items.map(function (r, i) {
      var d = document.createElement('button');
      d.setAttribute('aria-label', L.projectName(r) + ' 보기');
      d.addEventListener('click', function () { go(i); });
      pager.appendChild(d);
      return d;
    });

    function clamp(v) { return Math.max(0, Math.min(n - 1, v)); }
    function go(i) { target = clamp(Math.round(i)); kick(); }
    function kick() { if (!raf) raf = requestAnimationFrame(tick); }
    function tick() {
      raf = null;
      var diff = target - pos;
      pos = Math.abs(diff) < 0.0008 ? target : pos + diff * 0.16;
      var moving = pos !== target;
      hv = hv.map(function (h, i) {
        var want = (i === hovI && dragX == null && Math.abs(i - pos) > 0.5) ? 1 : 0;
        var nh = h + (want - h) * 0.22;
        if (Math.abs(want - nh) < 0.002) nh = want; else moving = true;
        return nh;
      });
      render();
      if (moving) kick();
    }

    function render() {
      var narrow = window.innerWidth < 760;
      var gap = narrow ? 30 : 46, first = narrow ? 150 : 215, tilt = 70;
      sleeves.forEach(function (el, i) {
        var d = i - pos, ad = Math.abs(d), sg = d < 0 ? -1 : 1, t = Math.min(ad, 1);
        var h = hv[i] || 0;
        var x = ad <= 1 ? d * first : sg * (first + (ad - 1) * gap);
        var z = 90 * (1 - t) - 60 * t + 16 * h;
        var ry = -sg * (tilt - 6 * h) * t;
        el.style.transform = 'translateX(' + x.toFixed(1) + 'px) translateY(' + (-26 * h).toFixed(1) + 'px) translateZ(' + z.toFixed(1) + 'px) rotateY(' + ry.toFixed(2) + 'deg)';
        el.style.zIndex = 1000 - Math.round(ad * 10);
      });
      var c = Math.round(pos);
      if (c !== shownIdx) {
        shownIdx = c;
        sleeves.forEach(function (el, i) { el.setAttribute('aria-selected', i === c ? 'true' : 'false'); el.tabIndex = i === c ? 0 : -1; });
        document.getElementById('flow-project').textContent = L.projectName(items[c]);
        document.getElementById('flow-award').textContent = L.awardLine(items[c]).split(' · ')[0];
        dots.forEach(function (d, i) { d.setAttribute('aria-current', i === c ? 'true' : 'false'); });
      }
    }

    flow.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { go(target + 1); e.preventDefault(); }
      if (e.key === 'ArrowLeft') { go(target - 1); e.preventDefault(); }
    });

    // Drag with mouse or finger: the row follows the pointer, a flick carries on, then it settles on a cover.
    var dragX = null, dragPos = 0, dragged = false, lastX = 0, lastT = 0, vel = 0;
    function stepPx() { return window.innerWidth < 760 ? 70 : 110; }
    flow.addEventListener('pointerdown', function (e) {
      if (e.button !== 0) return;
      dragX = e.clientX; dragPos = target; dragged = false; lastX = e.clientX; lastT = performance.now(); vel = 0;
    });
    window.addEventListener('pointermove', function (e) {
      if (dragX == null) return;
      var dx = e.clientX - dragX;
      if (Math.abs(dx) > 6) dragged = true;
      if (!dragged) return;
      var now = performance.now(), dt = Math.max(1, now - lastT);
      vel = 0.8 * vel + 0.2 * ((e.clientX - lastX) / dt);
      lastX = e.clientX; lastT = now;
      target = clamp(dragPos - dx / stepPx()); kick();
    });
    window.addEventListener('pointerup', function () {
      if (dragX == null) return;
      dragX = null;
      if (dragged) { go(target - vel * 4); setTimeout(function () { dragged = false; }, 0); }
    });

    // Sideways trackpad swipes (or shift + wheel) scrub through the covers; vertical scrolling still scrolls the page.
    var wheelEnd = null;
    flow.addEventListener('wheel', function (e) {
      var dx = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : (e.shiftKey ? e.deltaY : 0);
      if (!dx) return;
      e.preventDefault();
      target = clamp(target + dx / 140); kick();
      clearTimeout(wheelEnd);
      wheelEnd = setTimeout(function () { go(target); }, 120);
    }, { passive: false });

    window.addEventListener('resize', render);
    render();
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
    var state = { q: '', type: '' };
    var STEP = 12, limit = STEP;
    var moreBtn = document.getElementById('cat-more');
    moreBtn.addEventListener('click', function () { limit += STEP * 2; render(); });
    var types = ['어워드', '언론 기사', '해외 매체', '강연·학회', '칼럼·기고', '저서', '기타'];

    typesEl.innerHTML = ['전체 유형'].concat(types).map(function (tp, i) {
      return '<button class="chip" aria-pressed="' + (i === 0) + '" data-type="' + (i === 0 ? '' : esc(tp)) + '">' + esc(tp) + '</button>';
    }).join('');

    function render() {
      var out = rows.filter(function (r) {
        if (state.type && r.type !== state.type) return false;
        return L.matches(r, state.q);
      });
      countEl.textContent = out.length === rows.length ? '전체 ' + rows.length + '건' : rows.length + '건 중 ' + out.length + '건';
      if (!out.length) { moreBtn.hidden = true; body.innerHTML = '<tr><td colspan="5" class="cat-empty">맞는 기록이 없어요.</td></tr>'; return; }
      // Long lists open in steps: the first rows, then "Show more".
      var shown = out.slice(0, limit);
      moreBtn.hidden = out.length <= limit;
      moreBtn.lastChild.textContent = 'Show more · ' + (out.length - limit);
      body.innerHTML = shown.map(function (r) {
        var title = r.link ? '<a href="' + esc(r.link) + '" target="_blank" rel="noopener">' + esc(r.title) + '</a>' : esc(r.title);
        return '<tr><td class="c-muted" style="color:var(--ink)">' + esc(r.type) + '</td>' +
          '<td class="c-muted">' + esc(r.scope) + '</td><td class="c-muted">' + esc(r.date) + '</td>' +
          '<td class="c-title">' + title + '</td><td class="c-src">' + esc(r.source) + '</td></tr>';
      }).join('');
    }

    q.addEventListener('input', function () { state.q = q.value.trim(); limit = STEP; render(); });
    typesEl.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      state.type = b.getAttribute('data-type'); limit = STEP;
      typesEl.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      render();
    });
    // Used by the intro's room labels: open the catalogue showing just that room's records.
    L.findInCatalogue = function (f) {
      state.type = f.type || ''; state.q = f.q || ''; q.value = state.q;
      typesEl.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x.getAttribute('data-type') === state.type ? 'true' : 'false'); });
      render();
    };
    document.querySelectorAll('[data-focus-search]').forEach(function (a) {
      a.addEventListener('click', function () { setTimeout(function () { q.focus({ preventScroll: true }); }, 500); });
    });
    render();
  }
})(window.LMNT);
