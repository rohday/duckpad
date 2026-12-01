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
.tour-ring { position: fixed; z-index: 9990; pointer-events: none; border: 3px solid #E0402F; box-shadow: 0 0 0 6px rgba(224,64,47,.18);
  transition: all .45s cubic-bezier(.3,.8,.3,1); opacity: 0; border-radius: 0 !important; }
.tour-card { position: fixed; z-index: 9995; width: 430px; background: #141B33; color: #F7F5F0; padding: 18px 22px 20px;
  box-shadow: 8px 8px 0 #FFC800; transition: opacity .35s ease, transform .35s ease; opacity: 0; transform: translateY(10px); }
.tour-card.on { opacity: 1; transform: none; }
.tour-card .k { font: 700 11.5px/1 "Instrument Sans", sans-serif; letter-spacing: .1em; text-transform: uppercase; color: #FFC800; }
.tour-card h4 { font: 800 25px/1.1 "Bricolage Grotesque", sans-serif; letter-spacing: -.02em; margin: 8px 0 10px; }
.tour-card p { font: 500 15.5px/1.5 "Instrument Sans", sans-serif; margin: 0; color: rgba(247,245,240,.88); }
.tour-card p b { color: #fff; }
.tour-full { position: fixed; inset: 0; z-index: 9998; background: #141B33; color: #F7F5F0; display: grid; place-items: center; text-align: center;
  transition: opacity .6s ease; }
.tour-full h1 { font: 800 88px/1 "Bricolage Grotesque", sans-serif; letter-spacing: -.03em; margin: 0; }
.tour-full h1 span { color: #FFC800; }
.tour-full p { font: 500 22px/1.5 "Instrument Sans", sans-serif; color: rgba(247,245,240,.8); margin: 22px auto 0; max-width: 820px; }
.tour-full .big { font: 800 120px/1 "Bricolage Grotesque", sans-serif; color: #FFC800; }
.tour-full small { display: block; margin-top: 28px; font: 600 15px/1 "Instrument Sans", sans-serif; letter-spacing: .08em; text-transform: uppercase; color: rgba(247,245,240,.55); }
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
document.body.append(ring, card, chapter, cursor);
let cx = 720, cy = 450;
cursor.style.transform = `translate(${cx}px, ${cy}px)`;

function setChapter(t) { chapter.textContent = t; chapter.style.opacity = t ? 1 : 0; }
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
async function say(kicker, title, why, { at = 'bl', target = null, hold = 4000 } = {}) {
  mark('card: ' + title);
  if (target) { const t = typeof target === 'string' ? await el(target) : target; t.scrollIntoView({ block: 'center', behavior: 'instant' }); await wait(120); hl(t); }
  else hl(null);
  card.innerHTML = `<div class="k">${kicker}</div><h4>${title}</h4><p>${why}</p>`;
  const pos = { bl: { left: '28px', bottom: '28px', right: 'auto', top: 'auto' }, br: { right: '28px', bottom: '28px', left: 'auto', top: 'auto' },
    tr: { right: '28px', top: '130px', left: 'auto', bottom: 'auto' }, tl: { left: '28px', top: '96px', right: 'auto', bottom: 'auto' } }[at];
  Object.assign(card.style, pos);
  card.classList.add('on');
  await wait(hold);
}
async function quiet() { card.classList.remove('on'); hl(null); await wait(350); }
async function type(sel, text, speed = 22) {
  const t = await el(sel);
  t.focus();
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
  await full(`<h1>Duck<span>Pad</span></h1><p>Write it out. Then ask.</p><small>Team Nokia3220 · Design Thinking · IIIT Hyderabad</small>`, 5000);
  // 0:05 Problem
  await full(`<div class="big">72%</div><p>of the 78 students we surveyed had stayed stuck on something rather than ask anyone.</p><small>From our survey and 8 interviews</small>`, 6400);
  cursor.style.opacity = 1;

  // 0:11 Home
  setChapter('1 · Write it out');
  await say('Two ways in', 'Stuck, or holding an answer you don’t get', '<b>78%</b> of students go to AI first, and over half of them check its answer only sometimes or less. So checking an answer is a way in too.', { target: '.doors', at: 'br', hold: 9000 });
  await quiet();
  await click('.door-stuck');
  await wait(600);

  // 0:19 Notepad
  await say('The notepad', 'Explain it to the duck first', '<b>75%</b> say fear of judgement stops them asking. This page is private, so there is nothing to be judged on.', { target: '#pad', at: 'br', hold: 5200 });
  await quiet();
  await type('#t', SEED.demo.text, 20);
  await say('The duck', 'It only asks questions', 'It never answers and there is no AI behind it. It nudges you to say where you’re stuck and what you tried, which is what any helper needs first.', { target: '#nudge', at: 'br', hold: 7600 });
  await quiet();

  // 0:43 Pass it on
  setChapter('2 · Pass it on');
  await click('#tear');
  await wait(900);
  await click('[data-v="concept"]');
  await click('[data-v="morning"]');
  await say('Pass it on', 'Board, a free duck, or a friend', 'Most students only ask friends (<b>85%</b>) and <b>77%</b> don’t know whom else to ask. So the page can go to a public board, to someone who’s free, or to a friend.', { target: '.sendto', at: 'bl', hold: 9500 });
  await quiet();
  await click('#pinit');
  await wait(400);

  // 0:57 Thread
  await say('The course board', 'Anyone can reply. Nobody is pinged.', 'One good answer helps everyone who taps “me too”. The doubt arrives already explained, so replying takes minutes.', { target: '.thread-page', at: 'br', hold: 8000 });
  await quiet();
  await el('.reply'); await wait(300);
  await say('Your duck', 'Anonymous, but recognisable', 'Everyone is a duck with a name and a look they pick. Safe to ask, and over time you learn which duck explains things well.', { target: '.reply', at: 'br', hold: 8200 });
  await quiet();

  // 1:09 Ask directly
  await click('a[href^="#/direct/"]');
  await wait(500);
  await say('Ask a duck directly', 'Only people who said they’re free', 'Helpers told us requests land in the middle of their own exams. Here you only see ducks who switched on “Available now” for this course.', { target: '.ducklist', at: 'bl', hold: 5600 });
  await quiet();
  await click(`[data-ask="${SOC.helperId}"]`);
  await wait(900);

  // 1:18 Helper side
  setChapter('3 · The helper’s side');
  await role('help');
  await go('#/requests');
  await say('Help on your terms', 'When, which courses, how many', 'The helper picks their courses and takes 1 to 3 requests a night. “Not right now” is all an asker ever sees.', { target: '.avail-panel', at: 'br', hold: 7200 });
  await quiet();
  await click('[data-yes]');
  await wait(500);
  await type('#ctext', SOC.demoChat.accept, 14); await click('#csend');
  await type('#ctext', SOC.demoChat.explain, 10); await click('#csend');
  await say('A chat for one doubt', 'Not another chat app', 'It opens only from a written doubt, with someone who said they’re free, and it closes when the doubt is solved. No inbox, no small talk.', { target: '.chat-main', at: 'tl', hold: 5600 });
  await quiet();
  await click('#meet'); await click('#msend');
  await click('#reveal');
  await say('Meet, and show your name', 'From a text to “can we meet?”', 'That’s how students already get help. Showing your name is a choice, made to one person, and it turns a helpful duck into someone you can ask again.', { target: '#msgs', at: 'tl', hold: 6000 });
  await quiet();

  // 1:52 Close it
  setChapter('4 · Solved');
  await role('ask');
  await wait(400);
  await click('[data-meetok]');
  await click(() => [...document.querySelectorAll('[data-best]')].pop());
  await wait(700);
  await click('#toarch');
  await say('Closed by the reply that helped', 'And saved for the next person', 'Only the page and the best reply go to the course archive, so the same doubt doesn’t have to be asked again.', { target: '.modal', at: 'bl', hold: 6400 });
  await quiet();
  await click('#rdone');

  // 2:03 Helped + topics
  await role('help');
  await go('#/helped');
  await say('Thanks, not points', 'See which of your replies helped', 'No counts, no leaderboard. Helpers told us they value respect and being helped back, not a score.', { target: '.helped-card', at: 'br', hold: 7600 });
  await quiet();
  await go('#/topics');
  await say('For faculty and TAs', 'Where the class is stuck this week', '“Me too” pins add up by topic, with no names, so teachers can see which basics to go over again.', { target: '.topic-card', at: 'br', hold: 8000 });
  await quiet();
  setChapter('');

  // 2:17 End
  cursor.style.opacity = 0;
  await full(`<h1>Duck<span>Pad</span></h1><p>Write it out. Then ask. A prototype from our research with 8 interviews and 78 survey responses.</p><small>rohday.github.io/duckpad</small>`, 5000);
  mark('end');
  window.__tourDone = true;
  // hand the prototype back to the viewer, fresh
  setTimeout(() => { $('#reset').click(); location.replace('app.html#/'); }, 1500);
}
