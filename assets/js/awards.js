/* Awards room: the same awards seen by project, by award, or by year. */
(function (L) {
  var esc = L.esc;

  // Projects that belong to one client brand are shown together.
  var BRAND = { 'Namuh Stock Airport': 'Namuh', 'Namuh Investment': 'Namuh' };
  var KOREAN = { 'Namuh': '나무증권', 'Kakao AI Campus': '카카오 AI 캠퍼스', 'Hidden Hour': '히든아워' };

  var VIEWS = {
    project: { head: '프로젝트별로.', text: '같은 프로젝트에서 받은 상과 그 프로젝트를 다룬 기사를 한 줄에 모아 봐요.' },
    award: { head: '어워드별로.', text: 'iF, Red Dot, WBDS처럼 상을 준 곳마다 묶어서 몇 번 받았는지 한눈에 봐요.' },
    year: { head: '연도별로.', text: '첫 수상부터 지금까지, 해마다 어떤 상을 받았는지 순서대로 봐요.' }
  };

  L.load().then(function (recs) {
    var awards = recs.filter(function (r) { return r.type === '어워드'; }).sort(L.newestFirst);
    var company = awards.filter(function (r) { return r.scope === '회사'; });
    var personal = awards.filter(function (r) { return r.scope === '대표 개인'; });
    var others = recs.filter(function (r) { return r.type !== '어워드'; }).sort(L.newestFirst);

    document.getElementById('room-lede').textContent =
      '프로젝트별로 모은 수상 ' + company.length + '건과 대표 개인 수상 ' + personal.length + '건';

    feature(company[0], others);
    founder(personal);

    var params = new URLSearchParams(location.search);
    var view = VIEWS[params.get('view')] ? params.get('view') : 'project';
    var seg = document.getElementById('views');
    seg.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      view = b.getAttribute('data-view');
      history.replaceState(null, '', '?view=' + view);
      render();
    });

    function render() {
      seg.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-view') === view ? 'true' : 'false'); });
      var v = VIEWS[view];
      document.getElementById('view-text').innerHTML = '<strong>' + v.head + '</strong> ' + v.text;
      var singles = document.getElementById('singles');
      if (view === 'project') { byProject(company, others); singles.hidden = false; }
      else { singles.hidden = true; view === 'award' ? byAward(awards) : byYear(awards); }
    }
    render();
    if (location.hash) {
      var target = document.getElementById(location.hash.slice(1));
      if (target) setTimeout(function () { target.scrollIntoView(); }, 60);
    }
  });

  function brandOf(r) { return BRAND[r.project] || r.project; }

  function work(r, title, sub) {
    var a = L.awardOf(r) || {};
    var pic = r.img
      ? '<img src="' + esc(r.img) + '" alt="' + esc(L.projectName(r)) + '" loading="lazy">'
      : '<div class="text-tile" style="background:' + a.spine + ';color:' + a.spineInk + '">' + esc(L.projectName(r)) + '</div>';
    var t = r.link ? '<a href="' + esc(r.link) + '" target="_blank" rel="noopener">' + esc(title) + '</a>' : esc(title);
    return '<div class="work"><div class="work-media">' + pic + '<span class="work-tag">' + esc(r.code) + '</span></div>' +
      '<div class="work-title">' + t + '</div><div class="work-sub">' + esc(sub) + '</div></div>';
  }

  function related(list) {
    if (!list.length) return '';
    return '<p class="group-rel-label">Related records</p><ul class="group-rel">' + list.map(function (r) {
      var label = r.source + ' ' + L.year(r.date) + ' · ' + r.title;
      return '<li>' + (r.link ? '<a href="' + esc(r.link) + '" target="_blank" rel="noopener">' + esc(label) + '</a>' : esc(label)) + '</li>';
    }).join('') + '</ul>';
  }

  function relatedTo(names, others) {
    return others.filter(function (r) {
      return r.project && names.some(function (n) { return r.project.indexOf(n) > -1; });
    });
  }

  function groupHTML(id, title, sub, rel, itemsHTML) {
    return '<section class="group" id="' + esc(id) + '"><div class="group-head"><h2>' + esc(title) + '</h2>' +
      '<p class="group-sub">' + esc(sub) + '</p>' + rel + '</div><div class="group-items">' + itemsHTML + '</div></section>';
  }

  function byProject(company, others) {
    var groups = {}, order = [];
    company.forEach(function (r) {
      var k = brandOf(r);
      if (!groups[k]) { groups[k] = []; order.push(k); }
      groups[k].push(r);
    });
    var multi = order.filter(function (k) { return groups[k].length > 1; });
    var single = order.filter(function (k) { return groups[k].length === 1; });

    document.getElementById('groups').innerHTML = multi.map(function (k) {
      var list = groups[k];
      var names = list.map(function (r) { return r.project; }).filter(function (v, i, a) { return a.indexOf(v) === i; });
      var rel = relatedTo(names, others);
      var sub = (KOREAN[k] ? KOREAN[k] + ' · ' : '') + '수상 ' + list.length + (rel.length ? ' · 관련 기록 ' + rel.length : '');
      return groupHTML(slug(k), k, sub, related(rel), list.map(function (r) {
        var line = L.awardLine(r).split(' · ');
        var sub = [line[1], names.length > 1 ? r.project : ''].filter(Boolean).join(' · ');
        return work(r, line[0], sub);
      }).join(''));
    }).join('');

    document.getElementById('singles-list').innerHTML = single.map(function (k) {
      var r = groups[k][0];
      return work(r, L.projectName(r), L.awardLine(r));
    }).join('');
  }

  function byAward(awards) {
    document.getElementById('groups').innerHTML = L.config.awards.map(function (a) {
      var list = awards.filter(function (r) { return a.match.test(r.source); });
      if (!list.length) return '';
      return groupHTML(a.key, a.name, a.eyebrow + ' · 수상 ' + list.length, '', list.map(function (r) {
        var line = L.awardLine(r).split(' · ');
        return work(r, L.projectName(r), L.awardLine(r));
      }).join(''));
    }).join('');
  }

  function byYear(awards) {
    var years = {}, order = [];
    awards.forEach(function (r) {
      var y = L.year(r.date);
      if (!years[y]) { years[y] = []; order.push(y); }
      years[y].push(r);
    });
    document.getElementById('groups').innerHTML = order.map(function (y) {
      return groupHTML('y' + y, y, '수상 ' + years[y].length, '', years[y].map(function (r) {
        return work(r, L.projectName(r), L.awardLine(r));
      }).join(''));
    }).join('');
  }

  function feature(r, others) {
    if (!r) return;
    var rel = relatedTo([r.project], others);
    var name = L.projectName(r).replace(' — ', '<br>');
    var line = L.awardLine(r).split(' · ');
    var name0 = L.projectName(r);
    var chips = [];
    if (rel.length) chips.push({ label: '관련 기사', eyebrow: '관련 기사 ' + rel.length + '건', title: name0,
      body: '<ul class="info-list">' + rel.map(function (x) {
        var t = '<span class="info-src">' + esc(x.source) + ' · ' + esc(x.date) + '</span><span class="info-t">' + esc(x.title) + '</span>';
        return '<li>' + (x.link ? '<a href="' + esc(x.link) + '" target="_blank" rel="noopener">' + t + '<span class="info-go">기사 보기 ›</span></a>' : '<div>' + t + '</div>') + '</li>';
      }).join('') + '</ul>' });
    chips.push({ label: '수상 정보', eyebrow: name0, title: line[0],
      body: '<p class="info-text">' + esc(r.title) + '</p>' +
        '<dl class="info-meta"><div><dt>분야</dt><dd>' + esc(line[1] || '—') + '</dd></div>' +
        '<div><dt>수상일</dt><dd>' + esc(r.date) + '</dd></div>' +
        '<div><dt>주최</dt><dd>' + esc(r.source) + '</dd></div>' +
        '<div><dt>아카이브 번호</dt><dd>' + esc(r.code) + '</dd></div></dl>' +
        (r.link ? '<a class="modal-more" href="' + esc(r.link) + '" target="_blank" rel="noopener">수상 페이지 보기 ›</a>' : '') });

    var el = document.getElementById('feature');
    el.innerHTML = '<div class="wrap">' +
      (r.img ? '<img class="feature-img" src="' + esc(r.img) + '" alt="' + esc(L.projectName(r)) + '">' : '') +
      '<div class="feature-text"><p class="feature-kicker">Latest</p>' +
      '<h2 class="feature-title">' + name + '</h2>' +
      '<p class="feature-sub">' + esc(line[0]) + (line[1] ? '<br>' + esc(line[1]) : '') + ' · ' + esc(r.code) + '</p>' +
      '<div class="chips">' + chips.map(function (c, i) {
        return '<div><button class="plus-chip" aria-haspopup="dialog" data-chip="' + i + '">' +
          '<svg aria-hidden="true" width="26" height="26" viewBox="0 0 26 26"><circle cx="13" cy="13" r="11.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M8 13 H18" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path class="v" d="M13 8 V18" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>' +
          esc(c.label) + '</button></div>';
      }).join('') + '</div></div></div>';
    var modal = document.getElementById('info-modal');
    el.addEventListener('click', function (e) {
      var b = e.target.closest('.plus-chip'); if (!b) return;
      var c = chips[+b.getAttribute('data-chip')];
      document.getElementById('info-eyebrow').textContent = c.eyebrow;
      document.getElementById('info-title').textContent = c.title;
      document.getElementById('info-body').innerHTML = c.body;
      L.openModal(modal, b);
    });
    modal.addEventListener('click', function (e) { if (e.target.closest('[data-close]')) L.closeModal(modal); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && modal.classList.contains('is-open')) L.closeModal(modal); });
  }

  function founder(personal) {
    document.getElementById('founder-cards').innerHTML = personal.map(function (r) {
      var title = L.projectName(r);
      var t = r.link ? '<a href="' + esc(r.link) + '" target="_blank" rel="noopener">' + esc(title) + '</a>' : esc(title);
      return '<div class="founder-card">' + (r.img ? '<img src="' + esc(r.img) + '" alt="" loading="lazy">' : '') +
        '<div class="work-title">' + t + '</div>' +
        '<div class="work-sub">' + esc(r.source) + ' · ' + esc(r.date) + '</div>' +
        '<div class="work-code">' + esc(r.code) + '</div></div>';
    }).join('');
  }

  function slug(s) { return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
})(window.LMNT);
