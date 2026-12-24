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
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function show(screen, name) {
    app.className = name;
    app.textContent = '';
    app.appendChild(screen);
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

  /* ---------- الصوت: صوت الجهاز نفسه بس ---------- */
  var synth = window.speechSynthesis, voice = null;
  function findVoice() {
    var ar = (synth.getVoices() || []).filter(function (v) {
      return /^ar([-_]|$)/i.test(v.lang) && v.localService !== false;
    });
    voice = ar.filter(function (v) { return /^ar[-_]EG/i.test(v.lang); })[0] || ar[0] || null;
    document.documentElement.classList.toggle('has-voice', !!voice);
  }
  if (synth && window.SpeechSynthesisUtterance) {
    findVoice();
    if (synth.addEventListener) synth.addEventListener('voiceschanged', findVoice);
    else synth.onvoiceschanged = findVoice;
  }
  function say(word) {
    if (!voice || !word) return;
    var u = new SpeechSynthesisUtterance(word);
    u.voice = voice;
    u.lang = voice.lang;
    u.rate = 0.8;
    synth.cancel();
    synth.speak(u);
  }
  function speaker(word) {
    var b = button('speak', picture('ui-speaker'), function () { say(word); });
    b.setAttribute('aria-label', 'اسمعي الكلمة');
    return b;
  }

  /* ---------- شاشة الحروف ---------- */
  function home() {
    if (synth) synth.cancel();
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
  function play() {
    var round = H.makeRound(state.types, state.letters, ROUND);
    var at = 0;
    if (!round.length) return home();
    round.forEach(function (q) {
      (q.type === 'read' ? q.options : [q]).forEach(function (o) { if (o.img) new Image().src = 'assets/img/' + o.img + '.svg'; });
    });
    (function step() {
      if (at >= round.length) return finish(round.length);
      question(round[at], at, function () { at++; step(); });
    })();
  }

  function question(q, at, next) {
    var stars = [];
    for (var i = 0; i < ROUND; i++) stars.push(picture('star', i < at ? 'on' : ''));
    var starRow = el('div', 'stars', stars);
    starRow.setAttribute('role', 'img');
    starRow.setAttribute('aria-label', 'النجوم: ' + at + ' من ' + ROUND);
    var top = el('header', 'top', [button('small back', 'رجوع', home), starRow]);

    var ask = el('p', 'ask');
    var wordBox = el('div', 'word ar');
    var stage = el('div', 'stage');
    var area = el('div', 'answers');
    var msg = el('p', 'msg');
    msg.setAttribute('role', 'status');
    var nextBtn = button('big next', at + 1 < ROUND ? 'يلا نكمل' : 'شوفي نجومك', next);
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
        setWord(q.word);
        wordBox.classList.add('pop');
        say(q.word);
      }
      stars[at].className = 'on pop';
      msg.className = 'msg good';
      msg.textContent = pick(PRAISE);
      nextBtn.hidden = false;
      nextBtn.focus({ preventScroll: true });
    }
    /* اختيارات فيها واحد صح */
    function choices(options, cls, done) {
      area.textContent = '';
      area.className = 'answers n' + options.length + (cls ? ' ' + cls : '');
      var rightBtn;
      options.forEach(function (o, n) {
        var b = button('opt ar', o.img ? picture(o.img) : o.text, function () {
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
    if (q.word) stage.appendChild(speaker(q.word));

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
      setWord(q.word);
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
      var active = 0, left = q.slots.length, tiles = [];
      var slots = q.slots.map(function (s, i) {
        // الشَرطة بتبيّن الحرف متوصّل من أنهي ناحية
        var box = el('span', 'slot-box ar join-' + s.form, el('i', '', '؟'));
        var b = button('slot', [el('span', 'slot-name', POS[s.pos]), box, el('span', 'slot-ex ar')], function () { focus(i); });
        return { s: s, b: b, box: box, ex: b.lastChild, done: false };
      });
      function focus(i) {
        if (slots[i].done) return;
        active = i;
        misses = 0;
        tiles.forEach(function (t) { t.b.classList.remove('glow'); });
        slots.forEach(function (x, n) { x.b.classList.toggle('active', n === i); });
      }
      wordBox.className = 'slots n' + slots.length;
      setWord(slots.map(function (x) { return x.b; }));
      area.className = 'answers n' + q.options.length;
      tiles = q.options.map(function (o) {
        var b = button('opt ar', o.text, function () {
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
            x.ex.appendChild(document.createTextNode(x.s.example.w));
          }
          b.disabled = true;
          b.classList.add('used');
          left--;
          stepDone();
          if (!left) return solved();
          msg.className = 'msg good';
          msg.textContent = 'صح! كمّلي';
          focus(slots.map(function (y) { return y.done; }).indexOf(false));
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
    var row = el('div', 'final-stars');
    for (var i = 0; i < n; i++) row.appendChild(picture('star'));
    show(el('div', 'end-in', [
      picture('ui-party', 'party'),
      el('h1', '', 'برافو يا بطلة!'),
      el('p', 'lead', 'كسبتي كل النجوم'),
      row,
      button('big go', 'العبي تاني', play),
      button('small', 'اختاري حروف تانية', home)
    ]), 'end');
  }

  home();
})();
