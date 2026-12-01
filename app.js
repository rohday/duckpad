// DuckPad prototype. Static, no backend; state lives in localStorage when it can.
import { mountDuck } from './duck.js';
import { avatarSVG, COLORS, ACCS, ACC_LABEL, randomName } from './avatar.js';

const SEED = window.DUCKPAD_SEED;
const KEY = 'duckpad.v3';
const COURSES = SEED.courses;
const NEED = { tonight: 'Tonight', morning: 'Tomorrow morning', week: 'This week', norush: 'No rush' };
const NEED_RANK = { tonight: 0, morning: 1, week: 2, norush: 3 };
const TYPE = { concept: 'Concept', approach: 'How should I approach this?', graded: 'Graded assignment' };
const HEADS = ['Goal', 'Stuck', 'Tried', 'Guess'];

// ---------- state ----------
function fresh() {
  return {
    role: 'ask', last: { ask: '#/', help: '#/requests' },
    social: {
      ducks: window.DUCKPAD_SOCIAL.ducks.map((d) => ({ ...d, courses: [...(d.courses || [])] })),
      helperId: window.DUCKPAD_SOCIAL.helperId,
      asker: { ...window.DUCKPAD_SOCIAL.askerDuck },
    },
    draft: { course: 'DSA', text: '' },
    check: { course: 'DSA', answer: SEED.demo.aiAnswer.join('\n'), steps: null },
    pending: null,
    pages: SEED.board.map((b, i) => ({ ...b, mine: false, status: 'open', metooMine: false, by: 'd' + (14 - (i % 6)),
      thread: (window.DUCKPAD_SOCIAL.threads[b.id] || []).map((r, j) => ({ id: b.id + 'r' + j, ...r })) })),
    archive: SEED.archive.map((a) => ({ ...a })),
    helped: SEED.helpedBefore.map((h) => ({ ...h })),
  };
}
let state;
function load() {
  try {
    const raw = localStorage.getItem(KEY);
    state = raw ? JSON.parse(raw) : fresh();
  } catch { state = fresh(); }
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage blocked: keep going in memory */ } }
load();

// ---------- helpers ----------
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const app = $('#app');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const hash = (s) => [...String(s)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7);
const tilt = (id, amp = 2) => ((Math.abs(hash(id)) % 1000) / 1000 * 2 - 1) * amp;
const has = (text, k) => new RegExp('^\\s*' + k + '\\s*[:\\-–]', 'im').test(text);
const byId = (id) => state.pages.find((p) => p.id === id);
const rank = (p) => NEED_RANK[p.needBy] ?? 9;

function fmt(text) {
  return esc(text).split('\n').map((line) => {
    const m = line.match(/^(\s*)(Goal|Stuck|Tried|Guess)(\s*[:\-–])(.*)$/i);
    return m ? `${m[1]}<span class="h">${m[2]}${m[3]}</span>${m[4]}` : line;
  }).join('\n');
}
const PIN = () => `<span class="tape" aria-hidden="true"></span>`;
const CLIP = `<svg class="clip" viewBox="0 0 22 56" aria-hidden="true"><path d="M7 14v28a5 5 0 0 0 10 0V10a8 8 0 0 0-16 0v34" fill="none" stroke="#8A93A8" stroke-width="2.6" stroke-linecap="round"/></svg>`;
const LOCK = `<svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="10" width="16" height="11" rx="2.5" fill="currentColor"/><path d="M8 10V7a4 4 0 0 1 8 0v3" stroke="currentColor" stroke-width="2.4" fill="none"/></svg>`;
const dots = (n, max = 12) => `<span class="metoo-dots" aria-label="${n} students said me too">${'<i></i>'.repeat(Math.min(n, max))}</span>`;
const TAG_OK = (cls = '') => `<span class="stamp ${cls}">Understood</span>`;

let ducks = [];
function duck(host, opts) { const d = mountDuck(host, opts); ducks.push(d); return d; }
function clearDucks() { ducks.forEach((d) => d.destroy()); ducks = []; }
let timers = [];
function later(fn, ms) { const t = setTimeout(fn, ms); timers.push(t); return t; }
function every(fn, ms) { const t = setInterval(fn, ms); timers.push(t); return t; }
function clearTimers() { timers.forEach((t) => { clearTimeout(t); clearInterval(t); }); timers = []; }

function toast(msg) {
  $$('.toast').forEach((t) => t.remove());
  const t = document.createElement('div');
  t.className = 'toast'; t.textContent = msg; document.body.appendChild(t);
  setTimeout(() => t.remove(), 2600);
}
function modal(html, onMount) {
  const s = document.createElement('div');
  s.className = 'scrim';
  s.innerHTML = `<div class="modal" role="dialog" aria-modal="true">${html}</div>`;
  const close = () => { s.remove(); document.removeEventListener('keydown', onKey); };
  const onKey = (e) => { if (e.key === 'Escape') close(); };
  s.addEventListener('click', (e) => { if (e.target === s || e.target.closest('[data-close]')) close(); });
  document.addEventListener('keydown', onKey);
  document.body.appendChild(s);
  onMount?.(s, close);
  return close;
}
function autoType(el, text, done, speed = 26) {
  let i = 0;
  el.focus();
  const step = () => {
    i++;
    el.value = text.slice(0, i);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    if (i < text.length) later(step, text[i - 1] === '\n' ? speed * 9 : speed + (Math.random() * 18 | 0));
    else done?.();
  };
  step();
}
const isDemoKey = (e) => e.altKey && e.shiftKey && e.code === 'KeyD';

// ---------- roles & nav ----------
const NAV = {
  ask: [['#/', 'Home'], ['#/mine', 'My pages'], ['#/board', 'Boards'], ['#/archive', 'Archive']],
  help: [['#/requests', 'Requests'], ['#/board', 'Boards'], ['#/helped', 'Pages you helped'], ['#/archive', 'Archive'], ['#/topics', 'Topics']],
};
const HELP_ONLY = /^#\/(requests|helped|topics)/;
const ASK_ONLY = /^#\/($|write|check|send|direct|mine)/;

