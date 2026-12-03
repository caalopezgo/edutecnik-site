(function () {
  'use strict';
  var $ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* The class: the same 24 people, seen as a class, a group, or one person. */
  var stage = document.getElementById('stage');
  var box = document.getElementById('people');
  var groups = {
    p: ['Ana M.', 'Philip O.', 'Sara S.', 'Tomás V.', 'Kenji A.', 'Esteban G.'],
    s: ['Daniel R.', 'Cristian M.', 'Nicol S.', 'Amina D.', 'José D.', 'Lucía B.', 'Noah W.', 'Valeria C.', 'Omar H.', 'Irene F.'],
    ss: ['Juliana P.', 'Laura S.', 'Miguel P.', 'Wei L.', 'Eduardo R.', 'Priya N.', 'Juan Z.', 'Clara T.']
  };
  var people = [];
  ['p', 's', 'ss'].forEach(function (g) {
    groups[g].forEach(function (name) {
      var el = document.createElement('span');
      el.className = 'person';
      el.textContent = name;
      box.appendChild(el);
      people.push({ el: el, g: g, name: name });
    });
  });
  // A fixed shuffle: before reading, the class is just a list of names.
  var mixed = people.map(function (p, i) { return { p: p, k: (i * 7 + 3) % 24 }; })
    .sort(function (a, b) { return a.k - b.k; }).map(function (x) { return x.p; });

  function flow(list, x, y, w) {
    var cx = 0, cy = 0;
    list.forEach(function (p) {
      var pw = p.el.offsetWidth;
      if (cx && cx + pw > w) { cx = 0; cy += p.el.offsetHeight + 7; }
      p.el.style.transform = 'translate(' + (x + cx) + 'px,' + (y + cy) + 'px)';
      cx += pw + 7;
    });
  }
  function layout() {
    var state = stage.dataset.state, W = box.clientWidth, small = W < 520, pad = small ? 16 : 24, gap = small ? 12 : 24;
    var of = function (g) { return people.filter(function (p) { return p.g === g; }); };
    people.forEach(function (p) {
      var lean = p.name === 'Juliana P.' || p.name === 'Laura S.';
      p.el.className = 'person' + (state === 'start' ? '' : ' ' + p.g) +
        (state === 'group' && p.g !== 'p' && !lean ? ' off' : '') +
        (state === 'one' && p.name !== 'Ana M.' ? ' gone' : '');
    });
    if (state === 'start') flow(mixed, pad, 28, W - 2 * pad);
    if (state === 'class' || state === 'one') {
      var cw = (W - 2 * pad - 2 * gap) / 3;
      ['p', 's', 'ss'].forEach(function (g, i) { flow(of(g), pad + i * (cw + gap), small ? 104 : 76, cw); });
    }
    if (state === 'group') {
      var lean = people.filter(function (p) { return p.name === 'Juliana P.' || p.name === 'Laura S.'; });
      flow(of('p'), pad, 48, W - 2 * pad);
      flow(lean, pad, small ? 178 : 132, W - 2 * pad);
      flow(people.filter(function (p) { return p.g !== 'p' && lean.indexOf(p) < 0; }), pad, small ? 250 : 182, W - 2 * pad);
    }
    if (state === 'one') people[0].el.style.transform = 'translate(' + pad + 'px,24px)';
  }
  function go(state) {
    stage.dataset.state = state;
    $('.seg button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.go === state)); });
    layout();
  }
  // Plays once (class, group, person, class) and then rests. Any click takes over.
  var timer = null, plan = ['class', 'group', 'one', 'class'];
  function play() { if (!plan.length) return; go(plan.shift()); timer = setTimeout(play, 5200); }
  $('.seg button').forEach(function (b) {
    b.addEventListener('click', function () { clearTimeout(timer); plan = []; go(b.dataset.go); });
  });
  addEventListener('resize', layout);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
  go(reduced ? 'class' : 'start');
  if (!reduced) timer = setTimeout(play, 1800);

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
