/* يفتح اللعبة في Chrome حقيقي ويلمس إجابة غلط وبعدين الصح.
   من غير مكتبات: محتاج Chrome أو Edge على الجهاز (أو CHROME_PATH). */
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { spawn } = require('child_process');
const fs = require('fs');
const http = require('http');
const os = require('os');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const WORDS = require('../words.js');
const TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', woff2: 'font/woff2', mp3: 'audio/mpeg' };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

function findBrowser() {
  const list = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'];
  return list.find((p) => p && fs.existsSync(p));
}

async function openGame(t) {
  const exe = findBrowser();
  assert.ok(exe, 'Chrome or Edge is needed for this test (set CHROME_PATH)');
  const server = http.createServer((q, r) => {
    const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/^\/horoof-game\//, '') || 'index.html');
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': TYPES[f.split('.').pop()] || 'text/plain' });
    r.end(fs.readFileSync(f));
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'horoof-'));
  const chrome = spawn(exe, ['--headless=new', '--remote-debugging-port=0', '--no-first-run', '--user-data-dir=' + dir, 'about:blank'], { stdio: 'ignore' });
  t.after(async () => {
    chrome.kill();
    server.closeAllConnections();
    server.close();
    await wait(500);
    try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch (e) { /* ملفات مؤقتة */ }
  });
  const portFile = path.join(dir, 'DevToolsActivePort');
  for (let i = 0; i < 100 && !fs.existsSync(portFile); i++) await wait(100);
  await wait(100);
  const port = fs.readFileSync(portFile, 'utf8').split('\n')[0];
  const page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((x) => x.type === 'page');
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  let id = 0;
  const pending = new Map();
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (pending.has(d.id)) pending.get(d.id)(d); };
  const send = (method, params) => new Promise((r) => { pending.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
  const run = async (expression) => {
    const d = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true, userGesture: true });
    assert.ok(!d.result.exceptionDetails, JSON.stringify(d.result.exceptionDetails));
    return d.result.result.value;
  };
  await send('Page.navigate', { url: `http://127.0.0.1:${server.address().port}/horoof-game/` });
  for (let i = 0; i < 50 && !(await run('!!document.querySelector(".letter")')); i++) await wait(100);
  return run;
}

test('in a real browser: wrong taps are refused, the hint shows the right answer, quick second taps are ignored', async (t) => {
  const run = await openGame(t);
  // حرف الباء، وتدريب الصورة والحرف بس
  await run(`document.querySelectorAll('.letter')[1].click();
    document.querySelectorAll('.type').forEach((b, i) => { if (i !== 2) b.click(); });
    document.querySelector('.go').click()`);
  const state = () => run(`({ done: !document.querySelector('.next').hidden, stars: document.querySelectorAll('.stars .on').length,
    msg: document.querySelector('.msg').textContent, glow: (document.querySelector('.opt.glow') || {}).textContent || '',
    opts: [...document.querySelectorAll('.opt')].map((o) => o.textContent),
    img: document.querySelector('.pic').src.split('/').pop().replace('.svg', ''),
    word: document.querySelector('.word').textContent })`);
  const tap = (text) => run(`[...document.querySelectorAll('.opt')].find((o) => o.textContent === ${JSON.stringify(text)}).click()`);
  const first = await state();
  const word = WORDS.find((x) => x.img === first.img).w;
  const right = word[0];
  const wrong = first.opts.filter((o) => o !== right);
  assert.equal(right, 'ب');
  assert.equal(wrong.length, 2);

  await tap(right); // لمسة سريعة لحظة ظهور الشاشة
  assert.equal((await state()).done, false, 'a tap right after the screen appears is ignored');
  await wait(450);

  await tap(wrong[0]);
  let s = await state();
  assert.deepEqual([s.done, s.stars, s.msg, s.glow], [false, 0, 'جرّبي تاني', '']);
  await tap(wrong[1]);
  s = await state();
  assert.deepEqual([s.done, s.stars, s.glow], [false, 0, right]);
  await tap(right);
  s = await state();
  assert.deepEqual([s.done, s.stars], [true, 1]);
  assert.equal(s.word, word);

  // زرار الصوت بيشغّل ملف الكلمة فعلًا
  assert.ok(await run(`document.querySelector('.speak').offsetWidth >= 56`));
  await run(`document.querySelector('.speak').click()`);
  let playing = false;
  for (let i = 0; i < 30 && !playing; i++) { await wait(50); playing = await run(`document.querySelector('.speak').classList.contains('playing')`); }
  assert.ok(playing, 'the word is playing');

  // زرار الرجوع بتاع المتصفح يرجّع لشاشة الحروف
  await run('history.back()');
  await wait(300);
  assert.equal(await run(`!!document.querySelector('.letters')`), true);
});
