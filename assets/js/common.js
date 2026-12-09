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

  // Records plus their pictures: our own award photos first (config.images), then the approved
  // pictures from each record's article or video (data/record-images.json).
  L.load = function () {
    if (L._loading) return L._loading;
    var get = function (u) { return fetch(u, { cache: 'no-cache' }).then(function (res) { return res.ok ? res.json() : {}; }).catch(function () { return {}; }); };
    return (L._loading = Promise.all([get('data/records.json'), get('data/record-images.json')])
      .then(function (both) {
        var json = both[0], pics = (both[1] && both[1].images) || {};
        var f = json.fields;
        var recs = json.records.map(function (row) {
          var o = {};
          f.forEach(function (k, i) { o[k] = row[i]; });
          var own = L.config.images[o.code], p = pics[o.code];
          // A high-res award photo ("award": true) replaces our smaller copy of the same picture.
          o.img = (p && p.award && p.src) || own || (p && p.src) || '';
          o.thumb = (p && p.thumb) || '';  // small copy for the cover flow, so 3D motion stays smooth
          o.grain = false;  // grain retired 2026-12-09: pictures now show as they are
          return o;
        });
        L.updated = json.updated;
        L.records = recs;
        return recs;
      }));
  };

  // Lock page scroll while a modal is open and give focus back afterwards.
  // Small app-icon of an award, for thumbnails.
  L.awardBadge = function (r) {
    var a = L.awardOf(r); if (!a || !a.icon) return '';
    var ic = a.icon;
    var inner = ic.logo
      ? '<img src="' + L.esc(ic.logo) + '" alt="" style="object-fit:' + ic.fit + '">'
      : '<span class="letter" style="color:' + ic.ink + '">' + L.esc(ic.letter) + '</span>';
    var pad = ic.pad ? Math.round(ic.pad * 0.3) : 0;
    return '<span class="award-badge" title="' + L.esc(a.name) + '" style="background:' + ic.tile + ';padding:' + pad + 'px">' + inner + '<span class="sr">' + L.esc(a.name) + '</span></span>';
  };
  // Search text for a record: its fields plus the other-language names of anything it mentions,
  // so "카카오" finds Kakao AI Campus and "award" finds 어워드.
  L.searchText = function (r) {
    if (r._hay) return r._hay;
    var base = [r.code, r.type, r.scope, r.title, r.source, r.note, r.project, r.date].join(' ').toLowerCase();
    var flat = base.replace(/\s+/g, '');
    var extra = [];
    (L.config.searchAliases || []).forEach(function (group) {
      if (group.some(function (w) { w = w.toLowerCase(); return base.indexOf(w) > -1 || flat.indexOf(w.replace(/\s+/g, '')) > -1; })) extra.push(group.join(' '));
    });
    var hay = (base + ' ' + extra.join(' ')).toLowerCase();
    r._hay = hay + ' ' + hay.replace(/\s+/g, '');
    return r._hay;
  };
  L.matches = function (r, q) {
    var words = String(q || '').toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) return true;
    var hay = L.searchText(r);
    return words.every(function (w) { return hay.indexOf(w) > -1; });
  };
  // Stand-in for a record with no picture: soft off-white with the LMNT logo in the middle.
  L.placeholder = function () {
    return '<span class="ph"><img src="assets/img/logos/lmnt-wordmark-black.svg" alt=""></span>';
  };

  // Any picture that fails to load (a host refusing it, a dead link) becomes the LMNT tile instead of a broken icon.
  document.addEventListener('error', function (e) {
    var img = e.target;
    if (!img || img.tagName !== 'IMG' || img.dataset.phDone || img.closest('.ph')) return;
    if (/logos\/|icons\//.test(img.getAttribute('src') || '')) return;
    img.dataset.phDone = '1';
    var t = document.createElement('span');
    t.innerHTML = L.placeholder();
    var ph = t.firstChild;
    ph.style.width = '100%'; ph.style.height = '100%';
    img.replaceWith(ph);
  }, true);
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

  /* ---------- Nav: menu button on phones, search that opens in place ---------- */
  function setupMenu(nav) {
    var links = nav.querySelector('.nav-links');
    // Phones hide the links; a menu button shows them in a panel.
    var menuBtn = document.createElement('button');
    menuBtn.className = 'nav-menu-btn';
    menuBtn.setAttribute('aria-label', '메뉴');
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.innerHTML = '<span></span><span></span>';
    var panel = document.createElement('div');
    panel.className = 'nav-panel'; panel.hidden = true;
    panel.innerHTML = (links ? links.innerHTML : '') + '<a href="#" class="nav-panel-search">Search</a>';
    nav.appendChild(menuBtn);
    nav.parentNode.appendChild(panel);
    function setMenu(open) {
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      panel.hidden = !open; nav.classList.toggle('menu-open', open);
    }
    menuBtn.addEventListener('click', function () { setMenu(panel.hidden); });
    panel.addEventListener('click', function (e) {
      if (e.target.closest('.nav-panel-search')) { e.preventDefault(); setMenu(false); if (L.openSearch) L.openSearch(); return; }
      if (e.target.closest('a')) setMenu(false);
    });

    return setMenu;
  }
  function setupNav() {
    var nav = document.querySelector('.nav');
    var setMenu = function () {};
    if (nav) setMenu = setupMenu(nav);

    // Search opens a panel right here instead of jumping to the catalogue.
    var box = document.createElement('div');
    box.className = 'search-layer'; box.hidden = true;
    box.innerHTML =
      '<div class="search-scrim" data-close></div>' +
      '<div class="search-sheet" role="dialog" aria-modal="true" aria-label="검색">' +
        '<div class="search-row"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 15 15"><circle cx="6.3" cy="6.3" r="5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M10 10l4 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>' +
        '<input type="search" placeholder="Search the archive — 제목, 매체, 프로젝트" autocomplete="off" aria-label="아카이브 검색">' +
        '<button class="search-close" data-close aria-label="닫기"><svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M1.5 1.5l9 9M10.5 1.5l-9 9" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg></button></div>' +
        '<p class="search-hint"></p><ul class="search-results"></ul>' +
      '</div>';
    document.body.appendChild(box);
    var input = box.querySelector('input'), list = box.querySelector('.search-results'), hint = box.querySelector('.search-hint');
    var recs = null;
    function draw() {
      if (!recs) return;
      var words = input.value.trim().split(/\s+/).filter(Boolean);
      var out = !words.length ? recs.slice(0, 8) : recs.filter(function (r) { return L.matches(r, input.value); });
      hint.textContent = words.length ? out.length + ' records' : 'Latest records';
      list.innerHTML = out.slice(0, 40).map(function (r) {
        var meta = '<span class="sr-meta">' + L.esc(r.type) + ' · ' + L.esc(r.source) + ' · ' + L.esc(r.date) + '</span>';
        var t = '<span class="sr-title">' + L.esc(r.title) + '</span>';
        return '<li>' + (r.link ? '<a href="' + L.esc(r.link) + '" target="_blank" rel="noopener">' + t + meta + '</a>' : '<div>' + t + meta + '</div>') + '</li>';
      }).join('') || '<li class="sr-empty">맞는 기록이 없어요.</li>';
    }
    function openSearch() {
      setMenu(false);
      box.hidden = false; document.body.classList.add('has-modal');
      setTimeout(function () { input.focus(); }, 30);
      if (!recs) L.load().then(function (r) { recs = r.slice().sort(L.newestFirst); draw(); }); else draw();
    }
    L.openSearch = openSearch;
    function closeSearch() { box.hidden = true; document.body.classList.remove('has-modal'); }
    input.addEventListener('input', draw);
    box.addEventListener('click', function (e) { if (e.target.closest('[data-close]')) closeSearch(); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !box.hidden) closeSearch();
      if (e.key === '/' && box.hidden && !/input|textarea/i.test((e.target.tagName || ''))) { e.preventDefault(); L.openSearch(); }
    });
    document.querySelectorAll('.nav-search').forEach(function (a) {
      a.addEventListener('click', function (e) { e.preventDefault(); e.stopImmediatePropagation(); openSearch(); }, true);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setupNav); else setupNav();
})(window.LMNT);
