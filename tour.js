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
  transition: transform .7s cubic-bezier(.45,0,.2,1); }
.tour-cursor svg { filter: drop-shadow(0 2px 3px rgba(0,0,0,.35)); }
.tour-cursor.click::after { content: ""; position: absolute; left: -11px; top: -11px; width: 44px; height: 44px; border-radius: 50%;
  border: 3px solid #E0402F; animation: tclick .45s ease-out forwards; }
@keyframes tclick { from { transform: scale(.3); opacity: 1; } to { transform: scale(1.2); opacity: 0; } }
.tour-ring { position: fixed; z-index: 9990; pointer-events: none; border: 3px solid #E5322D; border-radius: 6px !important;
  transition: all .45s cubic-bezier(.3,.8,.3,1); opacity: 0; }
.tour-card { position: fixed; z-index: 9995; width: 340px; background: #FFFFFF; color: #1F2328; padding: 14px 16px 15px;
  border-radius: 10px !important; box-shadow: 0 1px 3px rgba(0,0,0,.12), 0 12px 32px -8px rgba(0,0,0,.3);
  font-family: -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; transition: opacity .3s ease; opacity: 0; }
.tour-card.on { opacity: 1; }
.tour-card::before { content: ""; position: absolute; width: 14px; height: 14px; background: #fff; transform: rotate(45deg); border-radius: 2px !important; }
.tour-card[data-side="right"]::before { left: -7px; top: 22px; }
.tour-card[data-side="left"]::before { right: -7px; top: 22px; }
.tour-card[data-side="below"]::before { top: -7px; left: 26px; }
.tour-card[data-side="above"]::before { bottom: -7px; left: 26px; }
.tour-card[data-side="inside"]::before { display: none; }
.tour-card .n { display: inline-block; font-size: 11px; font-weight: 700; color: #E5322D; letter-spacing: .04em; margin-bottom: 4px; }
.tour-card h4 { font-size: 17px; font-weight: 700; line-height: 1.25; margin: 0 0 5px; letter-spacing: 0; font-family: inherit; }
.tour-card p { font-size: 14px; line-height: 1.45; margin: 0; color: #4B5157; }
.tour-card p b { color: #1F2328; }
.tour-full { position: fixed; inset: 0; z-index: 9998; background: #FFFFFF; color: #1F2328; display: grid; place-items: center; text-align: center;
  transition: opacity .6s ease; font-family: -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }
.tour-full h1 { font-size: 72px; font-weight: 800; line-height: 1; margin: 0; letter-spacing: -.02em; }
.tour-full p { font-size: 22px; line-height: 1.5; color: #4B5157; margin: 18px auto 0; max-width: 760px; }
.tour-full .big { font-size: 112px; font-weight: 800; line-height: 1; color: #E5322D; }
.tour-full small { display: block; margin-top: 24px; font-size: 15px; color: #8A9096; }
.tour-chapter { position: fixed; z-index: 9995; top: 84px; right: 24px; background: #FFC800; color: #141B33; padding: 8px 14px;
  font: 800 14px/1 "Instrument Sans", sans-serif; letter-spacing: .06em; text-transform: uppercase; transition: opacity .3s; }
`;
const style = document.createElement('style'); style.textContent = css; document.head.appendChild(style);
const cursor = document.createElement('div');
cursor.className = 'tour-cursor';
cursor.innerHTML = '<svg width="22" height="28" viewBox="0 0 22 28"><path d="M2 2l17 14-8 1 5 9-4 2-5-9-5 6z" fill="#fff" stroke="#141B33" stroke-width="2" stroke-linejoin="round"/></svg>';
const ring = document.createElement('div'); ring.className = 'tour-ring';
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
  await wait(750);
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
  await wait(420);
}
function hl(target, pad = 8) {
  if (!target) { ring.style.opacity = 0; return; }
  const r = target.getBoundingClientRect();
  Object.assign(ring.style, { left: r.left - pad + 'px', top: r.top - pad + 'px', width: r.width + pad * 2 + 'px', height: r.height + pad * 2 + 'px', opacity: 1 });
}
let T0 = performance.now(); window.__tourLog = [];
const mark = (label) => window.__tourLog.push([((performance.now() - T0) / 1000).toFixed(1), label]);
let step = 0;
function place(r) {
  const W = innerWidth, H = innerHeight, cw = 340, gap = 18;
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
async function say(title, why, { target, hold = 4000 } = {}) {
  mark('card: ' + title);
  step++;
  const t = typeof target === 'string' ? await el(target) : target;
  t.scrollIntoView({ block: 'center', behavior: 'instant' });
  await wait(120);
  hl(t);
  card.innerHTML = `<span class="n">${step} / 13</span><h4>${title}</h4><p>${why}</p>`;
  const r = t.getBoundingClientRect();
  const pad = 8;
  place({ left: r.left - pad, top: r.top - pad, right: r.right + pad, bottom: r.bottom + pad });
  card.classList.add('on');
  await wait(hold);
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
async function full(html, hold) {
  mark('full: ' + html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60));
  const f = document.createElement('div'); f.className = 'tour-full'; f.innerHTML = `<div>${html}</div>`;
  f.style.opacity = 0; document.body.appendChild(f);
  await wait(30); f.style.opacity = 1; await wait(hold);
  f.style.opacity = 0; await wait(650); f.remove();
}
async function role(r) { await click(`.role [data-role="${r}"]`); await wait(500); }
const go = async (h) => { location.hash = h; await wait(700); };

// ---------- the tour ----------
export async function runTour() {
  window.__tourDone = false;
  T0 = performance.now(); window.__tourLog = []; window.__tourT0abs = performance.timeOrigin + T0;
  $('#reset').click(); await wait(300);
  cursor.style.opacity = 0;

  // 0:00 Title
  await full(`<h1>DuckPad</h1><p>Write it out. Then ask.</p><small>Team Nokia3220 · Design Thinking · IIIT Hyderabad</small>`, 5000);
  // 0:05 Problem
  await full(`<div class="big">72%</div><p>of the 78 students we surveyed had stayed stuck on something rather than ask anyone.</p><small>From our survey and 8 interviews</small>`, 6400);
  cursor.style.opacity = 1;

  // 0:11 Home
  setChapter('1 · Write it out');
  await say('Two ways to start', 'You\'re stuck, or you have an answer, often from AI, that you don\'t understand. <b>78%</b> of students we surveyed go to AI first.', { target: '.doors', hold: 9000 });
  await quiet();
  await click('.door-stuck');
  await wait(600);

  // 0:19 Notepad
  await say('Write it out first', 'This page is private. <b>75%</b> of students said fear of being judged stops them from asking, at least sometimes.', { target: '#pad', hold: 5200 });
  await quiet();
  await type('#t', SEED.demo.text, 20);
  await say('The duck only asks questions', 'It never gives answers. It helps you say where you\'re stuck and what you\'ve tried.', { target: '#nudge', hold: 7600 });
  await quiet();

  // 0:43 Pass it on
  setChapter('2 · Pass it on');
  await click('#tear');
  await wait(900);
  await click('[data-v="concept"]');
  await click('[data-v="morning"]');
  await say('Three ways to ask', 'Post it on the course board, ask someone who\'s free right now, or send it to a friend. <b>85%</b> would ask a friend.', { target: '.sendto', hold: 9500 });
  await quiet();
  await click('#pinit');
  await wait(400);

  // 0:57 Thread
  await say('Anyone can reply', 'Nobody gets a notification. Others with the same doubt tap \u201cme too\u201d, so one answer helps all of them.', { target: '.thread-page', hold: 8000 });
  await quiet();
  await el('.reply'); await wait(300);
  await say('No real names', 'Everyone shows up with a nickname and a duck avatar. You still learn over time who explains things well.', { target: '.reply', hold: 8200 });
  await quiet();

  // 1:09 Ask directly
  await click('a[href^="#/direct/"]');
  await wait(500);
  await say('Ask someone who\'s free', 'Only people who said they\'re available for this course show up here.', { target: '.ducklist', hold: 5600 });
  await quiet();
  await click(`[data-ask="${SOC.helperId}"]`);
  await wait(900);

  // 1:18 Helper side
  setChapter('3 · The helper’s side');
  await role('help');
  await go('#/requests');
  await say('The helper decides', 'When they\'re free, which courses, and how many requests to take (1 to 3). Saying no is easy.', { target: '.avail-panel', hold: 7200 });
  await quiet();
  await click('[data-yes]');
  await wait(500);
  await type('#ctext', SOC.demoChat.accept, 14); await click('#csend');
  await type('#ctext', SOC.demoChat.explain, 10); await click('#csend');
  await say('A chat about one doubt', 'It starts from the written page and ends when the doubt is solved.', { target: '.chat-main', hold: 5600 });
  await quiet();
  await click('#meet'); await click('#msend');
  await click('#reveal');
  await say('Meet in person, if you want', 'Suggest a place and a time. Sharing your real name is your choice.', { target: '#msgs', hold: 6000 });
  await quiet();

  // 1:52 Close it
  setChapter('4 · Solved');
  await role('ask');
  await wait(400);
  await click('[data-meetok]');
  await click(() => [...document.querySelectorAll('[data-best]')].pop());
  await wait(700);
  await click('#toarch');
  await say('Pick the answer that helped', 'It can be saved, so the next person with the same doubt finds it.', { target: '.modal', hold: 6400 });
  await quiet();
  await click('#rdone');

  // 2:03 Helped + topics
  await role('help');
  await go('#/helped');
  await say('Helpers see what helped', 'No points or rankings, just which of their replies helped someone.', { target: '.helped-card', hold: 7600 });
  await quiet();
  await go('#/topics');
  await say('For teachers', 'Shows which topics many students are stuck on this week. No names.', { target: '.topic-card', hold: 8000 });
  await quiet();
  setChapter('');

  // 2:17 End
  cursor.style.opacity = 0;
  await full(`<h1>DuckPad</h1><p>Write it out. Then ask. A prototype from our research with 8 interviews and 78 survey responses.</p><small>rohday.github.io/duckpad</small>`, 5000);
  mark('end');
  window.__tourDone = true;
  // hand the prototype back to the viewer, fresh
  setTimeout(() => { $('#reset').click(); location.replace('app.html#/'); }, 1500);
}
