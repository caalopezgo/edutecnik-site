(function () {
  'use strict';
  var $ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Edutecnik's first words write themselves in, as in the app. */
  var vt = document.querySelector('.voice__t');
  if (vt && !reduced) vt.innerHTML = vt.textContent.split(' ').map(function (w, i) {
    return '<span class="w" style="animation-delay:' + (300 + i * 45) + 'ms">' + w + '</span>';
  }).join(' ');

  /* The teacher grades Ana; Edutecnik proposes the same level for those who wrote the same, then the class. */
  var stage = document.getElementById('stage');
  var box = document.getElementById('people');
  var same = ['Philip O.', 'Sara S.', 'Tomás V.', 'Kenji A.', 'Esteban G.'];
  var names = ['Daniel R.', 'Philip O.', 'Juliana P.', 'Cristian M.', 'Nicol S.', 'Ana M.', 'Laura S.', 'Amina D.', 'Sara S.', 'Miguel P.',
    'José D.', 'Wei L.', 'Tomás V.', 'Lucía B.', 'Eduardo R.', 'Noah W.', 'Kenji A.', 'Valeria C.', 'Priya N.', 'Omar H.', 'Esteban G.', 'Juan Z.', 'Irene F.', 'Clara T.'];
  var people = names.map(function (name) {
    var el = document.createElement('span');
    el.className = 'person';
    el.textContent = name;
    box.appendChild(el);
    return { el: el, name: name };
  });
  var level = null, timers = [];

  function flow(list, y) {
    var cx = 0, cy = 0, W = box.clientWidth;
    list.forEach(function (p) {
      var pw = p.el.offsetWidth;
      if (cx && cx + pw > W) { cx = 0; cy += p.el.offsetHeight + 7; }
      p.el.style.transform = 'translate(' + cx + 'px,' + (y + cy) + 'px)';
      cx += pw + 7;
    });
    return y + cy + (list.length ? list[0].el.offsetHeight + 7 : 0);
  }
  function layout() {
    var st = stage.dataset.state;
    people.forEach(function (p) {
      var ana = p.name === 'Ana M.', sm = same.indexOf(p.name) >= 0;
      var cls = 'person';
      if (st !== 'start' && ana) cls += ' mine lvc-' + level;
      else if ((st === 'same' || st === 'plan') && sm) cls += ' prop lvc-' + level;
      else if (st === 'plan' && (level === 'p' || level === 'nc') && (p.name === 'Juliana P.' || p.name === 'Laura S.')) cls += ' lean';
      else if (st !== 'start') cls += ' dim';
      p.el.className = cls;
    });
    if (st === 'same' || st === 'plan') {
      var front = people.filter(function (p) { return p.name === 'Ana M.'; }).concat(people.filter(function (p) { return same.indexOf(p.name) >= 0; }));
      var y = flow(front, 0);
      box.style.height = flow(people.filter(function (p) { return front.indexOf(p) < 0; }), y + 14) + 'px';
    } else box.style.height = flow(people, 0) + 'px';
  }
  function set(st) { stage.dataset.state = st; layout(); }
  function grade(btn) {
    timers.forEach(clearTimeout);
    level = btn.dataset.lv;
    $('.lv-btns button').forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
    $('[data-level]').forEach(function (el) { el.textContent = '«' + btn.textContent + '»'; });
    document.getElementById('next').hidden = true;
    var low = level === 'p' || level === 'nc';
    $('[data-plan]').forEach(function (el) { el.hidden = (el.dataset.plan === 'low') !== low; });
    document.getElementById('again').hidden = false;
    set('picked');
    var wait = reduced ? 0 : 1;
    timers = [
      setTimeout(function () { set('same'); }, 900 * wait),
      setTimeout(function () { set('plan'); document.getElementById('next').hidden = false; }, 2600 * wait)
    ];
  }
  $('.lv-btns button').forEach(function (b) { b.addEventListener('click', function () { grade(b); }); });
  document.getElementById('again').addEventListener('click', function () {
    timers.forEach(clearTimeout);
    $('.lv-btns button').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
    document.getElementById('next').hidden = true;
    this.hidden = true;
    set('start');
    $('.lv-btns button')[0].focus();
  });
  addEventListener('resize', layout);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
  set('start');

  /* Words of the idea light up as they are read; the thread draws itself along the cycle. */
  var idea = document.getElementById('idea');
  idea.innerHTML = idea.textContent.split(' ').map(function (w) { return '<span>' + w + '</span>'; }).join(' ');
  var words = $('span', idea), cycle = document.querySelector('.cycle'), thread = document.getElementById('thread');
  var header = document.getElementById('header');
  function onScroll() {
    header.classList.toggle('on', scrollY > 4);
    var r = idea.getBoundingClientRect(), vh = innerHeight;
    var f = reduced ? 1 : (vh * 0.85 - r.top) / (r.height + vh * 0.3);
    words.forEach(function (w, i) { w.classList.toggle('lit', i / words.length < f); });
    var c = cycle.getBoundingClientRect();
    thread.style.transform = 'scaleY(' + Math.max(0, Math.min(1, (vh * 0.6 - c.top - 210) / (c.height - 340))) + ')';
  }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  /* Same question, three conversations. */
  var tabs = $('[role=tab]');
  function pick(i) {
    tabs.forEach(function (t, j) {
      t.setAttribute('aria-selected', String(i === j));
      t.tabIndex = i === j ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = i !== j;
    });
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { pick(i); });
    t.addEventListener('keydown', function (e) {
      var d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (!d) return;
      e.preventDefault();
      var n = (i + d + tabs.length) % tabs.length;
      pick(n); tabs[n].focus();
    });
  });

  /* Five papers in the teacher's ink, the rest proposed in grey, one doubt. */
  var rows = document.getElementById('rows'), L = rows.dataset.l.split('|');
  var data = [['Ana M.', 2, 2, 1], ['Daniel R.', 1, 2, 1], ['Juliana P.', 0, 0, 0], ['Philip O.', 2, 1, 2], ['Wei L.', 0, 1, 0],
    ['Nicol S.', 1, 1, 1], ['Omar H.', 1, 'd', 1], ['Clara T.', 0, 0, 1], ['Sara S.', 2, 2, 2]];
  var n = 0;
  rows.innerHTML = data.map(function (r, i) {
    return '<div class="gt__r' + (i < 5 ? ' mine' : '') + '"><span>' + r[0] + '</span>' + r.slice(1).map(function (v) {
      return '<i style="--d:' + (n++) + '"' + (v === 'd' ? ' class="doubt">' + rows.dataset.d : '>' + L[v]) + '</i>';
    }).join('') + '</div>';
  }).join('');

  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.25 });
  $('.viz, .gt, .trust h2').forEach(function (el) { io.observe(el); });
})();
