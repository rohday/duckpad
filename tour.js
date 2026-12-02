// Guided tour for the demo video: app.html?tour=1
// Plays the demo path by itself, points at each part and says why it exists.
const SEED = window.DUCKPAD_SEED;
const SOC = window.DUCKPAD_SOCIAL;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const $ = (s) => document.querySelector(s);

async function el(sel, timeout = 8000) {
  const t0 = performance.now();
  while (performance.now() - t0 < timeout) {
    const e = typeof sel === 'function' ? sel() : $(sel);
    if (e) return e;
    await wait(80);
  }
  throw new Error('tour: missing ' + sel);
}

// ---------- overlay ----------
const css = `
.tour-cursor { position: fixed; z-index: 9999; width: 22px; height: 22px; left: 0; top: 0; pointer-events: none;
  transition: transform .45s ease-in-out; }
.tour-cursor.click::after { display: none; }
.tour-marks { position: fixed; inset: 0; z-index: 9990; pointer-events: none; width: 100vw; height: 100vh; }
.tour-card { position: fixed; z-index: 9995; max-width: 400px; background: #FFFFFF; color: #111; padding: 12px 16px 14px;
  border: 2px solid #111; font-family: Arial, Helvetica, sans-serif; display: none; }
.tour-card.on { display: block; }
.tour-card h4 { font-size: 22px; font-weight: 700; line-height: 1.2; margin: 0 0 6px; font-family: inherit; letter-spacing: 0; }
.tour-card p { font-size: 18px; line-height: 1.4; margin: 0; color: #222; }
.tour-card p b { color: #C62020; }
.tour-full { position: fixed; inset: 0; z-index: 9998; background: #FFFFFF; color: #111; display: flex; align-items: center;
  font-family: Arial, Helvetica, sans-serif; padding: 0 140px; }
.tour-full h1 { font-size: 64px; font-weight: 700; margin: 0 0 18px; letter-spacing: 0; }
.tour-full p { font-size: 30px; line-height: 1.4; margin: 0 0 12px; max-width: 1000px; color: #222; }
.tour-full p.small { font-size: 20px; color: #666; margin-top: 28px; }
.tour-full .red { color: #C62020; font-weight: 700; }
`;
const style = document.createElement('style'); style.textContent = css; document.head.appendChild(style);
const cursor = document.createElement('div');
cursor.className = 'tour-cursor';
cursor.innerHTML = '<svg width="22" height="28" viewBox="0 0 22 28"><path d="M2 2l17 14-8 1 5 9-4 2-5-9-5 6z" fill="#fff" stroke="#141B33" stroke-width="2" stroke-linejoin="round"/></svg>';
const ring = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); ring.setAttribute('class', 'tour-marks');
const card = document.createElement('div'); card.className = 'tour-card';
const chapter = document.createElement('div'); chapter.className = 'tour-chapter'; chapter.style.opacity = 0;
document.body.append(ring, card, cursor);
let cx = 720, cy = 450;
cursor.style.transform = `translate(${cx}px, ${cy}px)`;

