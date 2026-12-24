/* node --test tests/ */
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const WORDS = require('../words.js');
const H = require('../exercises.js');
const ROOT = path.join(__dirname, '..');
const F = '\u064E', D = '\u064F', K = '\u0650', SUKUN = '\u0652', SHADDA = '\u0651';

function seeded(seed) {
  return () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

test('28 letters, each with at least 3 words that start with it', () => {
  assert.equal(H.LETTERS.length, 28);
  for (const L of H.LETTERS) {
    const n = H.BANK.filter((e) => e.letter === L).length;
    assert.ok(n >= 3, `${L} has ${n}`);
  }
});

test('no repeated words or pictures, and every picture exists', () => {
  assert.equal(new Set(WORDS.map((x) => x.w)).size, WORDS.length);
  assert.equal(new Set(WORDS.map((x) => x.img)).size, WORDS.length);
  for (const x of WORDS) assert.ok(fs.existsSync(path.join(ROOT, 'assets/img', x.img + '.svg')), x.img);
});

test('every word has its sound file, and no sound file is left over', () => {
  const dir = path.join(ROOT, 'assets/audio');
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.mp3'));
  assert.deepEqual(files.sort(), WORDS.map((x) => x.img + '.mp3').sort());
  let total = 0;
  for (const f of files) {
    const b = fs.readFileSync(path.join(dir, f));
    total += b.length;
    assert.ok(b.length > 2500 && b.length < 25000, `${f}: ${b.length} bytes`);
    assert.ok((b[0] === 0xff && (b[1] & 0xe0) === 0xe0) || b.toString('latin1', 0, 3) === 'ID3', `${f} is mp3`);
  }
  assert.ok(total < 2000000, `sounds are ${total} bytes together`);
});

/* قائمة ثابتة مكتوبة بالإيد: لو كلمة أو حركة أو صورة اتغيرت بالغلط الاختبار يقع */
test('known words keep their first vowel and picture', () => {
  const known = [
    ['أَسَد', F, 'lion'], ['أُذُن', D, 'ear'], ['إِبْرَة', K, 'needle'], ['بَيْت', F, 'house'], ['بُومَة', D, 'owl'],
    ['بِطِّيخ', K, 'watermelon'], ['تُفَّاحَة', D, 'apple'], ['ثَعْلَب', F, 'fox'], ['جَمَل', F, 'camel'], ['جُبْن', D, 'cheese'],
    ['جِسْر', K, 'bridge'], ['حِصَان', K, 'horse'], ['خُبْز', D, 'bread'], ['دُبّ', D, 'bear'], ['ذِئْب', K, 'wolf'],
    ['رُمَّان', D, 'pomegranate'], ['زَرَافَة', F, 'giraffe'], ['سَمَكَة', F, 'fish'], ['شَمْس', F, 'sun'], ['صُنْدُوق', D, 'box'],
    ['ضِفْدَع', K, 'frog'], ['طِفْل', K, 'baby'], ['ظَرْف', F, 'envelope'], ['عِنَب', K, 'grapes'], ['غُرَاب', D, 'crow'],
    ['فِيل', K, 'elephant'], ['قُفْل', D, 'lock'], ['قِطَّة', K, 'cat'], ['كَلْب', F, 'dog'], ['لِسَان', K, 'tongue'],
    ['مِفْتَاح', K, 'key'], ['نَحْلَة', F, 'bee'], ['نَخْلَة', F, 'palm'], ['هِلَال', K, 'crescent'], ['وَرْدَة', F, 'rose'], ['يَد', F, 'hand']
  ];
  for (const [w, v, img] of known) {
    const e = H.BANK.find((x) => x.w === w.normalize('NFC'));
    assert.ok(e, `${w} is in the bank`);
    assert.equal(e.img, img, w);
    assert.equal(e.haraka, v, w);
  }
});

test('look-alike pictures and other names of a picture are declared', () => {
  const by = (img) => H.BANK.find((e) => e.img === img);
  for (const [a, b] of [['gift', 'box'], ['tomato', 'apple'], ['apple', 'pomegranate'], ['window', 'picture'], ['sun', 'shadow'],
    ['sun', 'pyramid'], ['pyramid', 'triangle'], ['shadow', 'boy'], ['egg', 'nest'], ['arrow', 'nail'], ['parrot', 'bird']]) {
    assert.ok(H.similar(by(a), by(b)), `${a}/${b}`);
  }
  for (const [img, l] of [['bottle', 'أ'], ['tongue', 'ب'], ['dragon', 'د'], ['needle', 'خ'], ['scarf', 'س']]) {
    assert.ok(by(img).alt.includes(l), `${img} ${l}`);
  }
});

test('vowelling is complete and consistent', () => {
  for (const { w } of WORDS) {
    assert.match(w, /^[\u0621-\u063A\u0641-\u0652]+$/, w);
    assert.equal(w, w.normalize('NFC'), `${w}: one spelling order for marks`);
    const u = H.split(w);
    u.forEach((x, i) => {
      const last = i === u.length - 1;
      const next = u[i + 1];
      const v = x.marks.replace(SHADDA, '');
      assert.ok(v.length <= 1, `${w}: two vowels on ${x.ch}`);
      if (last) return assert.equal(v, '', `${w}: last letter carries no vowel`);
      const prevV = i ? u[i - 1].marks.replace(SHADDA, '') : '';
      const long = i > 0 && ((x.ch === 'ا' && prevV === F) || (x.ch === 'و' && prevV === D) || (x.ch === 'ي' && prevV === K));
      if (long && !x.marks) return;
      assert.ok([F, D, K, SUKUN].includes(v), `${w}: ${x.ch} has no vowel`);
      if (next.ch === 'ا' || next.ch === 'ة') assert.equal(v === F || next.ch === 'ة' && x.ch === 'ا', true, `${w}: fatha before ${next.ch}`);
      if (x.ch === 'إ') assert.equal(v, K, w);
      if (x.ch === 'أ') assert.notEqual(v, K, w);
    });
    assert.ok([F, D, K].includes(u[0].marks), `${w}: first letter has one short vowel`);
  }
});

function check(q, sel) {
  const tag = JSON.stringify(q);
  const texts = q.options.map((o) => o.text || o.img);
  if (q.type !== 'order') assert.equal(new Set(texts).size, texts.length, 'repeated option ' + tag);
  if (['vowel', 'missing', 'first', 'read'].includes(q.type)) {
    assert.equal(q.options.filter((o) => o.ok).length, 1, 'one right answer ' + tag);
  }
  const e = q.word && H.BANK[q.id];
  if (q.type === 'vowel') {
    assert.equal(q.options.length, q.letter === 'أ' ? 2 : 3);
    assert.ok(!/[\u064B-\u0652]/.test(q.prompt[1]), 'first letter is bare ' + tag);
    assert.ok(!/إ/.test(q.prompt + texts.join('')), 'hamza seat gives it away ' + tag);
    assert.ok(q.word.startsWith(q.options.find((o) => o.ok).text.replace('ـ', '')));
  }
  if (q.type === 'first' || q.type === 'missing') {
    assert.equal(q.options.length, 3);
    for (const o of q.options) {
      if (o.ok) { assert.equal(H.letterOf(o.text), q.letter); continue; }
      assert.notEqual(H.letterOf(o.text), q.letter);
      assert.ok(!e.alt.includes(o.text), 'other name of the picture ' + tag);
    }
  }
  if (q.type === 'first') assert.equal(H.letterOf(q.word[0]), q.letter);
  if (q.type === 'missing') {
    const joins = !'اأإدذرزو'.includes(q.ch);
    assert.equal(q.forms.length, joins ? 4 : 2, tag);
    assert.equal(new Set(q.forms.map((f) => f.text)).size, q.forms.length);
    assert.equal(q.forms.filter((f) => f.ok).length, 1);
    assert.equal(H.letterOf(e.units[q.index].ch), q.letter);
    // الوصلات حوالين الفراغ هي نفس وصلات الشكل الصح
    const right = q.forms.find((f) => f.ok).text;
    assert.equal(right.startsWith('ـ'), q.gap.before.endsWith('\u0640'));
    assert.equal(right.endsWith('ـ'), q.gap.after.startsWith('\u0640'));
    const m = e.units[q.index].marks;
    assert.equal((q.gap.before + q.ch + m + q.gap.after).replace(/\u0640/g, ''), q.word);
  }
  if (q.type === 'read') {
    assert.equal(q.options.length, 3);
    assert.equal(q.options.find((o) => o.ok).img, q.img, 'the right picture ' + tag);
    assert.equal(WORDS.find((x) => x.w === q.word).img, q.img);
    const es = q.options.map((o) => H.BANK.find((b) => b.img === o.img));
    es.forEach((a, i) => es.slice(i + 1).forEach((b) => assert.ok(!H.similar(a, b), 'similar pictures ' + tag)));
  }
  if (q.type === 'forms') {
    const n = 'ادذرزو'.includes(q.ch) ? 2 : 3;
    assert.equal(q.slots.length, n);
    assert.equal(q.options.length, n);
    // الشكل الصح مكتوب هنا من غير ما نسأل الكود نفسه
    const want = n === 2 ? { start: q.ch, end: 'ـ' + q.ch } : { start: q.ch + 'ـ', middle: 'ـ' + q.ch + 'ـ', end: 'ـ' + q.ch };
    assert.deepEqual(q.slots.map((s) => s.pos), Object.keys(want));
    for (const s of q.slots) {
      const o = q.options.filter((x) => x.form === s.form);
      assert.equal(o.length, 1);
      assert.equal(o[0].text, want[s.pos], tag);
      assert.equal(s.text, want[s.pos], tag);
    }
  }
  if (q.type === 'order') {
    assert.equal(q.answer.join(''), q.word.replace(/[\u064B-\u0652]/g, ''), 'letters in word order ' + tag);
    assert.ok(q.answer.length === 3 || q.answer.length === 4, tag);
    assert.deepEqual([...texts].sort(), [...q.answer].sort());
    assert.notEqual(texts.join(''), q.answer.join(''));
    assert.ok(q.answer.some((c) => H.letterOf(c) === q.letter));
  }
  assert.ok(sel.includes(q.letter));
}

for (const type of H.TYPES) {
  test(`${type}: every letter alone, many rounds`, () => {
    H.LETTERS.forEach((L, i) => {
      const rng = seeded(1000 + i);
      const seen = new Set();
      for (let r = 0; r < 60; r++) {
        const round = H.makeRound([type], [L], 10, rng);
        assert.equal(round.length, type === 'forms' ? 3 : 10);
        round.forEach((q, k) => {
          check(q, [L]);
          seen.add(q.word);
          if (k && q.word) assert.notEqual(q.word, round[k - 1].word, 'same word twice in a row');
        });
      }
      const want = new Set(H.candidates(type, L).map((c) => c.e && c.e.w));
      assert.equal(seen.size, want.size, `${type} ${L}: every word is reachable`);
    });
  });
}

test('mixed rounds use all chosen exercises, and chosen letters as wrong options', () => {
  const rng = seeded(7);
  for (let r = 0; r < 400; r++) {
    const sel = H.LETTERS.filter(() => rng() < 0.3);
    if (!sel.length) continue;
    const round = H.makeRound(H.TYPES, sel, 10, rng);
    assert.equal(round.length, 10);
    assert.equal(new Set(round.map((q) => q.type)).size, 6);
    round.forEach((q) => check(q, sel));
  }
  for (const q of H.makeRound(['first'], ['ب', 'م', 'ل'], 10, rng)) {
    for (const o of q.options) assert.ok('بمل'.includes(o.text) || H.BANK[q.id].alt.length, o.text);
  }
});

test('letter forms in known words', () => {
  const f = (w, i) => H.formAt(H.split(w), i);
  assert.equal(f('بَيْت', 0), 'initial');
  assert.equal(f('بَيْت', 1), 'medial');
  assert.equal(f('بَيْت', 2), 'final');
  assert.equal(f('وَرْدَة', 2), 'isolated');
  assert.equal(f('غُرَاب', 3), 'isolated');
  assert.equal(f('قِرْد', 1), 'final');
  assert.equal(f('ذِئْب', 2), 'final');
  assert.equal(f('حِذَاء', 1), 'final');
});

test('nothing to ask without letters or exercises', () => {
  assert.deepEqual(H.makeRound(H.TYPES, [], 10), []);
  assert.deepEqual(H.makeRound([], ['ب'], 10), []);
});

test('all page files carry the same version, so old copies are not reused', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const v = [...html.matchAll(/(?:src|href)="(?:style\.css|words\.js|exercises\.js|app\.js)\?v=(\d+)"/g)].map((m) => m[1]);
  assert.equal(v.length, 4);
  assert.equal(new Set(v).size, 1);
  assert.ok(fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8').includes(`VERSION = '${v[0]}'`));
});

test('site files use relative local URLs only', () => {
  for (const f of ['index.html', 'style.css', 'app.js', 'exercises.js', 'words.js']) {
    const s = fs.readFileSync(path.join(ROOT, f), 'utf8');
    assert.ok(!/https?:\/\//.test(s.replace(/http:\/\/www\.w3\.org\/2000\/svg/g, '')), f);
    assert.ok(!/(src|href)=["']\//.test(s) && !/url\(["']?\//.test(s), f);
  }
});
