/* Main page: intro cluster, Awards Hall, By award, Highlights, Catalogue. */
(function (L) {
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var esc = L.esc;

  L.load().then(function (recs) {
    var y0 = recs.map(function (r) { return L.year(r.date); }).sort()[0];
    document.getElementById('intro-lede').textContent =
      y0 + '–2026, ' + recs.length + '점의 기록이 일곱 개의 방에 모여 있어요.';
    document.getElementById('updated').textContent = '소장품 목록 시트 기준 · ' + L.updated;

    buildCluster(recs);
    buildHall(recs);
    buildCards(recs);
    buildHighlights(recs);
    buildCatalogue(recs);
  }).catch(function (err) {
    console.error(err);
    document.getElementById('intro-lede').textContent = '기록을 불러오지 못했어요. 새로고침해 주세요.';
  });

  /* ---------- Intro: dots gather into seven rooms as you scroll ---------- */
  function buildCluster(recs) {
    var box = document.getElementById('cluster');
    var rooms = L.config.rooms.map(function (room) {
      return Object.assign({}, room, { n: recs.filter(room.test).length });
    });
    var seed = 7;
    var rnd = function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    var pal = ['#1D1D1F', '#3A3A3C', '#6E6E73', '#86868B', '#AEAEB2', '#C7C7CC', '#D2D2D7', '#CFF7C0', '#E8FFE0'];
    var narrow = window.matchMedia('(max-width: 760px)').matches;
    var dots = [];
    var frag = document.createDocumentFragment();

    rooms.forEach(function (room, i) {
      var ang = -Math.PI / 2 + (i / rooms.length) * Math.PI * 2;
      var rx = narrow ? 22 : 24, ry = narrow ? 30 : 33;
      var cx = 50 + Math.cos(ang) * rx, cy = 50 + Math.sin(ang) * ry;
      var count = Math.max(3, room.n * 3);
      var spread = 0.45 + Math.sqrt(room.n / 26) * 0.75;
      for (var k = 0; k < count; k++) {
        var r = Math.sqrt(rnd()) * spread, t = rnd() * Math.PI * 2;
        var s = (narrow ? 7 : 10) + Math.floor(rnd() * (narrow ? 10 : 16));
        dots.push({
          ex: cx + Math.cos(t) * r * (narrow ? 7 : 6.5), ey: cy + Math.sin(t) * r * (narrow ? 5 : 9),
          sx: 4 + rnd() * 92, sy: 4 + rnd() * 92,
          w: s, h: Math.round(s * (0.75 + rnd() * 0.5)), bg: pal[Math.floor(rnd() * 6)], o: 1
        });
      }
      var lx = 50 + Math.cos(ang) * (narrow ? 25 : 37), ly = 50 + Math.sin(ang) * (narrow ? 42 : 46);
      var c = Math.cos(ang);
      var align = c > 0.3 ? 'left' : (c < -0.3 ? 'right' : 'center');
      var tf = align === 'left' ? 'translate(0,-50%)' : (align === 'right' ? 'translate(-100%,-50%)' : 'translate(-50%,-50%)');
      var a = document.createElement('a');
      a.className = 'room' + (room.href ? '' : ' is-soon');
      a.href = room.href || '#catalog';
      a.style.left = lx + '%'; a.style.top = ly + '%'; a.style.transform = tf; a.style.textAlign = align;
      a.innerHTML = '<div class="room-name">' + esc(room.name) + '</div>' +
        '<div class="room-sub">' + esc(room.label) + ' · ' + room.n + '</div>' +
        '<div class="room-enter">' + (room.href ? 'Enter ›' : 'Catalogue에서 보기 ›') + '</div>';
      if (!room.href) a.title = '방은 준비 중이에요';
      frag.appendChild(a);
    });
    // A faint core in the middle, so the picture reads as one collection.
    for (var k2 = 0; k2 < 60; k2++) {
      var r2 = Math.sqrt(rnd()) * 20, t2 = rnd() * Math.PI * 2, s2 = 6 + Math.floor(rnd() * 10);
      dots.push({ ex: 50 + Math.cos(t2) * r2, ey: 50 + Math.sin(t2) * r2 * 1.35, sx: 50 + Math.cos(t2) * r2, sy: 50 + Math.sin(t2) * r2 * 1.35,
        w: s2, h: s2, bg: pal[Math.floor(rnd() * pal.length)], o: +(0.15 + rnd() * 0.45).toFixed(2) });
    }
    dots.forEach(function (d) {
      var el = document.createElement('div');
      el.className = 'dot';
      el.style.width = d.w + 'px'; el.style.height = d.h + 'px';
      el.style.background = d.bg; el.style.opacity = d.o;
      d.el = el;
      frag.insertBefore(el, frag.firstChild);
    });
    box.appendChild(frag);

    var W = 0, H = 0, ticking = false;
    function measure() { W = box.clientWidth; H = box.clientHeight; render(); }
    function progress() {
      if (reduceMotion) return 1;
      // Scattered when the page opens; gathered after about half a screen of scrolling.
      var p = window.scrollY / Math.max(240, window.innerHeight * 0.45);
      return Math.max(0, Math.min(1, p));
    }
    function ease(t) { return 1 - Math.pow(1 - t, 3); }
    function render() {
      ticking = false;
      var p = ease(progress());
      dots.forEach(function (d) {
        var x = (d.sx + (d.ex - d.sx) * p) / 100 * W - d.w / 2;
        var y = (d.sy + (d.ey - d.sy) * p) / 100 * H - d.h / 2;
        d.el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
      });
      box.classList.toggle('is-gathered', p > 0.92);
    }
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(render); } }, { passive: true });
    window.addEventListener('resize', measure);
    measure();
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
