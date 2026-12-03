(function () {
  'use strict';
  var $ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Edutecnik's first words write themselves in, as in the app. */
  var vt = document.querySelector('.voice__t');
  if (vt && !reduced) vt.innerHTML = vt.textContent.split(' ').map(function (w, i) {
    return '<span class="w" style="animation-delay:' + (300 + i * 45) + 'ms">' + w + '</span>';
  }).join(' ');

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
    requestAnimationFrame(function () { current.classList.add('on'); });
  }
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