function setRole(role, go = true) {
  if (state.role === role) return;
  if (/^#\/(board|chat|archive|me)/.test(location.hash)) { state.role = role; save(); render(); return; }
  state.last[state.role] = location.hash || '#/';
  state.role = role; save();
  if (!go) return;
  if (location.hash === state.last[role]) render(); else location.hash = state.last[role];
}
function paintChrome() {
  $$('.role button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.role === state.role)));
  const h = location.hash || '#/';
  $('#nav').innerHTML = NAV[state.role].map(([href, label]) => {
    const cur = href === '#/' ? h === '#/' || h === '' : h.startsWith(href);
    const n = href === '#/requests' ? pendingRequests().length : 0;
    return `<a href="${href}" ${cur ? 'aria-current="page"' : ''}>${label}${n ? `<span class="badge">${n}</span>` : ''}</a>`;
  }).join('');
  const d = duckById(myDuckId());
  $('#whoami').innerHTML = `${avatarSVG(d, 30)}<span>${esc(d.name)}</span>`;
}
$$('.role button').forEach((b) => b.addEventListener('click', () => setRole(b.dataset.role)));
$('#reset').addEventListener('click', () => {
  try { localStorage.removeItem(KEY); } catch {}
  state = fresh(); save(); boardCourse = null;
  if (location.hash === '#/' || location.hash === '') render(); else location.hash = '#/';
  toast('Demo reset.');
});

// ---------- router ----------
function render() {
  clearDucks(); clearTimers();
  let h = location.hash || '#/';
  if (HELP_ONLY.test(h) && state.role !== 'help') { state.role = 'help'; save(); }
  if (ASK_ONLY.test(h) && state.role !== 'ask') { state.role = 'ask'; save(); }
  paintChrome();
  const [, route, id] = h.match(/^#\/([^/]*)\/?(.*)$/) || [, '', ''];
  const views = { '': home, write, check, send, direct, chat, requests, mine, board, helped, archive, topics, me };
  (views[route] || home)(id);
  app.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', render);

// ---------- A1: home ----------
function home() {
  app.innerHTML = `
  <div class="wrap"><section class="home">
    <div class="home-duck" id="hd"></div>
    <div>
      <p class="eyebrow">Hi. Nobody else is here.</p>
      <h1 class="h-xl">What's going on?</h1>
      <p class="lede">Before you ask anyone, explain it to the duck. Most doubts get clearer once they're written down.</p>
      <div class="doors">
        <a class="door door-stuck" href="#/write">
          <span class="ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="M13.5 6.5l4 4"/></svg></span>
          <span><b>I'm stuck on something</b><span>Write it out on a private page first.</span></span>
          <span class="arrow">→</span>
        </a>
        <a class="door door-check" href="#/check">
          <span class="ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/><path d="M8.5 11l1.8 1.8 3.4-3.6"/></svg></span>
          <span><b>I have an answer I don't fully get</b><span>From AI, a friend or the internet. Check it step by step.</span></span>
          <span class="arrow">→</span>
        </a>
      </div>
      <div class="home-links"><a href="#/mine">My pages</a><a href="#/board">Course boards</a><a href="#/archive">Archive</a><a href="#/me">Your duck</a></div>
      <p class="credit">Duck model: <a href="https://sketchfab.com/3d-models/rubberduck-5b20ca71fe4f475e8838420fd66519d2" target="_blank" rel="noopener">“RubberDuck” by KOMIRA.studio</a>, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a></p>
    </div>
  </section></div>`;
  const d = duck($('#hd'), { size: 'lg', yaw: 0.5 });
  later(() => d.hop(), 900);
}

// ---------- A2: the notepad ----------
function nudgeFor(text) {
  const len = text.trim().length;
  if (!len) return ['Start anywhere. Only you can see this page.', 'Tap a word on the right if you want a heading.'];
  if (!has(text, 'Stuck') && len < 50) return ['Keep going. What were you trying to do?', ''];
  if (!has(text, 'Stuck')) return ['Where exactly does it stop making sense?', 'Tap “Stuck” and point to the step or line.'];
  if (!has(text, 'Tried')) return ['What did you try? Even what didn’t work helps.', 'It also saves whoever helps you a lot of time.'];
  if (!has(text, 'Guess')) return ['Any guess about what’s going on? It’s fine to be wrong.', ''];
  return ['Read it back once. Does it still feel stuck?', 'If it cleared up, that counts.'];
}
function today() {
  const d = new Date();
  return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }).toLowerCase();
}
function write() {
  const dr = state.draft;
  app.innerHTML = `
  <div class="desk"><div class="write">
    <aside class="write-side">
      <div class="write-duck" id="wd"></div>
      <div class="nudge" id="nudge" aria-live="polite"></div>
    </aside>
    <div class="pad-wrap">
      <div class="pad" id="pad">
        <div class="pad-binding"></div>
        <div class="pad-sheet">
          <div class="pad-head">Course:
            <select id="course" aria-label="Course">${COURSES.map((c) => `<option ${c === dr.course ? 'selected' : ''}>${c}</option>`).join('')}</select>
            <span class="date">${today()}</span>
          </div>
          <label class="pad-hint" for="t">Explain it to the duck, like you would to a friend.</label>
          <textarea id="t" spellcheck="false" placeholder="Start anywhere…">${esc(dr.text)}</textarea>
        </div>
      </div>
      <div class="write-actions">
        <span class="note"></span>
        <button class="btn btn-ghost" id="solved">I figured it out</button>
        <button class="btn btn-red" id="tear">Still stuck? Tear it off</button>
      </div>
    </div>
    <div class="tabs" id="tabs">
      <p>Add a heading</p>
      ${HEADS.map((k) => `<button class="tab" data-key="${k}" type="button"><span class="tick"></span>${k}</button>`).join('')}
    </div>
  </div></div>`;

  const t = $('#t'), nudge = $('#nudge');
  const d = duck($('#wd'), { size: 'md', yaw: 0.6 });
  let lastNudge = '', idle;
  const grow = () => { t.style.height = 'auto'; t.style.height = Math.max(t.scrollHeight, 380) + 'px'; };
  const sync = (typing) => {
    dr.text = t.value; save();
    grow();
    const [msg, small] = nudgeFor(t.value);
    if (msg !== lastNudge) {
      const first = !lastNudge;
      lastNudge = msg;
      const put = () => { nudge.innerHTML = `${esc(msg)}${small ? `<small>${esc(small)}</small>` : ''}`; nudge.classList.remove('swap'); };
      if (first) put(); else { nudge.classList.add('swap'); later(() => { put(); d.hop(); }, typing ? 600 : 200); }
    }
    $$('.tab').forEach((b) => b.classList.toggle('done', has(t.value, b.dataset.key)));
    const ok = t.value.trim().length >= 25;
    $('#tear').disabled = !ok; $('#solved').disabled = !ok;
    if (typing) { d.set('reading'); clearTimeout(idle); idle = setTimeout(() => d.set('idle'), 900); }
  };
  t.addEventListener('input', () => sync(true));
  $('#course').addEventListener('change', (e) => { dr.course = e.target.value; save(); });
  $('#tabs').addEventListener('click', (e) => {
    const b = e.target.closest('.tab'); if (!b) return;
    const k = b.dataset.key;
    let v = t.value.replace(/\s+$/, '');
    v = (v ? v + '\n' : '') + k + ': ';
    t.value = v; t.focus(); t.setSelectionRange(v.length, v.length);
    sync(false);
  });
  t.addEventListener('keydown', (e) => {
    if (isDemoKey(e)) { e.preventDefault(); t.value = ''; autoType(t, SEED.demo.text); }
  });
  $('#solved').addEventListener('click', () => {
    const p = makeMine({ course: dr.course, text: dr.text, title: deriveTitle(dr.text), status: 'solved' });
    state.pages.push(p); dr.text = ''; save();
    modal(`<div style="display:grid;grid-template-columns:150px 1fr;gap:8px;align-items:center">
      <div id="md" style="height:150px"></div>
      <div><h2 class="h-m">Writing it out did it.</h2><p class="sub" style="margin:8px 0 0">Nothing was posted. The page is saved in My pages as solved while writing.</p></div></div>
      <div class="modal-actions"><a class="btn btn-ghost" href="#/mine" data-close>My pages</a><a class="btn btn-ink" href="#/" data-close>Back home</a></div>`,
    (s) => { const dd = duck($('#md', s), { size: 'sm', yaw: 0.5 }); setTimeout(() => dd.celebrate(), 250); });
    render();
if (new URLSearchParams(location.search).has('tour')) document.body.classList.add('touring');
if (new URLSearchParams(location.search).has('tour')) import('./tour.js').then((m) => setTimeout(() => m.runTour().catch((e) => { console.error(e); window.__tourError = String(e); }), 1200));
  });
  $('#tear').addEventListener('click', () => {
    state.pending = { from: 'write', course: dr.course, text: dr.text, title: deriveTitle(dr.text), type: null, needBy: null };
    dr.text = ''; save();
    const pad = $('#pad .pad-sheet');
    pad.classList.add('torn', 'tearing');
    later(() => { location.hash = '#/send'; }, 720);
  });
  sync(false);
  if (!dr.text) t.focus();
}
function deriveTitle(text) {
  if (text.trim() === SEED.demo.text.trim()) return SEED.demo.title;
  const m = text.match(/^\s*Stuck\s*[:\-–]\s*(.+)$/im);
  let s = (m ? m[1] : text.trim().split('\n')[0]).trim();
  const q = s.split(/(?<=[.?!])\s+/).find((x) => /\b(why|how|what|don't|dont|can't|cant|when|is|does)\b/i.test(x)) || s;
  s = q.replace(/^i\s+/i, 'I ').replace(/^./, (c) => c.toUpperCase());
  return s.length > 80 ? s.slice(0, 77).replace(/\s+\S*$/, '') + '…' : s;
}
function makeMine(p) {
  return { id: 'm' + Date.now().toString(36), mine: true, thread: [], metoo: 0, ago: 'Just now', type: null, needBy: null, ...p };
}

// ---------- A3: check an answer ----------
function check() {
  const c = state.check;
  if (!c.steps) c.steps = c.answer.split('\n').map((s) => s.trim()).filter(Boolean).map((orig) => ({ orig, words: '', cant: false }));
  let editing = false;
  const draw = () => {
    const circled = c.steps.filter((s) => s.cant).length;
    app.innerHTML = `
    <div class="desk"><div class="write">
      <aside class="write-side">
        <div class="write-duck" id="wd"></div>
        <div class="nudge" id="nudge" aria-live="polite"></div>
        </aside>
      <div class="pad-wrap">
        <div class="pad" id="pad">
          <div class="pad-binding"></div>
          <div class="pad-sheet plain">
            <div class="pad-head">Course:
              <select id="course" aria-label="Course">${COURSES.map((x) => `<option ${x === c.course ? 'selected' : ''}>${x}</option>`).join('')}</select>
              <span class="date">${today()}</span>
            </div>
            <div class="printout">
              <div class="src">The answer you got <button type="button" id="edit" style="float:right;border:0;background:none;font:inherit;color:var(--pen);text-transform:none;letter-spacing:0;cursor:pointer;text-decoration:underline">${editing ? 'Done' : 'Paste a different one'}</button></div>
              ${editing ? `<textarea id="ans" aria-label="Paste the answer">${esc(c.answer)}</textarea>` : c.steps.map((s, i) => `<div>${i + 1}. ${esc(s.orig)}</div>`).join('')}
            </div>
            <p class="pad-hint">Now say each step in your own words.</p>
            <ol class="steps">${c.steps.map((s, i) => `
              <li class="step ${s.cant ? 'circled' : ''}" data-i="${i}">
                <span class="num">${i + 1}</span>
                <div class="orig">${esc(s.orig)}</div>
                <div class="mine-words">
                  <input aria-label="Step ${i + 1} in your own words" placeholder="in my words…" value="${esc(s.words)}">
                  <button type="button" class="cant" aria-pressed="${s.cant}">${s.cant ? 'Circled' : "Can't explain this"}</button>
                </div>
              </li>`).join('')}
            </ol>
          </div>
        </div>
        <div class="write-actions">
          <span class="note"></span>
          <button class="btn btn-ghost" id="allgood">I can explain all of it</button>
          <button class="btn btn-red" id="askcirc" ${circled ? '' : 'disabled'}>Ask about the circled step</button>
        </div>
      </div>
      <div></div>
    </div></div>`;
    const d = duck($('#wd'), { size: 'md', yaw: 0.6 });
    const nudge = $('#nudge');
    const setN = () => {
      const anyWords = c.steps.some((s) => s.words.trim());
      const n = c.steps.some((s) => s.cant)
        ? ['That circled step is your real question.', 'Everything else you explained goes along with it.']
        : anyWords ? ['If a step only makes sense while you read it, circle it.', ''] : ['Say each step like you’re telling a friend. Circle the one you can’t.', 'Only you can see this page.'];
      nudge.innerHTML = `${esc(n[0])}${n[1] ? `<small>${esc(n[1])}</small>` : ''}`;
    };
    setN();
    $('#course').addEventListener('change', (e) => { c.course = e.target.value; save(); });
    $('#edit').addEventListener('click', () => {
      if (editing) { c.answer = $('#ans').value; c.steps = null; check(); return; }
      editing = true; draw();
    });
    $$('.step').forEach((li) => {
      const i = +li.dataset.i, inp = $('input', li);
      inp.addEventListener('input', () => { c.steps[i].words = inp.value; save(); d.set('reading'); setN(); });
      inp.addEventListener('blur', () => d.set('idle'));
      $('.cant', li).addEventListener('click', () => { c.steps[i].cant = !c.steps[i].cant; save(); draw(); if (c.steps[i].cant) later(() => ducks.at(-1)?.hop(), 300); });
    });
    $('#allgood').addEventListener('click', () => {
      state.pages.push(makeMine({ course: c.course, title: 'Checked an answer step by step', text: c.steps.map((s, i) => `${i + 1}. ${s.words || s.orig}`).join('\n'), status: 'checked' }));
      state.check = { course: c.course, answer: c.answer, steps: null }; save();
      toast('Checked. You can explain every step.');
      location.hash = '#/mine';
    });
    $('#askcirc').addEventListener('click', () => {
      const idx = c.steps.findIndex((s) => s.cant);
      const st = c.steps[idx];
      const others = c.steps.map((s, i) => (i !== idx && s.words.trim() ? `step ${i + 1}: ${s.words.trim()}` : null)).filter(Boolean);
      const text = `Goal: understand an answer i was given, step by step\nStuck: step ${idx + 1}. "${st.orig}"${st.words.trim() ? `\nmy try: ${st.words.trim()}` : ''}\nTried: explained the other steps in my own words${others.length ? '\n' + others.join('\n') : ''}`;
      const short = st.orig.length > 60 ? st.orig.slice(0, 57).replace(/\s+\S*$/, '') + '…' : st.orig;
      state.pending = { from: 'check', course: c.course, text, title: `I can't explain step ${idx + 1}: ${short}`, type: null, needBy: null };
      state.check = { course: c.course, answer: c.answer, steps: null }; save();
      $('#pad .pad-sheet').classList.add('torn', 'tearing');
      later(() => { location.hash = '#/send'; }, 720);
    });
  };
  draw();
}

// ---------- A4: pass it on ----------
function pageBlock(p, { titleEdit = false, pin = false, stamp = '' } = {}) {
  return `<div class="page torn">
    ${pin ? PIN() : ''}
    ${titleEdit
      ? `<div class="page-title"><label for="title">Title (you can edit it)</label><textarea id="title" rows="1">${esc(p.title)}</textarea></div>`
      : `<div class="page-title">${esc(p.title)}</div>`}
    <div class="page-text">${fmt(p.text)}</div>
    ${stamp}
  </div>`;
}
function send() {
  const p = state.pending;
  if (!p) { location.hash = '#/'; return; }
  const sim = p.course === 'DSA' ? SEED.similar.map((id) => state.archive.find((a) => a.id === id)).filter(Boolean)
    : state.archive.filter((a) => a.course === p.course).slice(0, 2);
  const ready = p.type && p.needBy;
  app.innerHTML = `
  <div class="desk"><div class="send">
    <div>
      <a class="back" href="#/${p.from === 'check' ? 'check' : 'write'}" id="back">← Back to the pad</a>
      <div style="margin-top:22px" class="arrive">${pageBlock(p, { titleEdit: true })}</div>
      <p style="margin:18px 6px 0;font-size:14px;color:var(--ink-2)">This page is what a helper sees. Your name never appears on it.</p>
      <div class="field" style="margin-top:30px"><h3>Others pinned these before. Is one of them yours?</h3>
        <div class="similar">${sim.map((a) => `<button type="button" data-a="${a.id}"><span>${esc(a.title)}<small>${esc(a.course)} · understood</small></span><span aria-hidden="true">→</span></button>`).join('')}</div>
      </div>
    </div>
    <div class="panel">
      <div><p class="eyebrow">Still stuck. That's fine.</p><h1 class="h-l">Pass it on</h1>
        <p class="send-intro lede" style="font-size:17px">You've done the hard part: your doubt is clear now. Pick who should see it.</p></div>
      <div class="field"><h3>What kind of doubt is it?</h3>
        <div class="choices" data-k="type">${Object.entries(TYPE).map(([k, v]) => `<button class="choice" type="button" data-v="${k}" aria-pressed="${p.type === k}">${v}</button>`).join('')}</div>
        ${p.type === 'graded' ? `<div class="note-graded">✎ Helpers will give hints, not solutions.</div>` : ''}
      </div>
      <div class="field"><h3>When do you need it by?</h3>
        <div class="choices" data-k="needBy">${Object.entries(NEED).map(([k, v]) => `<button class="choice" type="button" data-v="${k}" aria-pressed="${p.needBy === k}">${v}</button>`).join('')}</div>
      </div>
      <div class="field"><h3>Send it</h3>
        <div class="sendto">
          <button class="pinit" id="pinit" type="button" ${ready ? '' : 'disabled'}>
            <svg viewBox="0 0 26 26" fill="none" stroke="#FFC800" stroke-width="2" aria-hidden="true"><rect x="5" y="4" width="16" height="19"/><path d="M9 9h8M9 13h8M9 17h5"/></svg>
            <b>Pin it to the ${esc(p.course)} board</b><span>A public thread, as your duck. Anyone free can reply. Nobody gets pinged.</span></button>
          <button class="direct-btn" id="direct" type="button" ${ready ? '' : 'disabled'}>
            <svg viewBox="0 0 26 26" fill="none" stroke="#141B33" stroke-width="2" aria-hidden="true"><rect x="3" y="5" width="20" height="14"/><path d="M8 19v4l5-4"/></svg>
            <b>Ask a duck directly</b><span>${state.social.ducks.filter((d) => d.available && (d.courses || []).includes(p.course)).length} ducks are available for ${esc(p.course)} right now.</span></button>
          <button class="friend" id="friend" type="button" ${ready ? '' : 'disabled'}>
            <svg viewBox="0 0 26 26" fill="none" stroke="#141B33" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 13l18-8-6 17-3.5-7.5L4 13z"/></svg>
            <b>Send it to a friend</b><span>A link and a message to paste into your usual chat.</span></button>
        </div>
        ${ready ? '' : '<p class="need-more" style="margin-top:10px">Pick a kind and a time first.</p>'}
      </div>
    </div>
  </div></div>`;
  const ti = $('#title');
  const fit = () => { ti.style.height = 'auto'; ti.style.height = ti.scrollHeight + 'px'; };
  ti.addEventListener('input', () => { p.title = ti.value.replace(/\n/g, ' '); save(); fit(); });
  fit();
  $$('.choices').forEach((g) => g.addEventListener('click', (e) => {
    const b = e.target.closest('.choice'); if (!b) return;
    p[g.dataset.k] = b.dataset.v; save(); send();
  }));
  $$('.similar button').forEach((b) => b.addEventListener('click', () => openArchived(state.archive.find((a) => a.id === b.dataset.a), 'Close, but not quite it')));
  $('#back').addEventListener('click', () => {
    if (p.from === 'write') { state.draft.text = p.text; state.draft.course = p.course; }
    state.pending = null; save();
  });
  $('#pinit').addEventListener('click', () => {
    const page = makeMine({ ...p, status: 'mine', pinned: true, pinnedAt: Date.now(), metoo: 1, thread: [] });
    delete page.from;
    state.pages.push(page); state.pending = null; save();
    location.hash = '#/board/' + page.id;
  });
  $('#direct').addEventListener('click', () => {
    const page = makeMine({ ...p, status: 'mine', pinned: false, metoo: 1, thread: [] });
    delete page.from;
    state.pages.push(page); state.pending = null; save();
    location.hash = '#/direct/' + page.id;
  });
  $('#friend').addEventListener('click', () => {
    const link = 'duckpad.app/p/' + (Math.abs(hash(p.title)) % 46656).toString(36).padStart(3, 'k') + 'f';
    const msg = `Hey, are you free at some point? I'm stuck on something in ${p.course}. I've written out where I'm stuck, so it should be quick to read. No rush if you're busy.\n\n${p.title}\n${link}`;
    modal(`<h2>Send it to a friend</h2><p class="sub">Paste this into your chat. Your friend opens the same page you wrote.</p>
      <div class="copyrow"><code>${esc(link)}</code><button class="btn btn-ghost" style="padding:6px 14px" data-copy="${esc(link)}">Copy link</button></div>
      <div class="bubble">${esc(msg)}</div>
      <div class="modal-actions"><button class="btn btn-ghost" data-copy="${esc(msg)}">Copy message</button><button class="btn btn-ink" id="sentok">Done</button></div>`,
    (s, close) => {
      $$('[data-copy]', s).forEach((b) => b.addEventListener('click', () => {
        navigator.clipboard?.writeText(b.dataset.copy).catch(() => {});
        b.textContent = 'Copied';
      }));
      $('#sentok', s).addEventListener('click', () => {
        const page = makeMine({ ...p, status: 'sent', link }); delete page.from;
        state.pages.push(page); state.pending = null; save(); close();
        location.hash = '#/mine';
      });
    });
  });
  const pg = $('.arrive .page');
  pg.animate([{ transform: 'translateY(-60px) rotate(6deg)', opacity: 0 }, { transform: 'rotate(-1.2deg)', opacity: 1 }], { duration: 520, easing: 'cubic-bezier(.2,.8,.2,1)' });
}
function openArchived(a, closeLabel = 'Close') {
  if (!a) return;
  modal(`<p class="eyebrow">${esc(a.course)} archive</p><h2 style="margin:6px 0 16px">${esc(a.title)}</h2>
    <div class="page torn" style="--lh:30px;margin-bottom:22px"><div class="page-text">${fmt(a.text)}</div>${TAG_OK()}</div>
    <div class="reply-card" style="margin-bottom:16px"><div class="who">${a.by ? 'Best reply · ' + esc(duckById(a.by).name) : 'Best reply'}</div><p>${esc(a.reply)}</p></div>
    <div class="modal-actions"><button class="btn btn-ink" data-close>${esc(closeLabel)}</button></div>`);
}

// ---------- people ----------
const duckById = (id) => (id === 'me' ? state.social.asker : state.social.ducks.find((d) => d.id === id)) || { name: 'A duck', color: 'grey', acc: 'none' };
const helperDuck = () => duckById(state.social.helperId);
const myDuckId = () => (state.role === 'help' ? state.social.helperId : 'me');
const REAL = { me: 'Ananya', [window.DUCKPAD_SOCIAL.helperId]: 'Karthik' };
const face = (d, size, online) => `<span class="face ${online ? 'online' : ''}">${avatarSVG(d, size)}</span>`;
function duckTag(id, { size = 30, you = false, reveal = false, online = false } = {}) {
  const d = duckById(id);
  return `<span class="duckid">${face(d, size, online)}<span class="duckid-t"><b>${esc(d.name)}</b>${reveal && REAL[id] ? `<em>${esc(REAL[id])}</em>` : ''}</span>${d.ta ? '<span class="chip ta">TA</span>' : ''}${you ? '<span class="chip">You</span>' : ''}</span>`;
}
const isResolved = (p) => !!p.best;
const pendingRequests = () => state.pages.filter((p) => p.chat && p.chat.duck === state.social.helperId && p.chat.status === 'requested');
const openChatsFor = (duckId) => state.pages.filter((p) => p.chat && p.chat.duck === duckId && p.chat.status === 'active');
function requestsLeft() { const h = helperDuck(); return Math.max(0, (h.limit || 2) - openChatsFor(h.id).length - pendingRequests().length); }

// ---------- My pages ----------
function statusOf(p) {
  if (p.status === 'solved') return ['Solved while writing', 'ok'];
  if (p.status === 'checked') return ['Checked', 'ok'];
  if (p.status === 'sent') return ['Sent to a friend', ''];
  if (isResolved(p)) return ['Resolved', 'ok'];
  if (p.chat?.status === 'requested') return ['Request sent', ''];
  if (p.chat?.status === 'active') return ['Chat open', 'live'];
  if (p.chat?.status === 'declined') return ['Not right now', ''];
  if (p.pinned) return [`On the board · ${p.thread.length} ${p.thread.length === 1 ? 'reply' : 'replies'}`, ''];
  return ['Draft', ''];
}
function pageLink(p) {
  if (p.chat && !(p.pinned && p.chat.status === 'declined')) return '#/chat/' + p.id;
  if (p.pinned) return '#/board/' + p.id;
  return null;
}
function mine() {
  const mineP = state.pages.filter((p) => p.mine).slice().reverse();
  app.innerHTML = `<div class="desk"><div class="wrap listpage">
    <header><div><h1 class="h-l">My pages</h1><p>Only you see this list. Pages you solved while writing never left the pad.</p></div>
      <a class="btn btn-ink" href="#/write">Write out a doubt</a></header>
    ${mineP.length ? `<div class="mine-grid">${mineP.map((p) => {
      const [label, kind] = statusOf(p); const href = pageLink(p);
      return `<a class="mini" ${href ? `href="${href}"` : ''} style="transform:rotate(${tilt(p.id, 1.2)}deg)">
        <div class="page torn">${PIN()}
          <div class="page-title">${esc(p.title)}</div><div class="page-text">${fmt(p.text)}</div>
          <div class="tagrow"><span class="chip">${esc(p.course)}</span><span class="chip ${kind === 'ok' ? 'okchip' : kind === 'live' ? 'urgent' : ''}">${esc(label)}</span></div>
        </div></a>`;
    }).join('')}</div>` : `<p class="lede">Nothing yet. Pages you write out show up here.</p>`}
  </div></div>`;
}

// ---------- Boards: list + open thread ----------
let boardCourse = null;
function boardList(course) {
  return state.pages.filter((p) => p.course === course && (p.status === 'open' || p.pinned))
    .sort((a, b) => (isResolved(a) - isResolved(b)) || rank(a) - rank(b) || (b.metoo || 0) - (a.metoo || 0));
}
function board(id) {
  const help = state.role === 'help';
  let open = id ? byId(id) : null;
  if (open) boardCourse = open.course;
  if (!boardCourse) boardCourse = (state.pages.find((p) => p.mine && p.pinned) || {}).course || 'DSA';
  const list = boardList(boardCourse);
  if (!open) open = list[0];
  const counts = Object.fromEntries(COURSES.map((c) => [c, boardList(c).filter((p) => !isResolved(p)).length]));
  const mineOpen = open && open.mine;
  app.innerHTML = `<div class="forum">
    <aside class="forum-side">
      <div class="fs-head"><h1>Boards</h1><p>Pick a course, then a doubt.</p></div>
      <div class="course-tabs2">${COURSES.map((c) => `<button type="button" data-c="${c}" aria-pressed="${c === boardCourse}">${c}<span>${counts[c]}</span></button>`).join('')}</div>
      <ul class="tlist">${list.map((p) => `
        <li><a href="#/board/${p.id}" class="${open && p.id === open.id ? 'on' : ''}">
          <span class="tl-title">${esc(p.title)}</span>
          <span class="tl-meta">
            ${isResolved(p) ? '<span class="chip okchip">Resolved</span>' : `<span class="chip ${p.needBy === 'tonight' ? 'urgent' : ''}">${esc(NEED[p.needBy] || '')}</span>`}
            ${p.type === 'graded' ? '<span class="chip graded">Hints only</span>' : ''}
            ${p.mine && !help ? '<span class="chip written">Yours</span>' : ''}
            <span class="tl-n">${p.thread.length} ${p.thread.length === 1 ? 'reply' : 'replies'} · ${p.metoo || 0} me too</span>
          </span></a></li>`).join('')}</ul>
    </aside>
    <section class="forum-main">${open ? threadHTML(open, help) : '<p class="lede">No doubts on this board yet.</p>'}</section>
  </div>`;

  $$('.course-tabs2 button').forEach((b) => b.addEventListener('click', () => { boardCourse = b.dataset.c; location.hash = '#/board'; if (location.hash === '#/board') board(); }));
  if (!open) return;
  bindThread(open, help);
  // a batchmate drops in on the demo doubt a few seconds after it is pinned
  if (mineOpen && !open.thread.length && open.title === SEED.demo.title && !open.demoReplied) {
    later(() => {
      open.demoReplied = true;
      open.thread.push({ id: open.id + 'r0', ...window.DUCKPAD_SOCIAL.demoThreadReply, ago: 'just now' });
      open.metoo = Math.max(open.metoo || 1, 3); save();
      if (location.hash === '#/board/' + open.id || location.hash === '#/board') board(open.id);
      toast(`${duckById(window.DUCKPAD_SOCIAL.demoThreadReply.duck).name} replied on your page.`);
    }, 4500);
  }
}
function threadHTML(p, help) {
  const asker = p.mine && !help;
  const resolved = isResolved(p);
  return `
    <div class="thread-head">
      <span class="eyebrow">${esc(p.course)} board · ${esc(TYPE[p.type] || '')} · needed by ${esc((NEED[p.needBy] || '').toLowerCase())}</span>
      <span>${duckTag(p.mine ? 'me' : (p.by || 'd14'), { size: 26, you: asker })}</span>
    </div>
    <div class="thread-page">${pageBlock(p, { pin: true, stamp: resolved ? TAG_OK('big') : '' })}</div>
    <div class="thread-actions">
      ${dots(p.metoo || 0, 10)}<span class="muted">${p.metoo || 0} ${p.metoo === 1 ? 'student has' : 'students have'} this doubt</span>
      <span class="spacer"></span>
      ${!p.mine && !help ? `<button class="btn ${p.metooMine ? 'btn-ink' : 'btn-ghost'} btn-sm" id="metoo">${p.metooMine ? '✓ Me too' : 'Me too'}</button>` : ''}
      ${asker && !resolved && !p.chat ? `<a class="btn btn-ink btn-sm" href="#/direct/${p.id}">Ask a duck directly</a>` : ''}
      ${asker && p.chat ? `<a class="btn btn-ghost btn-sm" href="#/chat/${p.id}">Open your chat</a>` : ''}
    </div>
    <div class="convo">
    <h2 class="thread-h">${p.thread.length ? `${p.thread.length} ${p.thread.length === 1 ? 'reply' : 'replies'}` : 'No replies yet'}</h2>
    ${!p.thread.length ? `<p class="muted" style="margin:0 0 18px">${asker ? 'Nobody was pinged. Anyone who has done the course can reply when they are free.' : 'Be the first duck to reply.'}</p>` : ''}
    <ol class="replies">${p.thread.map((r) => `
      <li class="reply ${r.best ? 'best' : ''} ${r.duck === myDuckId() ? 'me' : ''}">
        ${face(duckById(r.duck), 40, duckById(r.duck).available)}
        <div class="reply-body">
          <div class="reply-h"><b>${esc(duckById(r.duck).name)}</b>${duckById(r.duck).ta ? '<span class="chip ta">TA</span>' : ''}<span class="muted">${esc(r.ago || '')}</span>${r.best ? '<span class="chip okchip">Best reply</span>' : ''}</div>
          <div class="reply-bub">${esc(r.text)}</div>
          ${asker && !resolved && r.duck !== 'me' ? `<button class="linkbtn" data-best="${r.id}">Mark as best reply</button>` : ''}
        </div>
      </li>`).join('')}</ol>
    ${resolved ? '' : `
    ${p.type === 'graded' ? `<div class="graded-banner"><span>✎</span><span><b>Graded work.</b> Give a hint or point to the concept. Don't solve it.</span></div>` : ''}
    <div class="composer">
      ${face(duckById(myDuckId()), 36, false)}
      <textarea id="rtext" rows="2" placeholder="${asker ? 'Add a follow-up…' : 'Reply as ' + esc(duckById(myDuckId()).name) + '…'}"></textarea>
      <button class="btn btn-ink btn-sm" id="rpost" disabled>Post</button>
    </div>`}
    </div>`;
}
function bindThread(p, help) {
  $('#metoo')?.addEventListener('click', () => { p.metooMine = !p.metooMine; p.metoo = (p.metoo || 0) + (p.metooMine ? 1 : -1); save(); board(p.id); });
  const rt = $('#rtext'), rp = $('#rpost');
  if (rt) {
    rt.addEventListener('input', () => { rp.disabled = rt.value.trim().length < 2; });
    rp.addEventListener('click', () => {
      p.thread.push({ id: p.id + 'r' + Date.now().toString(36), duck: myDuckId(), text: rt.value.trim(), ago: 'just now' });
      save(); board(p.id);
    });
  }
  $$('[data-best]').forEach((b) => b.addEventListener('click', () => {
    const r = p.thread.find((x) => x.id === b.dataset.best);
    resolve(p, { duck: r.duck, text: r.text, where: 'thread' }, () => board(p.id));
    r.best = true; save();
  }));
}
function resolve(p, best, after) {
  p.best = best;
  if (p.chat) p.chat.status = 'closed';
  if (best.duck === state.social.helperId) state.helped.unshift({ title: p.title, course: p.course, text: best.text, when: 'Just now' });
  save();
  after?.();
  const d = duckById(best.duck);
  modal(`<div class="resolved-m"><div id="rd" class="rd"></div><div>
      <h2>Resolved.</h2><p class="sub">${esc(d.name)} gets your thanks. Want the next person with this doubt to find it?</p></div></div>
    <label class="optrow"><input type="checkbox" id="toarch"> <span><b>Add it to the ${esc(p.course)} archive</b><br><span class="muted">Your page and the best reply only. ${best.where === 'chat' ? 'The rest of the chat stays private.' : ''}</span></span></label>
    <div class="modal-actions"><button class="btn btn-ink" id="rdone">Done</button></div>`,
  (s, close) => {
    const dd = duck($('#rd', s), { size: 'sm', yaw: 0.5 }); setTimeout(() => dd.celebrate(), 250);
    $('#rdone', s).addEventListener('click', () => {
      if ($('#toarch', s).checked) {
        state.archive.unshift({ id: 'u' + p.id, course: p.course, title: p.title, level: 'basic', tags: ['New'], text: p.text, reply: best.text, by: best.duck, fresh: true });
        p.archived = true; save(); toast(`Added to the ${p.course} archive.`);
      }
      close();
    });
  });
}

// ---------- Ask a duck directly ----------
function direct(id) {
  const p = byId(id);
  if (!p) { location.hash = '#/mine'; return; }
  const avail = state.social.ducks.filter((d) => d.available && (d.courses || []).includes(p.course) && (d.id !== state.social.helperId || requestsLeft() > 0));
  app.innerHTML = `<div class="desk"><div class="direct">
    <div><a class="back" href="${p.pinned ? '#/board/' + p.id : '#/mine'}">← Back</a>
      <div style="margin-top:20px">${pageBlock(p, { pin: true })}</div>
      <p class="muted" style="margin-top:16px">Your page goes with the request, so they can see where you're stuck before saying yes.</p></div>
    <div>
      <p class="eyebrow">${esc(p.course)} · available now</p>
      <h1 class="h-l" style="margin:6px 0 10px">Ask a duck directly</h1>
      <p class="lede" style="font-size:16.5px">These ducks switched on “Available now” for ${esc(p.course)} and set how many requests they'll take tonight. They can say yes or “not right now”, nothing personal either way.</p>
      <ul class="ducklist">${avail.map((d) => `
        <li>
          <div class="dl-ava">${face(d, 60, true)}</div>
          <div class="dl-body"><div class="dl-name"><b>${esc(d.name)}</b>${d.ta ? '<span class="chip ta">TA</span>' : ''}<span class="chip">${esc(d.year || '')}</span></div>
            <p>“${esc(d.status)}”</p></div>
          <button class="btn btn-ink btn-sm" data-ask="${d.id}">Send request</button>
        </li>`).join('')}</ul>
      ${avail.length ? '' : '<p class="lede">Nobody is available for this course right now. Pin it to the board and someone free will pick it up.</p>'}
    </div>
  </div></div>`;
  $$('[data-ask]').forEach((b) => b.addEventListener('click', () => {
    p.chat = { duck: b.dataset.ask, status: 'requested', messages: [], revealed: { me: false, helper: false } };
    save();
    if (b.dataset.ask !== state.social.helperId) {
      // other ducks in the sample reply after a moment; the demo helper is played by you
      later(() => { p.chat.status = 'active'; p.chat.messages.push({ from: 'helper', text: 'Hey, got your page. Give me a minute to read it.' }); save(); if (location.hash === '#/chat/' + p.id) chat(p.id); }, 4000);
    }
    location.hash = '#/chat/' + p.id;
  }));
}

// ---------- Requests (helper) ----------
function requests() {
  const h = helperDuck();
  const reqs = pendingRequests();
  const chats = openChatsFor(h.id);
  app.innerHTML = `<div class="desk"><div class="reqs">
    <aside class="avail-panel">
      <div class="ap-me">${face(h, 56, h.available)}<div><b>${esc(h.name)}</b><span class="muted">That's you when you help. <a href="#/me">Edit</a></span></div></div>
      <button class="avail" id="avail" type="button" aria-pressed="${!!h.available}"><span class="dot"></span><span><b>Available now</b><span>Askers can send you requests. Nobody gets pinged otherwise.</span></span><span class="switch"></span></button>
      <div class="field"><h3>Courses you're up for tonight</h3>
        <div class="choices" id="hcourses">${COURSES.map((c) => `<button class="choice" type="button" data-c="${c}" aria-pressed="${(h.courses || []).includes(c)}">${c}</button>`).join('')}</div></div>
      <div class="field"><h3>Your note</h3>
        <input class="line-input" id="hstatus" maxlength="50" value="${esc(h.status || '')}" placeholder="e.g. free till 11, good at recursion"></div>
      <div class="field"><h3>Requests you'll take tonight</h3>
        <div class="choices" id="hlimit">${[1, 2, 3].map((n) => `<button class="choice" type="button" data-n="${n}" aria-pressed="${(h.limit || 2) === n}">${n}</button>`).join('')}</div>
        <p class="side-small">${requestsLeft()} left. When it reaches 0 you drop off the list on your own.</p></div>
    </aside>
    <section>
      <h1 class="h-l">Requests</h1>
      <p class="lede" style="font-size:16.5px;margin-bottom:26px">Each request comes with the asker's written page. Say yes, or “not right now”. They only ever see those words.</p>
      ${reqs.length ? reqs.map((p) => `
        <article class="req">
          <div class="req-h">${duckTag('me', { size: 32 })}<span class="muted">wants help with ${esc(p.course)} · needed by ${esc((NEED[p.needBy] || '').toLowerCase())}</span></div>
          ${pageBlock(p)}
          <div class="row" style="justify-content:flex-end"><button class="btn btn-ghost btn-sm" data-no="${p.id}">Not right now</button><button class="btn btn-ink btn-sm" data-yes="${p.id}">Accept</button></div>
        </article>`).join('') : '<div class="empty-box"><b>No requests right now.</b><span>You can still reply to threads on the boards whenever you like.</span><a class="btn btn-ghost btn-sm" href="#/board">Go to the boards</a></div>'}
      ${chats.length ? `<h2 class="thread-h" style="margin-top:34px">Open chats</h2><ul class="tlist plain">${chats.map((p) => `<li><a href="#/chat/${p.id}"><span class="tl-title">${esc(p.title)}</span><span class="tl-meta"><span class="chip urgent">Chat open</span></span></a></li>`).join('')}</ul>` : ''}
    </section>
  </div></div>`;
  $('#avail').addEventListener('click', () => { h.available = !h.available; save(); requests(); });
  $$('#hcourses button').forEach((b) => b.addEventListener('click', () => { const c = b.dataset.c; h.courses = h.courses.includes(c) ? h.courses.filter((x) => x !== c) : [...h.courses, c]; save(); requests(); }));
  $('#hstatus').addEventListener('input', (e) => { h.status = e.target.value; save(); });
  $$('#hlimit button').forEach((b) => b.addEventListener('click', () => { h.limit = +b.dataset.n; save(); requests(); }));
  $$('[data-yes]').forEach((b) => b.addEventListener('click', () => { const p = byId(b.dataset.yes); p.chat.status = 'active'; save(); location.hash = '#/chat/' + p.id; }));
  $$('[data-no]').forEach((b) => b.addEventListener('click', () => { const p = byId(b.dataset.no); p.chat.status = 'declined'; save(); toast('Declined. They see “not right now”.'); requests(); }));
}

// ---------- Chat (one doubt, two people) ----------
function chat(id) {
  const p = byId(id);
  if (!p || !p.chat) { location.hash = '#/'; return; }
  const help = state.role === 'help';
  const c = p.chat;
  const meKey = help ? 'helper' : 'me';
  const other = help ? 'me' : c.duck;
  const otherRevealed = help ? c.revealed.me : c.revealed.helper;
  const resolved = isResolved(p);
  const S = window.DUCKPAD_SOCIAL.demoChat;
  const msgHTML = (m, i) => {
    const mineMsg = (m.from === 'helper') === help;
    const who = m.from === 'helper' ? c.duck : 'me';
    if (m.kind === 'meet') return `<li class="msg meet ${mineMsg ? 'mine' : ''}"><div class="meet-card"><span class="eyebrow">Meet or call?</span><b>${esc(m.place)}</b><span>${esc(m.time)}</span>
      ${!mineMsg && !m.ok ? `<button class="btn btn-ink btn-sm" data-meetok="${i}">Sounds good</button>` : m.ok ? '<span class="chip okchip">Agreed</span>' : '<span class="muted">Waiting for a yes</span>'}</div></li>`;
    if (m.kind === 'reveal') return `<li class="sys">${esc(duckById(who).name)} showed their name: <b>${esc(REAL[who] || '')}</b></li>`;
    return `<li class="msg ${mineMsg ? 'mine' : ''} ${p.best && p.best.msg === i ? 'best' : ''}">
      ${mineMsg ? '' : face(duckById(who), 32, false)}
      <div class="bub"><p>${esc(m.text)}</p>
        ${p.best && p.best.msg === i ? '<span class="chip okchip">Best reply</span>' : ''}
        ${!help && m.from === 'helper' && !resolved && c.status === 'active' ? `<button class="linkbtn" data-best="${i}">Mark as best reply</button>` : ''}</div></li>`;
  };
  let body;
  if (c.status === 'requested') {
    body = help
      ? `<div class="chat-wait"><b>${esc(duckById('me').name)} sent you a request.</b><div class="row"><button class="btn btn-ghost btn-sm" id="no">Not right now</button><button class="btn btn-ink btn-sm" id="yes">Accept</button></div></div>`
      : `<div class="chat-wait"><span class="pulse"></span><b>Request sent to ${esc(duckById(c.duck).name)}.</b><span class="muted">They can see your page. You'll get a reply here, or a “not right now”.</span></div>`;
  } else if (c.status === 'declined') {
    body = `<div class="chat-wait"><b>Not right now.</b><span class="muted">Nothing personal. Try another duck, or pin it to the board so anyone free can reply.</span>
      <div class="row">${!help ? `<a class="btn btn-ghost btn-sm" href="#/direct/${p.id}" id="again">Try another duck</a>${p.pinned ? '' : `<button class="btn btn-ink btn-sm" id="pinnow">Pin it to the board</button>`}` : ''}</div></div>`;
  } else {
    body = `<ol class="msgs" id="msgs">${c.messages.map(msgHTML).join('')}</ol>`;
  }
  app.innerHTML = `<div class="chat">
    <aside class="chat-side"><a class="back" href="${help ? '#/requests' : '#/mine'}">← ${help ? 'Requests' : 'My pages'}</a>
      <div style="margin-top:18px">${pageBlock(p, { pin: true, stamp: resolved ? TAG_OK('big') : '' })}</div>
      <p class="muted" style="margin-top:16px">This chat belongs to this one doubt. It closes when ${help ? 'they pick' : 'you pick'} the reply that helped.</p></aside>
    <section class="chat-main">
      <header class="chat-h">${duckTag(other, { size: 42, reveal: otherRevealed, online: other !== 'me' && duckById(other).available })}
        <span class="spacer"></span>
        ${c.status === 'active' && !resolved ? `<button class="btn btn-ghost btn-sm" id="reveal" ${c.revealed[meKey] ? 'disabled' : ''}>${c.revealed[meKey] ? 'Your name is shown' : 'Show my name'}</button>` : ''}
        ${resolved ? '<span class="chip okchip">Resolved</span>' : ''}
      </header>
      ${body}
      ${c.status === 'active' && !resolved ? `
      <div class="meet-form" id="meetform" hidden>
        <select id="mplace"><option>Library, 2nd floor</option><option>Hostel common room</option><option>Canteen</option><option>Video call</option></select>
        <select id="mtime"><option>Tonight, 9:00 pm</option><option>Tonight, 10:30 pm</option><option>Tomorrow, 8:30 am</option><option>Tomorrow, after class</option></select>
        <button class="btn btn-ink btn-sm" id="msend">Suggest</button>
      </div>
      <div class="composer">
        ${face(duckById(myDuckId()), 36, false)}
        <textarea id="ctext" rows="2" placeholder="Write a message…"></textarea>
        <button class="btn btn-ghost btn-sm" id="meet" type="button">Meet or call?</button>
        <button class="btn btn-ink btn-sm" id="csend" disabled>Send</button>
      </div>` : ''}
    </section>
  </div>`;
  const rerender = () => chat(id);
  $('#yes')?.addEventListener('click', () => { c.status = 'active'; save(); rerender(); });
  $('#no')?.addEventListener('click', () => { c.status = 'declined'; save(); location.hash = '#/requests'; });
  $('#pinnow')?.addEventListener('click', () => { p.pinned = true; p.pinnedAt = Date.now(); p.metoo = p.metoo || 1; save(); location.hash = '#/board/' + p.id; });
  $('#again')?.addEventListener('click', () => { p.chat = null; save(); });
  const ct = $('#ctext'), cs = $('#csend');
  if (ct) {
    ct.addEventListener('input', () => { cs.disabled = !ct.value.trim(); });
    ct.addEventListener('keydown', (e) => {
      if (isDemoKey(e)) {
        e.preventDefault();
        const helperMsgs = c.messages.filter((m) => m.from === 'helper' && !m.kind).length;
        const text = help ? (helperMsgs ? S.explain : S.accept) : S.askerReply;
        ct.value = ''; autoType(ct, text, null, 16);
      }
      if (e.key === 'Enter' && !e.shiftKey && !cs.disabled) { e.preventDefault(); cs.click(); }
    });
    cs.addEventListener('click', () => { c.messages.push({ from: meKey === 'helper' ? 'helper' : 'asker', text: ct.value.trim() }); save(); rerender(); $('#ctext')?.focus(); });
    $('#meet').addEventListener('click', () => { const f = $('#meetform'); f.hidden = !f.hidden; });
    $('#msend').addEventListener('click', () => { c.messages.push({ from: meKey === 'helper' ? 'helper' : 'asker', kind: 'meet', place: $('#mplace').value, time: $('#mtime').value }); save(); rerender(); });
  }
  $('#reveal')?.addEventListener('click', () => {
    c.revealed[meKey] = true;
    c.messages.push({ from: meKey === 'helper' ? 'helper' : 'asker', kind: 'reveal' });
    save(); rerender();
  });
  $$('[data-meetok]').forEach((b) => b.addEventListener('click', () => { c.messages[+b.dataset.meetok].ok = true; save(); rerender(); }));
  $$('[data-best]').forEach((b) => b.addEventListener('click', () => {
    const i = +b.dataset.best;
    resolve(p, { duck: c.duck, text: c.messages[i].text, where: 'chat', msg: i }, rerender);
  }));
  const ml = $('#msgs'); if (ml) ml.scrollTop = ml.scrollHeight;
}

// ---------- Your duck ----------
function me() {
  const d = state.role === 'help' ? helperDuck() : state.social.asker;
  app.innerHTML = `<div class="desk"><div class="wrap me">
    <div class="me-preview">${avatarSVG(d, 220)}<p class="me-name">${esc(d.name)}</p>${d.ta ? '<span class="chip ta">TA</span>' : ''}</div>
    <div>
      <p class="eyebrow">${state.role === 'help' ? 'When you help' : 'When you ask'}</p>
      <h1 class="h-l" style="margin:6px 0 10px">Your duck</h1>
      <p class="lede" style="font-size:16.5px">This is how everyone sees you, all semester, when you ask and when you help. People can learn which duck explains things well without knowing who you are. Your real name shows only if you choose to, and only to the person you're talking to.</p>
      <div class="field"><h3>Name</h3><div class="row" style="margin:0"><input class="line-input" id="dname" value="${esc(d.name)}" maxlength="22"><button class="btn btn-ghost btn-sm" id="roll">Another name</button></div></div>
      <div class="field"><h3>Colour</h3><div class="swatches">${Object.entries(COLORS).map(([k, v]) => `<button type="button" data-col="${k}" aria-pressed="${d.color === k}" aria-label="${k}" style="background:${v}"></button>`).join('')}</div></div>
      <div class="field"><h3>Accessory</h3><div class="accs">${ACCS.map((a) => `<button type="button" data-acc="${a}" aria-pressed="${d.acc === a}">${avatarSVG({ color: d.color, acc: a }, 56)}<span>${ACC_LABEL[a]}</span></button>`).join('')}</div></div>
    </div>
  </div></div>`;
  $('#dname').addEventListener('input', (e) => { d.name = e.target.value || d.name; save(); $('.me-name').textContent = d.name; });
  $('#roll').addEventListener('click', () => { d.name = randomName(); save(); me(); });
  $$('[data-col]').forEach((b) => b.addEventListener('click', () => { d.color = b.dataset.col; save(); me(); }));
  $$('[data-acc]').forEach((b) => b.addEventListener('click', () => { d.acc = b.dataset.acc; save(); me(); }));
}

// ---------- H3: pages you helped ----------
function helped() {
  const h = helperDuck();
  app.innerHTML = `<div class="desk"><div class="wrap listpage">
    <header><div><h1 class="h-l">Pages you helped with</h1><p>Doubts where the asker marked your reply as the one that helped. That's the whole thanks: no points, no counts.</p></div></header>
    <div class="helped-grid">${state.helped.map((x, i) => `
      <div class="mini helped-card" style="transform:rotate(${tilt('h' + i + x.title, 1)}deg)">
        <div class="page torn">${PIN()}
          <div class="page-title">${esc(x.title)}</div>
          <p class="src">${esc(x.course)} · ${esc(x.when)}</p>
          <div class="your-reply">${avatarSVG(h, 22)}<p>${esc(x.text || x.line || '')}</p></div>
          ${TAG_OK()}
        </div></div>`).join('')}</div>
  </div></div>`;
}

// ---------- B1: archive ----------
function archive() {
  app.innerHTML = `<div class="desk"><div class="wrap listpage">
    <header><div><h1 class="h-l">Course archive</h1><p>Doubts that were answered and understood, basics first. Explanations and hints, never full solutions.</p></div>
      <label class="search"><span aria-hidden="true">⌕</span><input id="q" placeholder="Search, for example recursion" aria-label="Search the archive"></label></header>
    <div class="archive-cols" id="cols"></div>
  </div></div>`;
  const draw = (q = '') => {
    const ql = q.toLowerCase();
    $('#cols').innerHTML = COURSES.map((c) => {
      const items = state.archive.filter((a) => a.course === c && (!ql || (a.title + a.text + (a.tags || []).join(' ')).toLowerCase().includes(ql)))
        .sort((a, b) => (b.fresh ? 1 : 0) - (a.fresh ? 1 : 0) || (a.level === 'basic' ? 0 : 1) - (b.level === 'basic' ? 0 : 1));
      return `<div><h3>${c}</h3><p class="basics">Basics first · ${items.length} pages</p>
        ${items.map((a) => `<a class="mini" href="javascript:void 0" data-a="${a.id}" style="transform:rotate(${tilt(a.id, 1.3)}deg)">
          <div class="page torn"><div class="page-title">${esc(a.title)}</div>
            <div class="tagrow">${a.level === 'basic' ? '<span class="chip">Basic</span>' : ''}${(a.tags || []).map((t) => `<span class="chip">${esc(t)}</span>`).join('')}</div>
            ${TAG_OK('inline')}</div></a>`).join('')}</div>`;
    }).join('');
    $$('[data-a]').forEach((el) => el.addEventListener('click', (e) => { e.preventDefault(); openArchived(state.archive.find((a) => a.id === el.dataset.a)); }));
  };
  draw();
  $('#q').addEventListener('input', (e) => draw(e.target.value));
}

// ---------- B2: topics for faculty and TAs ----------
function topics() {
  const extra = state.pages.filter((p) => p.mine && p.course === 'DSA' && p.status !== 'solved' && p.status !== 'checked').length;
  app.innerHTML = `<div class="desk"><div class="wrap listpage">
    <header><div><p class="eyebrow">For faculty and TAs</p><h1 class="h-l" style="margin-top:6px">Where each class is stuck this week</h1>
      <p>Counted from “me too” pins on the boards. Topics only, no names. A topic with many pins is worth ten minutes in the next class.</p></div></header>
    <div class="topics">${COURSES.map((c) => `<div class="topic-card"><h3>${c}</h3>
      ${(SEED.topics[c] || []).map((t, i) => {
        const n = t.count + (c === 'DSA' && i === 0 ? extra : 0);
        return `<div class="topic-row"><b>${esc(t.topic)}</b><span class="count">${n}</span><span class="bar">${dots(n, 14)}</span></div>`;
      }).join('')}</div>`).join('')}</div>
  </div></div>`;
}

// ---------- boot ----------
document.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && e.target.classList?.contains('pinned')) e.target.click();
});
render();
if (new URLSearchParams(location.search).has('tour')) document.body.classList.add('touring');
if (new URLSearchParams(location.search).has('tour')) import('./tour.js').then((m) => setTimeout(() => m.runTour().catch((e) => { console.error(e); window.__tourError = String(e); }), 1200));