function setChapter() {}
async function moveTo(target) {
  const r = target.getBoundingClientRect();
  cx = r.left + Math.min(r.width / 2, 120); cy = r.top + r.height / 2;
  cursor.style.transform = `translate(${cx}px, ${cy}px)`;
  await wait(520);
}
async function click(sel) {
  const t = await el(sel);
  t.scrollIntoView({ block: 'center', behavior: 'instant' });
  await wait(150);
  await moveTo(t);
  cursor.classList.remove('click'); void cursor.offsetWidth; cursor.classList.add('click');
  mark('click');
  await wait(180);
  t.click();
  await wait(280);
}
// A marker-drawn rectangle: two slightly wobbly passes, like circling something by hand.
let seed = 3;
const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
function roughRect(x, y, w, h, j) {
  const pts = [[x - 4, y + 2], [x + w + 3, y - 1], [x + w + 1, y + h + 3], [x - 2, y + h], [x + 1, y - 3]];
  let d = `M${pts[0][0] + (rnd() - .5) * j},${pts[0][1] + (rnd() - .5) * j}`;
  for (let i = 1; i < pts.length; i++) {
    const [px, py] = pts[i - 1], [qx, qy] = pts[i];
    const mx = (px + qx) / 2 + (rnd() - .5) * j * 2, my = (py + qy) / 2 + (rnd() - .5) * j * 2;
    d += ` Q${mx},${my} ${qx + (rnd() - .5) * j},${qy + (rnd() - .5) * j}`;
  }
  return d;
}
function hl(target, pad = 10) {
  if (!target) { ring.innerHTML = ''; return; }
  const r = target.getBoundingClientRect();
  const x = r.left - pad, y = r.top - pad, w = r.width + pad * 2, h = r.height + pad * 2;
  ring.innerHTML = [5, 7].map((j, k) => `<path d="${roughRect(x, y, w, h, j)}" fill="none" stroke="#E02424" stroke-width="${k ? 2 : 3.2}" stroke-linecap="round" stroke-linejoin="round" opacity="${k ? .7 : .95}"/>`).join('');
}
let T0 = performance.now(); window.__tourLog = [];
const mark = (label) => window.__tourLog.push([((performance.now() - T0) / 1000).toFixed(1), label]);
let step = 0;
function place(r) {
  const W = innerWidth, H = innerHeight, cw = 400, gap = 22;
  card.style.left = card.style.top = card.style.right = card.style.bottom = 'auto';
  const ch = card.offsetHeight || 130;
  const clampY = (y) => Math.max(76, Math.min(y, H - ch - 16));
  const clampX = (x) => Math.max(16, Math.min(x, W - cw - 16));
  let side, x, y;
  if (r.right + gap + cw + 16 <= W) { side = 'right'; x = r.right + gap; y = clampY(r.top); }
  else if (r.left - gap - cw >= 16) { side = 'left'; x = r.left - gap - cw; y = clampY(r.top); }
  else if (r.bottom + gap + ch + 16 <= H) { side = 'below'; x = clampX(r.left); y = r.bottom + gap; }
  else if (r.top - gap - ch >= 76) { side = 'above'; x = clampX(r.left); y = r.top - gap - ch; }
  else { side = 'inside'; x = clampX(r.right - cw - 20); y = clampY(r.top + 20); }
  card.dataset.side = side;
  card.style.left = x + 'px'; card.style.top = y + 'px';
}
const holdFor = (vo, min) => Math.max(min || 3500, (vo.split(/\s+/).length / 2.6) * 1000 + 600);
async function say(title, why, { target, vo = '', min, overlap = 0 } = {}) {
  mark('card|' + vo);
  const t = typeof target === 'string' ? await el(target) : (typeof target === 'function' ? await el(target) : target);
  t.scrollIntoView({ block: 'center', behavior: 'instant' });
  await wait(120);
  hl(t);
  card.innerHTML = `<h4>${title}</h4><p>${why}</p>`;
  card.classList.add('on');
  const r = t.getBoundingClientRect();
  const pad = 8;
  place({ left: r.left - pad, top: r.top - pad, right: r.right + pad, bottom: r.bottom + pad });
  await wait(Math.max(2500, holdFor(vo, min) - overlap));
}
async function quiet() { card.classList.remove('on'); hl(null); await wait(350); }
async function type(sel, text, speed = 22) {
  const t = await el(sel);
  t.focus();
  mark('type ' + text.length + ' ' + speed);
  for (let i = 1; i <= text.length; i++) {
    t.value = text.slice(0, i);
    t.dispatchEvent(new Event('input', { bubbles: true }));
    await wait(text[i - 1] === '\n' ? speed * 8 : speed);
  }
}
async function full(html, vo = '', min) {
  mark('full|' + vo);
  const f = document.createElement('div'); f.className = 'tour-full'; f.innerHTML = `<div>${html}</div>`;
  document.body.appendChild(f);
  await wait(holdFor(vo, min));
  f.remove(); await wait(250);
}
async function role(r) { await click(`.role [data-role="${r}"]`); await wait(500); }
const go = async (h) => { location.hash = h; await wait(700); };

// ---------- the tour ----------
const esc = (x) => x;
const press = (key) => document.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));

