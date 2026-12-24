/* الشاشات والتفاعل */
(function () {
  'use strict';
  var H = window.Horoof;
  var app = document.getElementById('app');
  var KEY = 'horoof-game';
  var ROUND = 10;
  var EXERCISES = [
    ['vowel', 'تشكيل أول حرف', 'بَ بُ بِ'],
    ['missing', 'الحرف الناقص', 'بـ؟ـت'],
    ['first', 'الصورة والحرف', null, 'duck'],
    ['read', 'الكلمة والصورة', 'بَيْت'],
    ['forms', 'أشكال الحرف', 'بـ ـبـ ـب'],
    ['order', 'رتّبي الحروف', 'ب ي ت']
  ];
  var PRAISE = ['برافو عليكي!', 'شاطرة!', 'ممتازة!', 'إنتي بطلة!', 'جميل جدًا!', 'هايل يا بطلة!'];
  var POS = { start: 'أول الكلمة', middle: 'وسط الكلمة', end: 'آخر الكلمة' };

  /* ---------- أدوات ---------- */
  function el(tag, cls, kids) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    [].concat(kids === undefined || kids === null ? [] : kids).forEach(function (k) {
      n.appendChild(typeof k === 'string' ? document.createTextNode(k) : k);
    });
    return n;
  }
  function button(cls, kids, onTap) {
    var b = el('button', cls, kids);
    b.type = 'button';
    b.addEventListener('click', onTap);
    return b;
  }
  function picture(name, cls) {
    var i = el('img', cls);
    i.src = 'assets/img/' + name + '.svg';
    i.alt = '';
    i.draggable = false;
    return i;
  }
  /* لمستين ورا بعض: التانية ما تتحسبش على اختيارات لسه ظاهرة */
  var openAt = 0;
  function holdTaps() { openAt = Date.now() + 400; }
  function tooSoon() { return Date.now() < openAt; }
  /* WebKit بيزحزح الحرف لو آخر حاجة في النص حركة، والفاصل ده بيمنعها */
  function vowelled(t) { return /[\u064B-\u0652]$/.test(t) ? t + '\u200C' : t; }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function show(screen, name) {
    app.className = name;
    app.textContent = '';
    app.appendChild(screen);
    holdTaps();
    window.scrollTo(0, 0);
  }

  /* ---------- الاختيارات المحفوظة على الجهاز ---------- */
  var state = { letters: [], types: H.TYPES.slice() };
  try {
    var saved = JSON.parse(localStorage.getItem(KEY)) || {};
    if (Array.isArray(saved.letters)) state.letters = H.LETTERS.filter(function (l) { return saved.letters.indexOf(l) >= 0; });
    if (Array.isArray(saved.types)) state.types = H.TYPES.filter(function (t) { return saved.types.indexOf(t) >= 0; });
  } catch (e) { /* التخزين مقفول: اللعبة تشتغل من غيره */ }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* عادي */ }
  }

  /* ---------- الصوت: ملف mp3 لكل كلمة، بيتحمّل وقت السؤال بس ---------- */
  var VERSION = '3';
  var sound = document.createElement('audio');
  var speakBtn = null;
  sound.preload = 'auto';
  function mark(cls) {
    if (!speakBtn) return;
    speakBtn.classList.toggle('playing', cls === 'playing');
    speakBtn.classList.toggle('failed', cls === 'failed');
  }
  sound.addEventListener('playing', function () { mark('playing'); });
  sound.addEventListener('ended', function () { mark(''); });
  sound.addEventListener('pause', function () { mark(''); });
  sound.addEventListener('error', function () { mark('failed'); });
  function loadWord(name) { sound.src = 'assets/audio/' + name + '.mp3?v=' + VERSION; }
  function hush() { sound.pause(); }
  /* لازم تتنادى من جوه اللمسة نفسها عشان iOS يسمح بالصوت */
  function say() {
    if (sound.error) sound.load(); // النت كان قاطع: نجرّب تاني
    try { sound.currentTime = 0; } catch (e) { /* لسه ما اتحمّلش */ }
    var p = sound.play();
    if (p && p.catch) {
      p.catch(function (e) { if (e.name !== 'AbortError') mark('failed'); });
    }
  }
  function speaker(name) {
    loadWord(name);
    speakBtn = button('speak', picture('ui-speaker'), say);
    speakBtn.setAttribute('aria-label', 'اسمعي الكلمة');
    return speakBtn;
  }

  /* ---------- شاشة الحروف ---------- */
  function home() {
    hush();
    var start = button('big go', 'يلا نلعب', function () { play(); });
    var note = el('p', 'note');
    note.setAttribute('role', 'status');
    var letterBtns = [];
    function toggle(list, x) {
      var i = list.indexOf(x);
      if (i < 0) list.push(x); else list.splice(i, 1);
    }
    function refresh() {
      letterBtns.forEach(function (b) { b.setAttribute('aria-pressed', state.letters.indexOf(b.value) >= 0); });
      start.disabled = !state.letters.length || !state.types.length;
      note.textContent = !state.letters.length ? 'اختاري حرف واحد على الأقل'
        : !state.types.length ? 'اختاري تدريب واحد على الأقل' : '';
      save();
    }
    var grid = el('div', 'letters', H.LETTERS.map(function (l) {
      var b = button('letter ar', l, function () { toggle(state.letters, l); refresh(); });
      b.value = l;
      letterBtns.push(b);
      return b;
    }));
    var list = el('div', 'types', EXERCISES.map(function (x) {
      var b = button('type', [el('span', 'type-icon ar', x[3] ? picture(x[3]) : x[2]), el('span', '', x[1])], function () {
        toggle(state.types, x[0]);
        b.setAttribute('aria-pressed', state.types.indexOf(x[0]) >= 0);
        refresh();
      });
      b.setAttribute('aria-pressed', state.types.indexOf(x[0]) >= 0);
      return b;
    }));
    var screen = el('div', 'home-in', [
      el('h1', '', 'لعبة الحروف'),
      el('section', 'card', [
        el('div', 'row', [
          el('h2', '', 'اختاري الحروف'),
          el('div', 'mini', [
            button('small', 'اختاري الكل', function () { state.letters = H.LETTERS.slice(); refresh(); }),
            button('small', 'امسحي', function () { state.letters = []; refresh(); })
          ])
        ]), grid]),
      el('section', 'card', [el('h2', '', 'اختاري التدريبات'), list]),
      el('div', 'bar', [note, start])
    ]);
    refresh();
    show(screen, 'home');
  }

  /* ---------- الجولة ---------- */
  /* زرار الرجوع بتاع الموبايل يرجّع لشاشة الحروف بدل ما يقفل اللعبة */
  function inRound() { return !!(history.state && history.state.round); }
  function leave() { if (inRound()) history.back(); else home(); }
  window.addEventListener('popstate', home);

  function play() {
    var round = H.makeRound(state.types, state.letters, ROUND);
    var at = 0;
    if (!round.length) return home();
    if (!inRound()) history.pushState({ round: true }, '');
    round.forEach(function (q) {
      (q.type === 'read' ? q.options : q.type === 'forms' ? q.slots.map(function (x) { return x.example || {}; }) : [q])
        .forEach(function (o) { if (o.img) new Image().src = 'assets/img/' + o.img + '.svg'; });
    });
    (function step() {
      if (at >= round.length) return finish(round.length);
      question(round[at], at, round.length, function () { at++; step(); });
    })();
  }

  function question(q, at, total, next) {
    hush();
    speakBtn = null;
    var stars = [];
    for (var i = 0; i < total; i++) stars.push(picture('star', i < at ? 'on' : ''));
    var starRow = el('div', 'stars', stars);
    starRow.setAttribute('role', 'img');
    starRow.setAttribute('aria-label', 'النجوم: ' + at + ' من ' + total);
    var top = el('header', 'top', [button('small back', 'رجوع', leave), starRow]);

    var ask = el('p', 'ask');
    var wordBox = el('div', 'word ar');
    var stage = el('div', 'stage');
    var area = el('div', 'answers');
    var msg = el('p', 'msg');
    msg.setAttribute('role', 'status');
    var nextBtn = button('big next', at + 1 < total ? 'يلا نكمل' : 'شوفي نجومك', next);
    nextBtn.hidden = true;
    var foot = el('footer', 'foot', [msg, nextBtn]);
    var misses = 0;

    function setWord(kids) {
      wordBox.textContent = '';
      [].concat(kids).forEach(function (k) { wordBox.appendChild(typeof k === 'string' ? document.createTextNode(k) : k); });
    }
    /* right(): الزرار الصح دلوقتي، ينوّر بعد غلطتين */
    function wrong(btn, right) {
      misses++;
      msg.className = 'msg try';
      msg.textContent = misses < 2 ? 'جرّبي تاني' : 'بصّي على اللي منوّر';
      btn.classList.remove('shake');
      void btn.offsetWidth;
      btn.classList.add('shake');
      if (misses >= 2) right().classList.add('glow');
    }
    function stepDone() {
      misses = 0;
      msg.textContent = '';
      [].forEach.call(area.querySelectorAll('.glow'), function (b) { b.classList.remove('glow'); });
    }
    function solved() {
      stepDone();
      [].forEach.call(area.querySelectorAll('button'), function (b) { b.disabled = true; });
      if (q.word) {
        setWord(vowelled(q.word));
        wordBox.classList.add('pop');
        say();
      }
      stars[at].className = 'on pop';
      msg.className = 'msg good';
      msg.textContent = pick(PRAISE);
      nextBtn.hidden = false;
      nextBtn.focus({ preventScroll: true });
    }
    /* اختيارات فيها واحد صح */
    function choices(options, cls, done) {
      holdTaps();
      area.textContent = '';
      area.className = 'answers n' + options.length + (cls ? ' ' + cls : '');
      var rightBtn;
      options.forEach(function (o, n) {
        var b = button('opt ar', o.img ? picture(o.img) : vowelled(o.text), function () {
          if (tooSoon()) return;
          if (!o.ok) return wrong(b, function () { return rightBtn; });
          b.classList.add('right');
          done(b);
        });
        if (o.img) b.setAttribute('aria-label', 'صورة ' + (n + 1));
        if (o.ok) rightBtn = b;
        area.appendChild(b);
      });
    }

    var pic = q.img && q.type !== 'read' ? picture(q.img, 'pic') : null;
    if (pic) stage.appendChild(pic);
    if (q.word) stage.appendChild(speaker(q.img));

    if (q.type === 'vowel') {
      ask.textContent = 'اختاري تشكيل أول حرف';
      setWord(q.prompt);
      choices(q.options, '', solved);
    } else if (q.type === 'first') {
      ask.textContent = 'الكلمة بتبدأ بحرف إيه؟';
      setWord(el('span', 'hole', '؟'));
      choices(q.options, '', solved);
    } else if (q.type === 'read') {
      ask.textContent = 'اقري الكلمة واختاري صورتها';
      setWord(vowelled(q.word));
      choices(q.options, 'pics', solved);
    } else if (q.type === 'missing') {
      ask.textContent = 'إيه الحرف الناقص؟';
      setWord([el('span', '', q.gap.before), el('span', 'hole', '؟'), el('span', '', q.gap.after)]);
      choices(q.options, '', function () {
        stepDone();
        ask.textContent = '';
        ask.appendChild(document.createTextNode('شاطرة! اختاري شكل '));
        ask.appendChild(el('b', 'ar', q.ch));
        ask.appendChild(document.createTextNode(' في الكلمة'));
        choices(q.forms, '', solved);
      });
    } else if (q.type === 'forms') {
      formsQuestion();
    } else {
      orderQuestion();
    }

    function formsQuestion() {
      ask.textContent = 'المسي الشكل المناسب للمكان المنوّر';
      stage.appendChild(el('div', 'hero ar', q.ch));
      var active = -1, left = q.slots.length, tiles = [];
      var slots = q.slots.map(function (s, i) {
        // الشَرطة بتبيّن الحرف متوصّل من أنهي ناحية
        var box = el('span', 'slot-box ar join-' + s.form, el('i', '', '؟'));
        var b = button('slot', [el('span', 'slot-name', POS[s.pos]), box, el('span', 'slot-ex ar')], function () { if (!tooSoon()) focus(i); });
        return { s: s, b: b, box: box, ex: b.lastChild, done: false };
      });
      function focus(i) {
        if (slots[i].done || i === active) return;
        active = i;
        stepDone();
        slots.forEach(function (x, n) { x.b.classList.toggle('active', n === i); });
      }
      // مفيش كلمة مناسبة لشكل من الأشكال: مكان المثال ما يظهرش فاضي
      slots.forEach(function (x) { if (!x.s.example) x.b.classList.add('no-ex'); });
      wordBox.className = 'slots n' + slots.length;
      setWord(slots.map(function (x) { return x.b; }));
      area.className = 'answers n' + q.options.length;
      tiles = q.options.map(function (o) {
        var b = button('opt ar', o.text, function () {
          if (tooSoon()) return;
          var x = slots[active];
          if (o.form !== x.s.form) {
            return wrong(b, function () { return tiles.filter(function (t) { return t.o.form === x.s.form; })[0].b; });
          }
          x.done = true;
          x.b.classList.remove('active');
          x.b.classList.add('done');
          x.b.disabled = true;
          x.box.className = 'slot-box ar';
          x.box.textContent = o.text;
          if (x.s.example) {
            x.ex.appendChild(picture(x.s.example.img));
            x.ex.appendChild(document.createTextNode(vowelled(x.s.example.w)));
          }
          b.disabled = true;
          b.classList.add('used');
          left--;
          stepDone();
          if (!left) return solved();
          focus(slots.map(function (y) { return y.done; }).indexOf(false));
          msg.className = 'msg good';
          msg.textContent = 'صح! كمّلي';
        });
        area.appendChild(b);
        return { o: o, b: b };
      });
      focus(0);
    }

    function orderQuestion() {
      ask.textContent = 'المسي الحروف بالترتيب';
      var placed = 0;
      var boxes = q.answer.map(function () { return el('span', 'hole', ''); });
      boxes[0].classList.add('now');
      setWord(boxes);
      wordBox.classList.add('spell');
      area.className = 'answers n' + q.options.length;
      var tiles = q.options.map(function (o) {
        var b = button('opt ar', o.text, function () {
          if (tooSoon()) return;
          if (o.text !== q.answer[placed]) {
            return wrong(b, function () {
              return tiles.filter(function (t) { return !t.b.disabled && t.o.text === q.answer[placed]; })[0].b;
            });
          }
          boxes[placed].textContent = o.text;
          boxes[placed].className = 'hole full';
          b.disabled = true;
          b.classList.add('used');
          placed++;
          stepDone();
          if (placed < q.answer.length) return boxes[placed].classList.add('now');
          wordBox.classList.remove('spell');
          solved();
        });
        area.appendChild(b);
        return { o: o, b: b };
      });
    }

    var main = el('div', 'board ' + q.type, [
      el('div', 'show', [stage, wordBox]),
      el('div', 'do', [ask, area, foot])
    ]);
    show(el('div', 'play-in', [top, main]), 'play');
  }

  function finish(n) {
    hush();
    var row = el('div', 'final-stars');
    for (var i = 0; i < n; i++) row.appendChild(picture('star'));
    show(el('div', 'end-in', [
      picture('ui-party', 'party'),
      el('h1', '', 'برافو يا بطلة!'),
      el('p', 'lead', 'كسبتي كل النجوم'),
      row,
      button('big go', 'العبي تاني', play),
      button('small', 'اختاري حروف تانية', leave)
    ]), 'end');
  }

  /* ارتفاع الجزء الظاهر فعلًا للمتصفحات القديمة اللي مفيهاش dvh */
  function fit() { document.documentElement.style.setProperty('--h', window.innerHeight + 'px'); }
  window.addEventListener('resize', fit);
  fit();

  home();
})();
