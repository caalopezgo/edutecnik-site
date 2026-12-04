(function () {
  'use strict';
  var $ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Edutecnik's first words write themselves in, as in the app. */
  var vt = document.querySelector('.voice__t');
  if (vt && !reduced) vt.innerHTML = vt.textContent.split(' ').map(function (w, i) {
    return '<span class="w" style="animation-delay:' + (300 + i * 45) + 'ms">' + w + '</span>';
  }).join(' ');

  /* Language menu: the globe opens the list; the choice is remembered for the next visit. */
  var lb = document.querySelector('.lang__b'), lm = document.querySelector('.lang__m');
  function langMenu(open) { lm.hidden = !open; lb.setAttribute('aria-expanded', String(open)); }
  lb.addEventListener('click', function (e) { e.stopPropagation(); langMenu(lm.hidden); });
  document.addEventListener('click', function () { langMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') langMenu(false); });
  $('a', lm).forEach(function (a) {
    a.addEventListener('click', function () { try { localStorage.setItem('lang', a.dataset.lang); } catch (x) {} });
  });

  /* One class, many ways of learning: 24 students leave the same point, each on a path of their own. */
  var fan = document.getElementById('fan');
  if (fan) {
    var NS = 'http://www.w3.org/2000/svg', cols = ['#0090ff', '#12a594', '#c98500', '#6550b9'];
    var rnd = (function (x) { return function () { x = (x * 9301 + 49297) % 233280; return x / 233280; }; })(7);
    var order = [], k;
    for (k = 0; k < 24; k++) order.push(k);
    order.sort(function () { return rnd() - 0.5; });
    var runs = order.map(function (slot, i) {
      var ey = 30 + slot * (580 / 23), ex = 400 + rnd() * 180;
      var d = 'M40 320 C ' + (150 + rnd() * 90).toFixed(0) + ' ' + (320 + (rnd() - 0.5) * 60).toFixed(0) + ', ' +
        (ex - 170 - rnd() * 60).toFixed(0) + ' ' + (ey + (rnd() - 0.5) * 160).toFixed(0) + ', ' + ex.toFixed(0) + ' ' + ey.toFixed(0);
      var path = document.createElementNS(NS, 'path'), dot = document.createElementNS(NS, 'circle'), c = cols[i % 4];
      path.setAttribute('d', d); path.setAttribute('stroke', c);
      dot.setAttribute('r', 6.5); dot.setAttribute('fill', c);
      fan.appendChild(path); fan.appendChild(dot);
      var L = path.getTotalLength();
      path.style.strokeDasharray = L; path.style.strokeDashoffset = L;
      return { path: path, dot: dot, L: L, delay: 500 + i * 70, dur: 1700 + rnd() * 900 };
    });
    var start = document.createElementNS(NS, 'circle');
    start.setAttribute('cx', 40); start.setAttribute('cy', 320); start.setAttribute('r', 9); start.setAttribute('fill', '#1c2024');
    fan.appendChild(start);
    var t0 = performance.now();
    (function step(now) {
      var busy = false;
      runs.forEach(function (r) {
        var f = reduced ? 1 : Math.max(0, Math.min(1, (now - t0 - r.delay) / r.dur));
        if (f < 1) busy = true;
        var e = 1 - Math.pow(1 - f, 3), p = r.path.getPointAtLength(e * r.L);
        r.path.style.strokeDashoffset = (r.L * (1 - e)).toFixed(1);
        r.dot.setAttribute('cx', p.x.toFixed(1)); r.dot.setAttribute('cy', p.y.toFixed(1));
      });
      if (busy) requestAnimationFrame(step);
    })(t0);
  }

  /* Edutecnik reads first and proposes; the teacher decides. If the teacher goes higher than the
     evidence allows, Edutecnik raises one doubt and the teacher keeps the last word. */
  var stage = document.getElementById('stage');
  var rank = { nc: 0, p: 1, s: 2, ss: 3 };
  var cases = $('.case'), again = document.getElementById('again'), current = null;
  function say(state, label) {
    $('[data-level]', stage).forEach(function (el) { el.textContent = label ? '«' + label + '»' : ''; });
    stage.dataset.state = state;
  }
  function reset(c) {
    $('.lv-btns button', c).forEach(function (b) { b.setAttribute('aria-pressed', 'false'); b.disabled = false; });
    c.querySelector('.doubt').hidden = true;
    again.hidden = true;
    say('read');
  }
  function show(i) {
    $('.subj button').forEach(function (b, j) { b.setAttribute('aria-pressed', String(i === j)); });
    cases.forEach(function (c, j) { c.hidden = i !== j; c.classList.remove('on'); });
    current = cases[i];
    $('[data-name]', stage).forEach(function (el) { el.textContent = current.dataset.who; });
    reset(current);
    void current.offsetWidth;
    if (seen) requestAnimationFrame(function () { current.classList.add('on'); });
  }
  /* The first marks wait until the reader actually reaches the example. */
  var seen = false;
  new IntersectionObserver(function (es, ob) {
    if (!es[0].isIntersecting) return;
    seen = true; ob.disconnect();
    setTimeout(function () { current.classList.add('on'); }, 250);
  }, { threshold: 0.5 }).observe(stage);
  cases.forEach(function (c) {
    var btns = $('.lv-btns button', c);
    btns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        btns.forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
        var d = rank[btn.dataset.lv] - rank[c.dataset.proposal];
        c.querySelector('.doubt').hidden = d <= 0;
        btns.forEach(function (b) { b.disabled = d > 0 && b !== btn; });
        again.hidden = false;
        say(d === 0 ? 'same' : d < 0 ? 'lower' : 'higher', btn.textContent);
      });
    });
    c.querySelector('.keep').addEventListener('click', function () {
      var chosen = c.querySelector('.lv-btns [aria-pressed=true]');
      c.querySelector('.doubt').hidden = true;
      btns.forEach(function (b) { b.disabled = false; });
      say('kept', chosen.textContent);
    });
    c.querySelector('.look').addEventListener('click', function () { reset(c); btns[0].focus(); });
  });
  $('.subj button').forEach(function (b, i) { b.addEventListener('click', function () { show(i); }); });
  again.addEventListener('click', function () { reset(current); });
  show(0);

  /* Words of the idea light up as they are read; the thread draws itself along the cycle. */
  var idea = document.getElementById('idea');
  idea.innerHTML = idea.textContent.split(' ').map(function (w) { return '<span>' + w + '</span>'; }).join(' ');
  var words = $('span', idea), cycle = document.querySelector('.cycle'), thread = document.getElementById('thread');
  var header = document.getElementById('header');
  var lastY = scrollY;
  function onScroll() {
    header.classList.toggle('on', scrollY > 4);
    /* The bar steps aside while reading down and comes back as soon as the reader scrolls up. */
    var dy = scrollY - lastY;
    if (Math.abs(dy) > 6) {
      header.classList.toggle('hide', dy > 0 && scrollY > 140 && document.querySelector('.lang__m').hidden);
      lastY = scrollY;
    }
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

  /* Pen marks drawn like a hand would: a loop around a word, a box around a passage, a bracket in
     the margin. Measured with the page straightened, so the tilt carries them along. */
  var paper = document.querySelector('.paper'), ink = document.querySelector('.ink');
  function wob(i) { return Math.sin(i * 12.9898) * 1.6; }
  function drawInk() {
    var tf = paper.style.transform; paper.style.transform = 'none';
    var P = paper.getBoundingClientRect(), padL = parseFloat(getComputedStyle(paper).paddingLeft), out = '';
    $('.m', paper).forEach(function (m, n) {
      var s = m.dataset.s; if (s === 'hl') return;
      var R = Array.prototype.map.call(m.getClientRects(), function (r) {
        return { l: r.left - P.left, t: r.top - P.top, r: r.right - P.left, b: r.bottom - P.top };
      });
      var L = Math.min.apply(0, R.map(function (r) { return r.l; })), Rt = Math.max.apply(0, R.map(function (r) { return r.r; }));
      var f = R[0], z = R[R.length - 1], d;
      if (s === 'circle') {
        var cx = (L + Rt) / 2, cy = (f.t + z.b) / 2 + 2, rx = (Rt - L) / 2 + 8, ry = (z.b - f.t) / 2 + 3, pts = [];
        for (var i = 0; i <= 44; i++) {
          var a = -2.6 + i / 40 * Math.PI * 2, k = 1 + wob(i + n) * 0.02;
          pts.push((cx + Math.cos(a) * rx * k).toFixed(1) + ',' + (cy + Math.sin(a) * ry * k).toFixed(1));
        }
        d = 'M' + pts.join('L');
      } else if (s === 'box') {
        var p = 5, q = [[f.l - p, f.t], [Rt + p, f.t], [Rt + p, z.t], [z.r + p, z.t], [z.r + p, z.b + 2], [L - p, z.b + 2], [L - p, f.b], [f.l - p, f.b], [f.l - p, f.t - 3]];
        if (R.length === 1) q = [[f.l - p, f.t], [f.r + p, f.t], [f.r + p, f.b + 2], [f.l - p, f.b + 2], [f.l - p, f.t - 3]];
        d = 'M' + q.map(function (v, i) { return (v[0] + wob(i + n)).toFixed(1) + ',' + (v[1] + wob(i * 3 + n)).toFixed(1); }).join('L');
      } else {
        var x = padL - 12, y0 = f.t + 4, y1 = z.b - 2;
        d = 'M' + (x + 7) + ',' + y0 + 'Q' + x + ',' + y0 + ' ' + x + ',' + (y0 + 8) + 'L' + (x + 1) + ',' + (y1 - 8) + 'Q' + x + ',' + y1 + ' ' + (x + 7) + ',' + y1;
      }
      out += '<path pathLength="1" data-k="' + m.dataset.k + '" data-c="' + m.dataset.c + '" style="transition-delay:' + (0.3 + n * 0.3) + 's" d="' + d + '"/>';
    });
    paper.style.transform = tf;
    ink.innerHTML = out;
  }
  drawInk();
  if (document.fonts) document.fonts.ready.then(drawInk);
  addEventListener('resize', drawInk);

  /* The page, read: a criterion and its marks light up together. */
  var sheetIn = document.querySelector('.sheet__in');
  function hot(c) {
    sheetIn.classList.toggle('focus', !!c);
    $('[data-c]', sheetIn).forEach(function (el) { el.classList.toggle('hot', el.dataset.c === c); });
  }
  $('[data-c]', sheetIn).forEach(function (el) {
    el.addEventListener('mouseenter', function () { hot(el.dataset.c); });
    el.addEventListener('mouseleave', function () { hot(null); });
    el.addEventListener('focus', function () { hot(el.dataset.c); });
    el.addEventListener('blur', function () { hot(null); });
  });

  /* Hand marks on title words: under, double, circle or box, each a little uneven. */
  var shapes = {
    under: ['M2 104 C 30 99, 70 98, 98 101'],
    double: ['M2 100 C 30 96, 70 95, 98 98', 'M6 110 C 35 106, 68 106, 95 108'],
    circle: ['M65 -2 C 100 -4, 114 30, 110 58 C 106 96, 50 108, 14 100 C -14 90, -12 36, 4 16 C 16 0, 44 -4, 76 0'],
    box: ['M-5 10 L 104 6 L 106 100 L -3 103 L -6 6']
  };
  function scaled(d, w, h) {
    var i = 0;
    return d.replace(/-?\d+(\.\d+)?/g, function (n) { return (i++ % 2 ? n * h / 100 : n * w / 100).toFixed(1); });
  }
  function markTitles() {
    $('em[data-m]').forEach(function (em) {
      var kind = em.dataset.m.split(' ')[0], d = shapes[kind], old = em.querySelector('svg');
      if (!d) return;
      if (old) old.remove();
      var w = em.offsetWidth, h = em.offsetHeight;
      em.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" style="left:0;top:0" aria-hidden="true">' +
        d.map(function (p) { return '<path pathLength="1" d="' + scaled(p, w, h) + '"/>'; }).join('') + '</svg>');
    });
  }
  markTitles();
  if (document.fonts) document.fonts.ready.then(markTitles);
  addEventListener('resize', markTitles);
  setTimeout(function () { $('h1 em[data-m]').forEach(function (e) { e.classList.add('go'); }); }, 600);

  /* Class map: one cell per student and criterion (24 students), in the app's level colors. */
  var hm = document.getElementById('hm');
  var counts = [[14, 8, 2], [9, 10, 5], [5, 8, 11]], lv = ['ss', 's', 'p'];
  hm.innerHTML = hm.dataset.rows.split('|').map(function (name, r) {
    var cells = [];
    counts[r].forEach(function (n, k) { for (var j = 0; j < n; j++) cells.push(lv[k]); });
    return '<div class="hm__r"><span>' + name + '</span><div class="hm__c">' + cells.map(function (c, i) {
      return '<i class="' + c + '" style="--i:' + (r * 24 + i) + '"></i>';
    }).join('') + '</div></div>';
  }).join('');

  /* Links inside the page glide there: a soft start, a soft landing, about a second whatever the
     distance, with the section resting at the top of the screen. */
  $('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href'), el = id.length > 1 ? document.querySelector(id) : null;
      if (!el && id !== '#top') return;
      e.preventDefault();
      var from = scrollY, top = id === '#top' ? 0 : el.getBoundingClientRect().top + scrollY;
      /* Going down the bar steps aside, so the section can sit at the very top; going up it stays. */
      var to = top > from ? top : Math.max(0, top - 68);
      var dist = to - from, dur = reduced ? 0 : Math.min(1300, 650 + Math.abs(dist) * 0.06), t0 = performance.now();
      document.documentElement.style.scrollBehavior = 'auto';
      (function glide(now) {
        var f = dur ? Math.min(1, (now - t0) / dur) : 1;
        var k = f < 0.5 ? 4 * f * f * f : 1 - Math.pow(-2 * f + 2, 3) / 2;
        scrollTo(0, from + dist * k);
        if (f < 1) requestAnimationFrame(glide);
        else { document.documentElement.style.scrollBehavior = ''; history.pushState(null, '', id); }
      })(t0);
    });
  });

  /* The bar shows which part of the page is being read. */
  var navLinks = $('.nav a'), byId = {};
  navLinks.forEach(function (a) { byId[a.getAttribute('href').slice(1)] = a; });
  var here = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      navLinks.forEach(function (a) { a.classList.toggle('here', a === byId[e.target.id]); });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  $('main > section[id]').forEach(function (sec) { here.observe(sec); });

  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.25 });
  $('.viz, .gt, .paper, .priv, .note, .tile, .alt__cols, h2').forEach(function (el) { io.observe(el); });
})();