export async function runTour() {
  window.__tourDone = false;
  T0 = performance.now(); window.__tourLog = []; window.__tourT0abs = performance.timeOrigin + T0;
  $('#reset').click(); await wait(300);
  cursor.style.opacity = 0;

  // ---------- The problem and the idea ----------
  await full(`<h1>DuckPad</h1><p>A website for peer-to-peer academic help: students helping each other with their doubts.</p><p class="small">Team Nokia3220 · Design Thinking · IIIT Hyderabad</p>`,
    'This is DuckPad, our prototype for peer-to-peer academic help at IIIT Hyderabad.');
  await full(`<h1>What we found</h1>
    <p><span class="red">67%</span> chose not to ask about a doubt, at least sometimes: afraid of being judged, or unsure whom to ask.</p>
    <p>Students ask friends (<span class="red">83%</span>), rarely seniors (31%) or professors (13%).</p>
    <p><span class="red">72%</span> go to AI first, and most of them don't really check it.</p>
    <p>The people others ask are busy with their own deadlines.</p>
    <p class="small">13 interviews and a survey of 103 students</p>`,
    'We interviewed 13 students and surveyed 103. Two in three chose not to ask about a doubt, because they feared being judged or did not know whom to ask. Most go to AI first, and the people others ask are busy.');
  await full(`<h1>The idea: explain it to a duck first</h1>
    <p>An old trick for getting unstuck: explain your problem, step by step, to a rubber duck. It does two things:</p>
    <p><span class="red">1.</span> Writing the doubt out helps you understand it, and often you solve it yourself.</p>
    <p><span class="red">2.</span> If not, whoever helps you gets a clear doubt (what you tried, where it broke), not just "explain recursion".</p>`,
    'Our idea builds on an old trick: explain your problem to a rubber duck. Writing a doubt out helps you understand it, and often solve it. If not, the helper gets a clear doubt.');
  cursor.style.opacity = 1;

  // ---------- Two ways in ----------
  await say('Two ways to start', 'You are stuck, or you have an answer (often from AI) that you don\'t understand.', { target: '.doors',
    vo: 'There are two ways in: I am stuck, or I have an answer I do not fully understand. First, the second one.', overlap: 1200 });
  await quiet();
  await click('.door-check');
  await wait(600);
  await say('Check an answer step by step', '<b>72%</b> go to AI first, and over half of them check it only sometimes or less. Here you explain each step in your own words.', { target: '.printout',
    vo: 'Most students go to AI first and often do not check it, so here you explain each step of the answer in your own words.', overlap: 3000 });
  await quiet();
  await type('.step:nth-child(1) input', 'add the first item to the sum of the rest', 10);
  await type('.step:nth-child(2) input', 'the rest of the list is smaller, same idea again', 10);
  await click('.step:nth-child(3) .cant');
  await wait(400);
  await say('Circle the step you can\'t explain', 'That step becomes your real question, instead of the whole answer.', { target: '.step:nth-child(3)',
    vo: 'The step you cannot explain gets circled. That becomes your real question.' });
  await quiet();

  // ---------- Write it out ----------
  await go('#/');
  await click('.door-stuck');
  await wait(600);
  await say('Write it out first', 'This page is private. <b>66%</b> said fear of being judged holds them back, at least sometimes.', { target: '#pad',
    vo: 'The other way in is a private notepad, because two in three students said fear of being judged holds them back.', overlap: 3500 });
  await quiet();
  await type('#t', SEED.demo.text, 9);
  await say('The duck only asks questions', 'Where did it stop making sense? What did you try? It never gives answers.', { target: '#nudge',
    vo: 'The duck asks where it stopped making sense and what you tried. It never answers.' });
  await quiet();
  await say('Solved while writing?', 'Then you stop here. Nothing is posted anywhere.', { target: '#solved',
    vo: 'Often that is enough, and nothing is ever posted.' });
  await quiet();

  // ---------- Pass it on ----------
  await click('#tear');
  await wait(900);
  await say('Already answered?', 'Similar doubts that others asked come up first.', { target: '.similar',
    vo: 'Still stuck? Tear the page off. Doubts others already asked come up first.' });
  await quiet();
  await click('[data-v="concept"]');
  await click('[data-v="morning"]');
  await say('Three ways to ask', 'The course board, someone who is free right now, or a friend (a link to paste in your chat). <b>83%</b> ask friends.', { target: '.sendto',
    vo: 'Then you pick where it goes: the course board, someone free right now, or a friend, since most students ask friends first.' });
  await quiet();
  await click('#pinit');
  await wait(500);

  // ---------- The board ----------
  const myId = location.hash.split('/')[2];
  await say('Anyone can reply', 'Nobody gets a notification. <b>70%</b> don\'t always know whom to ask, so the board is open to everyone.', { target: '.thread-page',
    vo: 'On the board, anyone can reply and nobody is notified, since seventy percent are unsure whom to ask.' });
  await quiet();
  await el('.reply'); await wait(300);
  await say('Nicknames, not names', 'Everyone shows up as a duck they set up themselves. Asking feels safe, and you still learn who explains well.', { target: '.reply',
    vo: 'Everyone is a duck with a nickname they choose. Asking feels safe, and you still learn who explains well.' });
  await quiet();
  await click(() => [...document.querySelectorAll('.tlist a')].find((a) => !a.classList.contains('on') && !a.querySelector('.chip.written')));
  await wait(500);
  await click('#metoo');
  await wait(300);
  await say('Same doubt? Tap "me too"', 'One answer then helps everyone, and teachers see where the class is stuck.', { target: '.thread-actions',
    vo: 'Same doubt as someone else? Tap me too, so one answer helps everyone.' });
  await quiet();
  await go('#/board/' + myId);

  // ---------- Ask someone directly ----------
  await click('a[href^="#/direct/"]');
  await wait(500);
  await say('Ask someone who is free', 'Only helpers who switched on "Available" for this course show up.', { target: '.ducklist',
    vo: 'You can also ask someone directly, but only helpers who said they are free show up.' });
  await quiet();
  await click(`[data-ask="${SOC.helperId}"]`);
  await wait(900);

  // ---------- The helper ----------
  await role('help');
  await go('#/requests');
  await say('The helper decides', 'When they are free, which courses, and 1 to 3 requests a night. Saying no just shows "not right now".', { target: '.avail-panel',
    vo: 'Helpers are asked often, around their own deadlines, so they choose when, which courses, and how many. Saying no is one tap.', overlap: 2000 });
  await quiet();
  await click('[data-yes]');
  await wait(500);
  await type('#ctext', SOC.demoChat.accept, 6); await click('#csend');
  await type('#ctext', SOC.demoChat.explain, 4); await click('#csend');
  await say('A chat about one doubt', 'It starts from the written page and closes when the doubt is solved.', { target: '.chat-main',
    vo: 'The chat is about this one doubt, starts from the written page, and closes when it is solved.' });
  await quiet();
  await click('#meet'); await click('#msend');
  await click('#reveal');
  await say('Meet, if you want', 'Students told us they go from a text to "can we meet?". Names are shared only by choice.', { target: '#msgs',
    vo: 'Students told us they go from a text to can we meet, so you can suggest a place, and share your name if you want.' });
  await quiet();

  // ---------- Solved ----------
  await role('ask');
  await wait(400);
  await click('[data-meetok]');
  await click(() => [...document.querySelectorAll('[data-best]')].pop());
  await wait(700);
  await click('#toarch');
  await say('Pick the reply that helped', 'It can go into the course archive, basic doubts first, for the next person.', { target: '.modal',
    vo: 'The student marks the reply that helped and can save it to the archive for the next person.' });
  await quiet();
  await click('#rdone');
  await role('help');
  await go('#/helped');
  await say('Helpers see what helped', 'No points or rankings, just which replies helped someone.', { target: '.helped-card',
    vo: 'Helpers see which replies helped. No points, since helpers told us they value respect, not scores.' });
  await quiet();
  await go('#/topics');
  await say('For teachers', '"Me too" taps add up by topic. No names.', { target: '.topic-card',
    vo: 'And teachers see which topics students are stuck on, without names.' });
  await quiet();

  cursor.style.opacity = 0;
  await full(`<h1>DuckPad</h1><p>Write your doubt out first, then ask the people around you.</p><p class="small">Try it: rohday.github.io/duckpad</p>`,
    'DuckPad. Write it out, then ask.', 4500);
  mark('end');
  window.__tourDone = true;
  setTimeout(() => { $('#reset').click(); location.replace('app.html#/'); }, 1500);
}
