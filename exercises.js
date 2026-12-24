/* توليد الأسئلة: منطق بس، من غير شاشات، عشان يتجرّب في Node. */
(function (root) {
  'use strict';
  var WORDS = typeof module !== 'undefined' ? require('./words.js') : root.Horoof.WORDS;

  var ALIF = 'أ';
  var LETTERS = 'أبتثجحخدذرزسشصضطظعغفقكلمنهوي'.split('');
  var TYPES = ['vowel', 'missing', 'first', 'read', 'forms', 'order'];
  var FATHA = '\u064E', DAMMA = '\u064F', KASRA = '\u0650';
  var HARAKAT = [FATHA, DAMMA, KASRA];
  var MARK = /[\u064B-\u0652]/;
  var TATWEEL = '\u0640'; // WebKit بيتجاهل ZWJ في أول النص، والشرطة شغالة في الكل
  // حروف ما بتوصلش باللي بعدها
  var NO_JOIN_NEXT = 'اأإآدذرزوؤةىء';
  // حروف نطقها قريب عند الأطفال: ما بتظهرش كاختيار غلط لبعض
  var SOUND = { 'ث': 'تس', 'ت': 'ثط', 'ذ': 'دز', 'د': 'ذض', 'ظ': 'ضز', 'ض': 'ظد', 'ق': 'أك', 'ط': 'ت',
    'أ': 'قع', 'ز': 'ذظ', 'س': 'ثص', 'ص': 'س', 'ع': 'أ', 'ك': 'ق', 'ح': 'ه', 'ه': 'ح' };

  /* الكلمة -> [{ch, marks}] */
  function split(word) {
    var out = [];
    word.split('').forEach(function (c) {
      if (MARK.test(c)) out[out.length - 1].marks += c;
      else out.push({ ch: c, marks: '' });
    });
    return out;
  }
  function join(units) {
    return units.map(function (u) { return u.ch + u.marks; }).join('');
  }
  /* ا أ إ آ كلهم حرف الألف. ة ى ء ئ ؤ مش أهداف */
  function letterOf(ch) {
    if ('اأإآ'.indexOf(ch) >= 0) return ALIF;
    return LETTERS.indexOf(ch) >= 0 ? ch : '';
  }
  function joinsNext(ch) { return NO_JOIN_NEXT.indexOf(ch) < 0; }

  function formText(ch, form) {
    var before = form === 'medial' || form === 'final';
    var after = form === 'initial' || form === 'medial';
    return (before ? TATWEEL : '') + ch + (after ? TATWEEL : '');
  }
  function formsOf(ch) {
    return joinsNext(ch) ? ['initial', 'medial', 'final', 'isolated'] : ['isolated', 'final'];
  }
  function formAt(units, i) {
    var prev = i > 0 && joinsNext(units[i - 1].ch) && units[i].ch !== 'ء';
    var next = i < units.length - 1 && joinsNext(units[i].ch) && units[i + 1].ch !== 'ء';
    return prev ? (next ? 'medial' : 'final') : (next ? 'initial' : 'isolated');
  }
  /* الكلمة حوالين مكان فاضي، والحروف تفضل متوصلة صح */
  function gap(units, i) {
    var f = formAt(units, i);
    var before = join(units.slice(0, i)), after = join(units.slice(i + 1));
    if (f === 'medial' || f === 'final') before += TATWEEL;
    if (f === 'medial' || f === 'initial') after = TATWEEL + after;
    return { before: before, after: after };
  }

  var BANK = WORDS.map(function (x, id) {
    var units = split(x.w);
    var haraka = units[0].marks.split('').filter(function (m) { return HARAKAT.indexOf(m) >= 0; })[0];
    return { id: id, w: x.w, img: x.img, groups: x.group.split(' ').filter(Boolean), alt: x.alt.split('').map(letterOf),
      units: units, letter: letterOf(units[0].ch), haraka: haraka };
  });

  /* كل الأسئلة الممكنة لحرف في تدريب */
  function candidates(type, L) {
    var own = BANK.filter(function (e) { return e.letter === L; });
    if (type === 'vowel') {
      // كرسي الهمزة تحت (إ) يفضح الإجابة، فالألف هنا بالفتحة والضمة بس
      return own.filter(function (e) { return e.units[0].ch !== 'إ'; })
        .map(function (e) { return { e: e }; });
    }
    if (type === 'first' || type === 'read') return own.map(function (e) { return { e: e }; });
    if (type === 'forms') return [{ e: null }];
    if (type === 'missing') {
      var out = [];
      BANK.forEach(function (e) {
        e.units.forEach(function (u, i) { if (letterOf(u.ch) === L) out.push({ e: e, i: i }); });
      });
      return out;
    }
    var short = function (e) { return e.units.length === 3 || e.units.length === 4; };
    var mine = own.filter(short);
    if (mine.length < 3) {
      mine = BANK.filter(function (e) {
        return short(e) && e.units.some(function (u) { return letterOf(u.ch) === L; });
      });
    }
    return mine.map(function (e) { return { e: e }; });
  }

  function shuffle(a, rng) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1)), t = a[i];
      a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  /* حرفين غلط: من الحروف المختارة الأول، ولو مش كفاية من باقي الحروف */
  function wrongLetters(L, e, selected, rng) {
    var bad = [L].concat(e.alt, (SOUND[L] || '').split(''));
    var ok = function (x) { return bad.indexOf(x) < 0; };
    var mine = shuffle(selected.filter(ok), rng);
    var rest = shuffle(LETTERS.filter(function (x) { return ok(x) && selected.indexOf(x) < 0; }), rng);
    return mine.concat(rest).slice(0, 2);
  }

  function similar(a, b) {
    return a.img === b.img || a.groups.some(function (g) { return b.groups.indexOf(g) >= 0; });
  }

  function wrongWords(e, selected, rng) {
    var all = shuffle(BANK, rng), out = [];
    var mine = all.filter(function (x) { return selected.indexOf(x.letter) >= 0; });
    // واحدة من الحروف المختارة وواحدة من كل البنك، عشان الصور تتغيّر
    [mine.concat(all), selected.length > 2 ? mine.concat(all) : all].forEach(function (pool) {
      var pick = pool.filter(function (x) {
        return x.id !== e.id && !similar(x, e) && out.every(function (o) { return o.id !== x.id && !similar(o, x); });
      })[0];
      out.push(pick);
    });
    return out;
  }

  /* كلمة فيها نفس الشكل بالظبط (ا غير أ) */
  function example(ch, form, rng) {
    var hits = [];
    BANK.forEach(function (e) {
      e.units.forEach(function (u, i) {
        if (u.ch !== ch || formAt(e.units, i) !== form) return;
        var last = e.units.length - 1;
        if (form === 'medial' ? i > 0 && i < last : form === 'final' ? i === last : i === 0) hits.push(e);
      });
    });
    var h = shuffle(hits, rng)[0];
    return h ? { w: h.w, img: h.img } : null;
  }

  /* الحروف دي ديلها تحت السطر بيلخبط الكسرة: بنكتبها زي أول الكلمة (حِـ) */
  function withHaraka(ch, h) { return ch + h + ('جحخعغي'.indexOf(ch) >= 0 ? TATWEEL : ''); }

  function build(type, L, cand, selected, rng) {
    var e = cand.e, q = { type: type, letter: L };
    if (e) { q.word = e.w; q.img = e.img; q.id = e.id; }
    if (type === 'vowel') {
      q.prompt = e.units[0].ch + e.w.slice(e.units[0].ch.length + e.units[0].marks.length);
      var hs = L === ALIF ? [FATHA, DAMMA] : HARAKAT;
      q.options = shuffle(hs, rng).map(function (h) {
        return { text: withHaraka(e.units[0].ch, h), ok: h === e.haraka };
      });
    } else if (type === 'first' || type === 'missing') {
      var ch = type === 'first' ? e.units[0].ch : e.units[cand.i].ch;
      q.options = shuffle([{ text: ch, ok: true }].concat(
        wrongLetters(L, e, selected, rng).map(function (x) { return { text: x, ok: false }; })), rng);
      if (type === 'missing') {
        q.index = cand.i;
        q.ch = ch;
        q.gap = gap(e.units, cand.i);
        var right = formAt(e.units, cand.i);
        q.forms = shuffle(formsOf(ch), rng).map(function (f) {
          return { text: formText(ch, f), ok: f === right };
        });
      }
    } else if (type === 'read') {
      q.options = shuffle([e].concat(wrongWords(e, selected, rng)), rng).map(function (x) {
        return { img: x.img, ok: x.id === e.id };
      });
    } else if (type === 'forms') {
      var shown = L === ALIF ? 'ا' : L;
      var slots = joinsNext(shown)
        ? [['start', 'initial'], ['middle', 'medial'], ['end', 'final']]
        : [['start', 'isolated'], ['end', 'final']];
      q.ch = shown;
      q.slots = slots.map(function (s) {
        return { pos: s[0], form: s[1], text: formText(shown, s[1]), example: example(shown, s[1], rng) };
      });
      q.options = shuffle(q.slots, rng).map(function (s) { return { text: s.text, form: s.form }; });
    } else {
      q.answer = e.units.map(function (u) { return u.ch; });
      var tiles;
      do { tiles = shuffle(q.answer, rng); } while (tiles.join('') === q.answer.join(''));
      q.options = tiles.map(function (t) { return { text: t }; });
    }
    return q;
  }

  /* جولة: الحروف والتدريبات والكلمات تتوزع بالتساوي، ومن غير كلمة ورا نفسها */
  function makeRound(types, letters, n, rng) {
    rng = rng || Math.random;
    n = n || 10;
    var sel = LETTERS.filter(function (l) { return letters.indexOf(l) >= 0; });
    var ts = TYPES.filter(function (t) { return types.indexOf(t) >= 0; });
    if (!sel.length || !ts.length) return [];
    // تدريب الأشكال لوحده سؤاله واحد لكل حرف: جولة أقصر بدل ما يتكرر عشر مرات
    if (ts.length === 1 && ts[0] === 'forms') n = Math.min(n, Math.max(3, sel.length * 2));
    var used = {}, round = [], prev = null;
    function count(k) { return used[k] || 0; }
    function least(items, key) {
      var min = Math.min.apply(null, items.map(function (x) { return count(key(x)); }));
      return shuffle(items.filter(function (x) { return count(key(x)) === min; }), rng)[0];
    }
    function bump(k) { used[k] = count(k) + 1; }
    while (round.length < n) {
      var t = least(ts, function (x) { return 't' + x; });
      var L = least(sel, function (x) { return t + x; });
      var cs = candidates(t, L);
      var fresh = cs.filter(function (c) { return !c.e || c.e.id !== prev; });
      if (fresh.length) cs = fresh;
      var c = least(cs, function (x) { return 'w' + (x.e ? x.e.id : ''); });
      if (c.e) {
        // نفس الكلمة ممكن يكون فيها الحرف مرتين: اختاري مكان منهم
        c = shuffle(cs.filter(function (x) { return x.e === c.e; }), rng)[0];
        bump('w' + c.e.id);
        prev = c.e.id;
      }
      bump('t' + t); bump(t + L);
      round.push(build(t, L, c, sel, rng));
    }
    return round;
  }

  var api = { LETTERS: LETTERS, TYPES: TYPES, BANK: BANK, makeRound: makeRound, candidates: candidates,
    split: split, letterOf: letterOf, formAt: formAt, formsOf: formsOf, formText: formText, gap: gap,
    similar: similar, SOUND: SOUND };
  root.Horoof = root.Horoof || {};
  Object.keys(api).forEach(function (k) { root.Horoof[k] = api[k]; });
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
