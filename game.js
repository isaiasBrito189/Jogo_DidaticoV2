'use strict';
const SK = ['#f0c9a0','#c68a5a','#8d5a3a','#f0c9a0'];
CITIZENS.forEach((c, i) => c.skin = SK[i % 4]);

/* ====== BASE ====== */
const $ = id => document.getElementById(id);
const cv = $('screen'), g = cv.getContext('2d');
g.imageSmoothingEnabled = false;
let scene = 'title', t = 0, locked = false;
const me = { x: 40, y: 180, tx: null, ty: null };
const keys = {};
let citizens = [];

const shuffle = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(p => p[1]);
const R = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };

/* ====== SONS (sintetizados, sem arquivos) ====== */
let AC = null, muted = false;
function tone(f, d, type = 'square', v = .05, at = 0, f2) {
  if (!AC || muted) return; const o = AC.createOscillator(), n = AC.createGain(), s = AC.currentTime + at;
  o.type = type; o.frequency.setValueAtTime(f, s); if (f2) o.frequency.exponentialRampToValueAtTime(f2, s + d);
  n.gain.setValueAtTime(v, s); n.gain.exponentialRampToValueAtTime(.0001, s + d); o.connect(n); n.connect(AC.destination); o.start(s); o.stop(s + d);
}
const SFX = {
  blip: p => tone(p, .04, 'square', .02), click: () => tone(520, .06, 'square', .05),
  good: () => [523, 659, 784].forEach((f, i) => tone(f, .12, 'square', .05, i * .1)), bad: () => tone(200, .3, 'sawtooth', .05, 0, 80),
  sign: () => { tone(880, .08, 'triangle', .07); tone(1320, .18, 'triangle', .07, .08); },
  horn: () => { tone(330, .3, 'sawtooth', .03); tone(415, .3, 'sawtooth', .03); }, vote: () => tone(600 + Math.random() * 300, .05, 'square', .03),
  win: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, .2, 'square', .06, i * .15))
};
const sfx = (n, p) => SFX[n] && SFX[n](p);

/* ====== PERSONAGEM PIXEL ====== */
function person(x, y, o, label, signed, c = g) {
  x = Math.round(x); y = Math.round(y + Math.sin(t / 8 + x) * (o.walk ? 1.5 : .4));
  const K = (col, a, b, w, h) => { c.fillStyle = col; c.fillRect(a, b, w, h); }, sk = o.skin || '#f0c9a0', st = o.walk ? Math.round(Math.sin(t / 3) * 2) : 0;
  K('#0006', x - 9, y + 27, 22, 5);
  K('#0d1020', x - 5, y + 19 + st, 5, 8); K('#0d1020', x + 3, y + 19 - st, 5, 8);
  K('#222', x - 6, y + 26 + st, 7, 3); K('#222', x + 3, y + 26 - st, 7, 3);
  K(o.shirt, x - 7, y + 6, 16, 14); K('rgba(0,0,0,.18)', x - 7, y + 16, 16, 4);
  K(o.shirt, x - 10, y + 7, 4, 11); K(o.shirt, x + 9, y + (o.up ? -6 : 7), 4, o.up ? 14 : 11);
  K(sk, x - 10, y + 17, 4, 3); K(sk, x + 9, y + (o.up ? -9 : 17), 4, 3);
  K('#fff', x - 2, y + 6, 6, 3); if (o.tie) K(o.tie, x, y + 8, 3, 9);
  if (o.cross) { K('#d8404a', x, y + 9, 3, 7); K('#d8404a', x - 2, y + 11, 7, 3); }
  K(sk, x - 5, y - 7, 12, 14); K(o.hair, x - 6, y - 9, 14, 5); K(o.hair, x - 6, y - 5, 2, 6); K(o.hair, x + 6, y - 5, 2, 6);
  if (o.long) { K(o.hair, x - 6, y + 1, 3, 9); K(o.hair, x + 5, y + 1, 3, 9); }
  K('#fff', x - 3, y - 2, 3, 3); K('#fff', x + 2, y - 2, 3, 3); K('#14182a', x - 2, y - 1, 2, 2); K('#14182a', x + 3, y - 1, 2, 2); K('#a5574a', x - 1, y + 3, 4, 1);
  if (o.glasses) { K('#14182a', x - 4, y - 3, 7, 1); K('#14182a', x + 1, y - 3, 7, 1); K('#14182a', x - 4, y + 1, 4, 1); K('#14182a', x + 2, y + 1, 4, 1); }
  if (o.hat) { K(o.hat, x - 7, y - 13, 16, 5); K(o.hat, x - 8, y - 9, 18, 2); }
  if (label) {
    g.font = '8px "Press Start 2P",monospace';
    const w = g.measureText(label).width + 10;
    R('#000a', x + 1 - w / 2, y - 24, w, 12);
    g.fillStyle = signed ? '#44c28a' : '#f2b632'; g.fillText(label, x + 6 - w / 2, y - 14);
  }
}
function portrait(canvas, o) {
  const c = canvas.getContext('2d');
  c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingEnabled = false; c.fillStyle = '#24325f'; c.fillRect(0, 0, canvas.width, canvas.height);
  c.setTransform(2.4, 0, 0, 2.4, 0, 0); person(15, 13, { ...o, walk: 0, up: 0 }, null, 0, c); c.setTransform(1, 0, 0, 1, 0, 0);
}
function face(o) { $('face').hidden = !o; if (o) portrait($('face'), o); }

/* ====== CENÁRIOS ====== */
const SUIT = ['#1d3a8a', '#3b3b4a', '#6b3fa0', '#2a5c4a', '#8a2c3a'], HAIR = ['#14182a', '#4a2a12', '#aaa', '#b4651c'];
function mini(x, y, k, yes) {
  const s = SUIT[k % 5], sk = SK[k % 4];
  R('#5a3f27', x - 12, y + 12, 28, 10); R(s, x - 6, y + 4, 13, 9);
  if (yes) { R(s, x + 6, y - 4, 3, 10); R(sk, x + 6, y - 7, 3, 3); R('#44c28a', x - 1, y + 5, 3, 3); }
  R(sk, x - 3, y - 5, 8, 9); R(HAIR[(k * 3) % 4], x - 3, y - 6, 8, 3);
}
function drawPlenary(votes) {
  R('#0c1430', 0, 0, 640, 360); R('#1a2550', 0, 0, 640, 110);
  R('#2a3a78', 220, 18, 200, 70); R('#e6b830', 232, 28, 176, 50); R('#2c8a4e', 244, 36, 152, 34);
  g.font = '10px "Press Start 2P"'; g.fillStyle = '#fff'; g.fillText('CONGRESSO', 262, 58);
  R('#3b2a1c', 0, 110, 640, 250);
  for (let r = 0; r < 4; r++) for (let i = 0; i < 12; i++) { const k = r * 12 + i; mini(40 + i * 48 + (r % 2) * 20, 130 + r * 34, k, votes !== undefined && k < votes); }
  R('#2a1a10', 0, 272, 640, 88);
}
/* tribunal do desempate */
function drawCourt() {
  R('#1b1420', 0, 0, 640, 360);
  for (let i = 0; i < 5; i++) { const x = 30 + i * 140; R('#efe6d0', x - 6, 14, 36, 8); R('#d9cdb4', x, 22, 24, 196); R('#b8ab8f', x, 22, 6, 196); R('#efe6d0', x - 6, 214, 36, 8); }
  R('#5a3a24', 0, 222, 640, 138); R('#4a2e1c', 0, 222, 640, 6);
  // balança da justiça
  R('#e6b830', 318, 40, 4, 70); R('#e6b830', 270, 48, 100, 4); R('#e6b830', 296, 106, 48, 4);
  R('#e6b830', 272, 52, 2, 24); R('#e6b830', 366, 52, 2, 24); R('#e6b830', 262, 76, 22, 4); R('#e6b830', 356, 76, 22, 4);
  person(320, 138, MIN, 'MINISTRO');
  R('#2b1a10', 190, 172, 260, 62); R('#3d2616', 190, 172, 260, 8); R('#e6b830', 190, 180, 260, 2);
  [0, 1].forEach(i => {
    const x = i ? 500 : 140, tm = teams[i]; if (!tm) return;
    person(x, 236, tm.dep.look, tm.dep.tag);
    R('#3d2616', x - 70, 268, 140, 64); R('#e6b830', x - 70, 268, 140, 3);
    g.font = '8px "Press Start 2P",monospace'; g.fillStyle = '#fff'; const nm = tm.name.slice(0, 15); g.fillText(nm, x - g.measureText(nm).width / 2, 300);
    if (tb && tb.active === i) { const b = Math.round(Math.sin(t / 6) * 3); R('#f2b632', x - 6, 180 + b, 12, 4); R('#f2b632', x - 3, 184 + b, 6, 4); R('#f2b632', x - 1, 188 + b, 2, 3); }
  });
}
const BUILD = ['#d9c2a0', '#c98f7a', '#a9bfd6', '#e0d3a3', '#b6c9a0', '#cfa9c9'], AWN = ['#d8404a', '#2f6fd1', '#2fb37a', '#f2b632'];
/* faixa de pedestres */
const XW = { l: 240, r: 300 };
const safeX = x => x >= XW.l + 5 && x <= XW.r - 5;
function sign(x, y) { R('#1d4ed8', x, y, 14, 16); R('#fff', x + 2, y + 2, 10, 12); R('#1d4ed8', x + 6, y + 3, 3, 3); R('#1d4ed8', x + 5, y + 7, 5, 4); R('#1d4ed8', x + 4, y + 11, 2, 2); R('#1d4ed8', x + 9, y + 11, 2, 2); }
function drawStreet() {
  R('#9bb7d4', 0, 0, 640, 360);
  for (let i = 0; i < 8; i++) { const x = i * 80; R(BUILD[i % 6], x, 0, 80, 58); R('#9fd4f0', x + 10, 10, 18, 16); R('#9fd4f0', x + 52, 10, 18, 16); R(AWN[i % 4], x, 38, 80, 10); R('#6b4a30', x + 34, 28, 12, 10); }
  R('#0002', 0, 58, 640, 6); R('#b8bcc8', 0, 58, 640, 52); R('#8d93a3', 0, 106, 640, 4);
  for (let x = 0; x < 640; x += 40) R('#a3a8b7', x, 58, 2, 48);
  R('#4a4f5c', 0, 110, 640, 140); R('#fff', 0, 113, 640, 2); R('#fff', 0, 245, 640, 2);
  for (let x = 0; x < 640; x += 50) { R('#cfd3de', x, 143, 24, 2); R('#cfd3de', x, 217, 24, 2); }
  for (let x = 0; x < 640; x += 60) R('#e0b43a', x, 178, 34, 3);
  for (let y = 116; y < 246; y += 12) R('#eceef4', XW.l, y, XW.r - XW.l, 6); // faixa
  R('#8d93a3', 0, 250, 640, 4); R('#b8bcc8', 0, 254, 640, 56);
  for (let x = 0; x < 640; x += 40) R('#a3a8b7', x, 254, 2, 56);
  R('#5f9b52', 0, 310, 640, 50);
  for (let i = 0; i < 6; i++) { const x = 30 + i * 110; R('#5a3a24', x + 11, 332, 6, 20); R('#2f7a3c', x, 312, 28, 26); R('#3f9a4e', x + 4, 316, 12, 10); }
  for (let x = 70; x < 640; x += 170) { R('#555d70', x, 66, 3, 38); R('#555d70', x, 66, 10, 3); R('#ffe9a8', x + 8, 69, 4, 3); }
  sign(XW.r + 6, 74); sign(XW.l - 20, 262);
  const b = Math.round(Math.sin(t / 8) * 2); // setas piscando
  [[(XW.l + XW.r) / 2, 100 + b, 1], [(XW.l + XW.r) / 2, 270 - b, -1]].forEach(([x, y, d]) => { R('#f2b632', x - 8, y, 16, 3); R('#f2b632', x - 5, y + d * 3, 10, 3); R('#f2b632', x - 2, y + d * 6, 4, 3); });
}
const CC = ['#d8404a', '#2f6fd1', '#f2b632', '#eee', '#2fb37a', '#8b5fd0'], LANES = [[128, -1], [158, -1], [202, 1], [232, 1]], CARS = [];
function spawnCars() { CARS.length = 0; LANES.forEach(([y, d], i) => [0, 1].forEach(k => CARS.push({ x: k * 340 + i * 90, y, d, sp: 1.3 + Math.random() * 1.3, col: CC[(i * 2 + k) % 6] }))); }
function drawCar(c) {
  const x = Math.round(c.x), y = c.y, d = c.d;
  R('#0004', x - 23, y + 8, 46, 6);
  R(c.col, x - 23, y - 10, 46, 20); R('#0002', x - 23, y + 4, 46, 6); R('#9fd4f0', x + d * 10 - 3, y - 8, 7, 16); R('#9fd4f0', x - d * 16 - 2, y - 8, 5, 16); R('#0003', x - 8, y - 7, 14, 14);
  R('#111', x - 17, y - 12, 9, 3); R('#111', x + 8, y - 12, 9, 3); R('#111', x - 17, y + 9, 9, 3); R('#111', x + 8, y + 9, 9, 3);
  R('#ffe27a', x + d * 22, y - 8, 2, 4); R('#ffe27a', x + d * 22, y + 4, 2, 4);
}
/* colisão: caixa dos pés (pessoas) e retângulo dos carros */
const foot = (x, y) => ({ x1: x - 8, x2: x + 8, y1: y + 18, y2: y + 28 });
const carBox = c => ({ x1: c.x - 22, x2: c.x + 22, y1: c.y - 9, y2: c.y + 9 });
const overlap = (a, b) => a.x1 < b.x2 && a.x2 > b.x1 && a.y1 < b.y2 && a.y2 > b.y1;
function blockedAt(x, y) {
  const f = foot(x, y);
  if (citizens.some(c => overlap(f, foot(c.x, c.y)))) return true;
  return safeX(x) && CARS.some(c => overlap(f, carBox(c)));
}

/* ====== PERSONAGENS ====== */
const DEP_M = { shirt: '#1d3a8a', hair: '#14182a', tie: '#d8404a', skin: '#f0c9a0' };
const DEP_F = { shirt: '#0f6b73', hair: '#3a1c0e', long: 1, skin: '#f0c9a0' };
const ASS = { shirt: '#6b3fa0', hair: '#4a2a12', long: 1, skin: '#c68a5a' };
const PRES = { shirt: '#3b3b4a', hair: '#aaa', skin: '#c68a5a', tie: '#e0b43a' };
const MIN = { shirt: '#14141c', hair: '#9a9a9a', skin: '#c68a5a', tie: '#fff' };   // Ministro do STF (personagem original)
const NURSE = { shirt: '#eaf6f4', hair: '#3a2415', skin: '#f0c9a0', hat: '#fff', cross: 1 };
const COP = { shirt: '#1d2b4a', hair: '#14182a', skin: '#c68a5a', hat: '#12182a', tie: '#e0b43a' };
const DEF_NAMES = { m: 'Carlos', f: 'Ana' };
let dep = mkDep(false, DEF_NAMES.m);
function mkDep(fem, name) {
  name = (name || '').trim() || (fem ? DEF_NAMES.f : DEF_NAMES.m);
  return { fem, name, look: fem ? DEP_F : DEP_M, title: (fem ? 'DEPUTADA ' : 'DEPUTADO ') + name.toUpperCase(), tag: name.toUpperCase(), voc: fem ? 'deputada' : 'deputado', a: fem ? 'a' : 'o' };
}
const fmt = n => String(n).replace('.', ',');
const clock = s => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(Math.floor(s % 60)).padStart(2, '0');

/* ====== DIÁLOGO ====== */
let typer = null;
const LOOK = s => s === dep.title ? dep.look : s === 'ASSESSORA' ? ASS : s === 'PRESIDENTE DA CÂMARA' ? PRES : s === 'MINISTRO DO STF' ? MIN
  : s === 'ENFERMEIRO' ? NURSE : s === 'POLICIAL' ? COP : (teams.find(tm => tm.dep && tm.dep.title === s) || {}).dep ? teams.find(tm => tm.dep.title === s).dep.look : CITIZENS.find(c => c.name === s);
function show(speaker, text, done, lv) {
  $('dialog').hidden = false; $('speaker').textContent = speaker; face(LOOK(speaker));
  const lb = $('lvl'); lb.hidden = !lv; if (lv) { lb.textContent = 'NÍVEL ' + LEVELS[lv].label; lb.className = 'lvl ' + LEVELS[lv].cls; }
  $('options').innerHTML = ''; $('next').hidden = true; $('prompt').hidden = true;
  const p = 180 + (speaker.length % 5) * 45; let i = 0; const el = $('text'); el.textContent = ''; clearInterval(typer);
  const finish = () => { clearInterval(typer); el.textContent = text; done && done(); };
  typer = setInterval(() => { el.textContent = text.slice(0, ++i); if (i % 2 === 0) sfx('blip', p); if (i >= text.length) finish(); }, 16);
  el.onclick = () => { if (el.textContent !== text) finish(); };
}
function say(speaker, text, cb) {
  locked = true;
  show(speaker, text, () => { $('next').hidden = false; $('next').focus({ preventScroll: true }); $('next').onclick = () => { sfx('click'); $('dialog').hidden = true; locked = false; cb && cb(); }; });
}
/* opt.blind: não mostra se acertou (usado no desempate, para o outro grupo não ver) */
function ask(speaker, text, q, onResult, opt = {}) {
  locked = true;
  show(speaker, text, () => {
    shuffle(q.opts.map((o, i) => [o, i])).forEach(([o, i]) => {
      const b = document.createElement('button'); b.className = 'opt'; b.textContent = o;
      b.onclick = () => {
        const good = i === q.ok; sfx(opt.blind ? 'click' : good ? 'good' : 'bad');
        [...$('options').children].forEach(x => x.disabled = true);
        b.classList.add(opt.blind ? 'sel' : good ? 'ok' : 'no');
        setTimeout(() => { $('dialog').hidden = true; locked = false; onResult(good); }, 650);
      };
      $('options').appendChild(b);
    });
  }, q.lv);
}
function chain(steps, end) { // steps: [[quem, fala], ...]
  const n = i => i < steps.length ? say(steps[i][0], steps[i][1], () => n(i + 1)) : end && end();
  n(0);
}

/* ====== PARTIDA (2 grupos em revezamento) ====== */
const RKEY = 'legispixel_ranking_v4';
let teams = [], turn = 0, law = LAWS[0], run = null, tb = null, ar = null;
const FL = []; // textos flutuantes (+pts / -pts)
const cmp = (a, b) => b.pontos - a.pontos || b.acertos - a.acertos || a.time - b.time;
const newRun = () => ({ acertos: 0, pontos: 0, erros: 0, plenTries: 0, told: false, t0: 0, time: 0, hits: 0, prisoes: 0, pen: 0 });
const loadRank = () => { try { return JSON.parse(localStorage.getItem(RKEY)) || []; } catch (e) { return []; } };
const saveRank = list => { try { localStorage.setItem(RKEY, JSON.stringify(list)); } catch (e) { /* sem armazenamento: ignora */ } };
const showScreen = id => ['title', 'handoff', 'final', 'ranking'].forEach(k => $(k).hidden = k !== id);
const el = (tag, text, cls) => { const e = document.createElement(tag); if (text !== undefined) e.textContent = text; if (cls) e.className = cls; return e; };
function floater(txt, x, y, col) { FL.push({ txt, x, y, col, t: 0 }); }

/* zera tudo o que pode "travar" o boneco entre uma vez e outra */
function resetState() {
  locked = false; clearInterval(typer); me.tx = me.ty = null; me.vt = null; me.done = false; me.lv = -1; me.ap = false; me.down = 0; ar = null; FL.length = 0;
  Object.keys(keys).forEach(k => keys[k] = false);
  $('dialog').hidden = true; $('prompt').hidden = true; $('goplen').hidden = true; $('hud').hidden = true; banner();
}

function startMatch() {
  const n1 = $('t1').value.trim() || 'Grupo 1';
  let n2 = $('t2').value.trim() || 'Grupo 2'; if (n2.toLowerCase() === n1.toLowerCase()) n2 += ' (2)';
  teams = [{ name: n1 }, { name: n2 }]; turn = 0; tb = null; sfx('click'); showHandoff();
}
function showHandoff() {
  const t = teams[turn], prev = teams[0];
  $('ho-prev').textContent = turn === 1 && prev.res ? `${prev.name} terminou: ${prev.res.acertos} acertos e ${fmt(prev.res.pontos)} pontos. Passe o dispositivo para o próximo grupo.` : '';
  $('ho-title').textContent = 'Vez de: ' + t.name;
  $('ho-law').textContent = `Montem o personagem do grupo, escolham o projeto de lei e consigam pelo menos ${NEEDED} assinaturas!`;
  // personagem
  let fem = false; const nameIn = $('ho-name'); nameIn.value = DEF_NAMES.m;
  const preview = () => portrait($('ho-face'), fem ? DEP_F : DEP_M);
  const setG = f => {
    const old = fem ? DEF_NAMES.f : DEF_NAMES.m; fem = f;
    if (!nameIn.value.trim() || nameIn.value === old) nameIn.value = fem ? DEF_NAMES.f : DEF_NAMES.m;
    $('g-m').classList.toggle('sel', !fem); $('g-f').classList.toggle('sel', fem); preview();
  };
  $('g-m').onclick = () => { sfx('click'); setG(false); }; $('g-f').onclick = () => { sfx('click'); setG(true); };
  setG(false);
  // leis (a lei já usada por outro grupo fica bloqueada)
  const used = turn === 1 && prev.law ? prev.law : null;
  const box = $('ho-laws'); box.innerHTML = ''; $('ho-go').disabled = true; t.law = null;
  LAWS.forEach(l => {
    const taken = used && used.id === l.id;
    const b = el('button', undefined, 'law' + (taken ? ' used' : '')); b.type = 'button'; b.disabled = !!taken;
    b.append(el('i', l.icon), el('b', l.name), el('span', taken ? `Já escolhida por ${prev.name}` : l.desc));
    b.onclick = () => { t.law = l; [...box.children].forEach(x => x.classList.toggle('sel', x === b)); $('ho-go').disabled = false; sfx('click'); };
    box.appendChild(b);
  });
  showScreen('handoff');
  $('ho-go').onclick = () => {
    if (!t.law) return; sfx('click'); law = t.law; t.dep = mkDep(fem, nameIn.value); dep = t.dep;
    $('handoff').hidden = true; run = newRun(); startPlenary();
  };
}
function finishTurn(approved) {
  resetState();
  Object.assign(run, { approved });
  teams[turn].res = { acertos: run.acertos, pontos: run.pontos, erros: run.erros, approved, time: run.time, pen: run.pen, hits: run.hits, prisoes: run.prisoes, bonus: 0 };
  if (turn === 0) { turn = 1; showHandoff(); } else showFinal();
}

/* resultado: bônus de tempo -> vencedor -> (se empatar) desempate */
function showFinal() {
  const r = teams.map(t => t.res), ok = [0, 1].filter(i => r[i].approved);
  let b = -1;
  if (ok.length === 1) b = ok[0]; else if (ok.length === 2 && Math.abs(r[0].time - r[1].time) >= 1) b = r[0].time < r[1].time ? 0 : 1;
  if (b >= 0) { r[b].bonus = TIME_BONUS; r[b].pontos += TIME_BONUS; }
  const d = r[0].pontos - r[1].pontos;
  if (d) renderFinal(d > 0 ? 0 : 1, false); else startTiebreak();
}
function renderFinal(win, byTiebreak) {
  scene = 'title'; resetState();
  $('fin-title').textContent = win < 0 ? 'Empate! Nem o Ministro conseguiu separar os grupos!' : `Vencedor: ${teams[win].name}!`;
  const box = $('fin-table'); box.innerHTML = ''; const cards = el('div', undefined, 'cards');
  teams.forEach((t, i) => {
    const x = t.res, card = el('div', undefined, 'card' + (i === win ? ' win' : ''));
    card.append(el('h4', (i === win ? '🏆 ' : '') + t.name), el('div', x.approved ? 'Lei APROVADA' : 'Lei NÃO aprovada', 'st' + (x.approved ? '' : ' no')), el('div', t.law.icon + ' ' + t.law.name + ' · ' + t.dep.name));
    const dl = el('dl');
    const rows = [['Pontos', fmt(x.pontos)], ['Acertos', x.acertos], ['Erros', x.erros], ['Tempo', clock(x.time)]];
    if (x.bonus) rows.push(['Bônus de tempo', '+' + x.bonus]);
    if (x.pen) rows.push(['Penalidades', '-' + fmt(x.pen)]);
    rows.forEach(([k, v]) => dl.append(el('dt', k), el('dd', String(v))));
    card.append(dl); cards.append(card);
  });
  box.append(cards, el('p', byTiebreak ? (win < 0 ? 'Empate também no desempate.' : 'Decidido no desempate do Ministro do STF!') : 'Vence quem tem mais pontos. Empatou? O Ministro do STF desempata.', 'small'));
  const hist = loadRank(); teams.forEach(t => hist.push({ team: t.name, law: t.law.name, ...t.res, ts: Date.now() }));
  hist.sort(cmp); saveRank(hist.slice(0, 50));
  $('fin-hist').innerHTML = ''; $('fin-hist').append(el('h3', 'Melhores da turma (neste aparelho)'), rankTable(hist.slice(0, 5)));
  showScreen('final'); sfx('win');
}
function rankTable(list) {
  const tb2 = el('table', undefined, 'hist'), hd = el('tr'); ['#', 'Grupo', 'Pontos', 'Acertos', 'Tempo', 'Lei'].forEach(h => hd.append(el('th', h))); tb2.append(hd);
  if (!list.length) { const r = el('tr'); const d = el('td', 'Ainda não há partidas salvas.'); d.colSpan = 6; r.append(d); tb2.append(r); }
  list.forEach((x, i) => { const r = el('tr'); r.append(el('td', String(i + 1)), el('td', x.team, 't'), el('td', fmt(x.pontos)), el('td', String(x.acertos)), el('td', clock(x.time || 0)), el('td', x.law + (x.approved ? '' : ' (reprovada)'), 't')); tb2.append(r); });
  return tb2;
}
function showRanking() { $('rank-list').innerHTML = ''; $('rank-list').append(rankTable(loadRank().slice(0, 10))); showScreen('ranking'); }

/* ====== DESEMPATE (Ministro do STF) ====== */
function startTiebreak() {
  resetState(); setScene('court'); showScreen('none'); sfx('horn');
  tb = { round: 0, qs: shuffle(TIEBREAK), active: -1, ans: [null, null] };
  const M = 'MINISTRO DO STF';
  chain([
    [M, `Ordem no plenário! Os grupos ${teams[0].name} e ${teams[1].name} empataram com ${fmt(teams[0].res.pontos)} pontos.`],
    [M, 'Como guardião da Constituição, vou desempatar. Farei a MESMA pergunta aos dois grupos, um de cada vez. Quem acertar enquanto o outro errar, vence!'],
    [M, 'Enquanto um grupo responde, o outro deve virar de costas e não olhar a tela. Sem cola!']
  ], tbRound);
}
function tbRound() {
  const M = 'MINISTRO DO STF';
  if (tb.round >= tb.qs.length) { tb.active = -1; return say(M, `Incrível! Nem ${tb.qs.length} perguntas separaram os grupos. Declaro EMPATE!`, () => renderFinal(-1, true)); }
  const q = tb.qs[tb.round], order = tb.round % 2 ? [1, 0] : [0, 1]; tb.ans = [null, null];
  const turnOf = k => {
    const i = order[k]; tb.active = i;
    say(M, `Rodada ${tb.round + 1}. Vez do grupo ${teams[i].name}. ${teams[order[1 - k]].name}, não olhem a tela!`,
      () => ask(M, q.text, q, good => { tb.ans[i] = good; k === 0 ? turnOf(1) : tbResolve(q); }, { blind: true }));
  };
  turnOf(0);
}
function tbResolve(q) {
  const M = 'MINISTRO DO STF'; tb.active = -1;
  const [a, b] = tb.ans, rt = `A resposta certa era: ${q.opts[q.ok]}. ${q.why}`;
  if (a === b) return say(M, (a ? 'Os dois grupos acertaram! ' : 'Os dois grupos erraram! ') + rt + ' Vamos à próxima.', () => { tb.round++; tbRound(); });
  const w = a ? 0 : 1;
  say(M, `${teams[w].name} acertou e ${teams[1 - w].name} errou! ${rt}`, () => renderFinal(w, true));
}

/* ====== FLUXO DE UMA VEZ ====== */
function setScene(s) { scene = s; $('prompt').hidden = true; }
function banner(txt, bad) { $('banner').hidden = !txt; $('banner').textContent = txt || ''; $('banner').className = bad ? 'bad' : ''; }

function startPlenary() {
  resetState(); setScene('plenary'); $('hud').hidden = true;
  chain([
    [dep.title, 'Precisamos de mais leis! ' + law.problem.charAt(0).toUpperCase() + law.problem.slice(1)],
    ['ASSESSORA', `Concordo, ${dep.voc}. Vamos propor a "${law.name}". Mas antes, preciso conferir uma coisa.`]
  ], plenaryQuestion);
}
function plenaryQuestion() {
  ask('ASSESSORA', PLENARY_Q.text, PLENARY_Q, good => {
    if (good) { if (run.plenTries === 0) { run.acertos++; run.pontos += LEVELS.F.pts; } } else { run.erros++; run.plenTries++; }
    say('ASSESSORA', good ? PLENARY_Q.right : PLENARY_Q.wrong, () => good
      ? chain([[dep.title, 'Então vou às ruas colher assinaturas de apoio para o projeto de lei. Precisamos de ' + NEEDED + '.']], startStreet)
      : plenaryQuestion());
  });
}
function startStreet() {
  setScene('street'); me.x = 40; me.y = 282; me.tx = null; me.down = 0; spawnCars(); FL.length = 0;
  citizens = CITIZENS.map((c, i) => ({ ...c, q: law.qs[i], tries: 0, state: 'open', pester: 0 }));
  citizens.push({ ...NURSE, name: 'ENFERMEIRO', x: 206, y: 84, state: 'npc', npc: 1 });
  $('hud').hidden = false; updateHud();
  say('ENFERMEIRO', `Atenção, ${dep.voc}! Para atravessar a rua, use SEMPRE a faixa de pedestres. Fora dela você pode ser atropelad${dep.a}: -${fmt(HIT_PENALTY[0])} ponto na 1ª vez e -${fmt(HIT_PENALTY[1])} ponto nas seguintes. O tempo começa a contar agora!`, () => { run.t0 = Date.now(); });
}
const signed = () => citizens.filter(c => c.state === 'signed').length;
const openCount = () => citizens.filter(c => c.state === 'open').length;
function updateHud() {
  $('hud-team').textContent = teams[turn].name;
  $('hud-count').textContent = signed() + '/' + NEEDED;
  $('hud-score').textContent = run.acertos + ' acertos · ' + fmt(run.pontos) + ' pts';
  $('meter-fill').style.width = Math.min(100, signed() / NEEDED * 75) + '%';
  $('goplen').hidden = !(scene === 'street' && signed() >= NEEDED);
}
function applyPen(p, x, y) {
  const real = Math.min(run.pontos, p); run.pontos -= real; run.pen += real;
  floater('-' + fmt(p), x, y, '#ff6b74'); updateHud();
}
function near() { return citizens.find(c => Math.hypot(c.x - me.x, c.y - me.y) < 38); }

function talk(c) {
  if (locked || ar || me.down) return;
  if (c.npc) return say(c.name, 'Lembre-se: atravesse SEMPRE pela faixa de pedestres. Ela está bem ali, com as setas amarelas!');
  if (c.state === 'signed') return say(c.name, `Já assinei, ${dep.voc}. Boa sorte no plenário!`);
  if (c.state === 'refused') {
    c.pester++;
    if (c.pester === 1) return say(c.name, 'Já conversamos e minha resposta foi NÃO. Pare de insistir, ou vou chamar a polícia!');
    return say(c.name, 'Chega! Isso é perturbação. Vou chamar a polícia!', () => startArrest(c));
  }
  const first = c.tries === 0, q = c.q, lv = LEVELS[q.lv];
  const intro = first ? q.ask : 'Você voltou? Tá, vou ouvir de novo. ' + q.ask;
  ask(c.name, intro, q, good => {
    if (good) {
      const pts = first ? lv.pts : Math.max(1, lv.pts - 1);
      run.acertos++; run.pontos += pts; c.state = 'signed'; updateHud(); floater('+' + pts, c.x, c.y - 70, '#7dffb3'); setTimeout(() => sfx('sign'), 200);
      return say(c.name, (first ? 'Faz sentido! Pode contar com a minha assinatura.' : 'Agora você me convenceu. Mudei de ideia, assino sim!') + ' (+' + pts + ' pt' + (pts > 1 ? 's' : '') + ') ' + q.why, checkEnd);
    }
    run.erros++; c.tries++; updateHud();
    if (c.tries >= 2) { c.state = 'refused'; return say(c.name, 'Não me convenceu de novo. Não vou assinar. ' + q.why + ' (Não insista comigo!)', checkEnd); }
    say(c.name, 'Hum, não me convenceu. Dica da sua assessora no rádio: ' + q.hint + ' Volte a falar comigo!', checkEnd);
  });
}
function checkEnd() {
  const s = signed(), open = openCount();
  if (s >= NEEDED && open === 0) return startVote(true);
  if (s + open < NEEDED) return startVote(false);
  if (s >= NEEDED && !run.told) { run.told = true; say('ASSESSORA', 'Já temos ' + NEEDED + ' assinaturas! Você pode levar o projeto ao plenário agora (o tempo conta!) ou falar com os outros eleitores para somar mais pontos.'); }
}

/* ====== ATROPELAMENTO ====== */
function gotHit() {
  run.hits++; const pen = HIT_PENALTY[Math.min(run.hits, HIT_PENALTY.length) - 1], top = me.y < 180;
  me.down = t; applyPen(pen, me.x, me.y - 20); sfx('bad'); sfx('horn');
  say('ENFERMEIRO', run.hits === 1
    ? `Eu vi tudo! Você foi atropelad${dep.a}! Para atravessar a rua, use a faixa de pedestres. Dessa vez custou ${fmt(pen)} ponto.`
    : `De novo?! Atravessar fora da faixa é perigoso. Agora a pena é maior: -${fmt(pen)} ponto. Use a faixa de pedestres!`,
    () => { me.down = 0; me.x = (XW.l + XW.r) / 2; me.y = top ? 76 : 274; me.tx = null; });
}

/* ====== PRISÃO (insistir com quem recusou) ====== */
function startArrest() {
  run.prisoes++; locked = true; sfx('horn');
  const fromR = me.x < 320, side = fromR ? 1 : -1;
  ar = { ph: 'in', t: 0, side, y: me.y, cops: [{ x: fromR ? 690 : -50, tx: me.x + side * 30 }, { x: fromR ? 740 : -100, tx: me.x + side * 58 }] };
  locked = false; // o cenário anda sozinho; o diálogo trava de novo quando chegar
}
function tickArrest() {
  ar.t++;
  if (ar.ph === 'in') {
    let done = true;
    ar.cops.forEach(c => { const d = c.tx - c.x; if (Math.abs(d) > 3) { c.x += Math.sign(d) * 3.2; done = false; } });
    if (done) { ar.ph = 'talk'; say('POLICIAL', `Parad${dep.a}, ${dep.voc}! O cidadão já disse NÃO e insistir é perturbar a tranquilidade dele. Assinatura se conquista com argumento, não com pressão. Venha conosco!`, () => { ar.ph = 'haul'; ar.t = 0; }); }
  } else if (ar.ph === 'haul') {
    me.x += ar.side * 2.2; ar.cops.forEach(c => c.x += ar.side * 2.2);
    if (me.x < -30 || me.x > 670) { ar.ph = 'black'; ar.t = 0; applyPen(ARREST_PENALTY, 320, 200); banner(`PRESO${dep.fem ? 'A' : ''}! -${ARREST_PENALTY} PONTOS`, true); sfx('bad'); }
  } else if (ar.ph === 'black') {
    if (ar.t === 70) banner();
    if (ar.t === 100) { const top = ar.y < 180; me.x = (XW.l + XW.r) / 2; me.y = top ? 76 : 274; ar.cops[0].x = me.x + 34; ar.cops[1].x = me.x + 62; ar.cops.forEach(c => c.tx = c.x); }
    if (ar.t > 170) { ar.ph = 'back'; say('POLICIAL', `Algum tempo depois, na delegacia... Você está liberad${dep.a}, mas lembre-se: o cidadão tem direito de recusar. Volte às ruas e consiga as assinaturas que faltam.`, () => { ar.ph = 'leave'; ar.t = 0; }); }
  } else if (ar.ph === 'leave') {
    ar.cops.forEach(c => c.x += 2.4);
    if (ar.t > 140) ar = null;
  }
}

/* ====== VOTAÇÃO ====== */
function startVote(ok) {
  run.time = run.t0 ? (Date.now() - run.t0) / 1000 : 0; ar = null;
  setScene('vote'); $('hud').hidden = true; $('goplen').hidden = true; me.votes = 0; me.ap = ok; $('dialog').hidden = true;
  chain([['NARRADOR', ok ? 'Com as assinaturas, o projeto chega ao plenário da Câmara dos Deputados. Hora da votação.'
    : 'Sem as ' + NEEDED + ' assinaturas mínimas, o projeto chega ao plenário sem apoio popular. Hora da votação.']], () => { locked = true; me.vt = t; });
}
function endVote() {
  const ok = me.ap;
  banner(ok ? 'LEI APROVADA!' : 'LEI REJEITADA!', !ok); sfx(ok ? 'win' : 'bad');
  setTimeout(() => {
    banner();
    if (ok) return say('NARRADOR', 'Você conseguiu a aprovação da lei! O Legislativo transformou a vontade do povo em norma.', () => finishTurn(true));
    say('PRESIDENTE DA CÂMARA', 'O plenário não aprova a lei: faltaram assinaturas de apoio popular (mínimo ' + NEEDED + '). Sem ouvir o povo, o projeto não passa. Fim da vez do grupo ' + teams[turn].name + '.', () => finishTurn(false));
  }, 2200);
}

/* ====== LOOP ====== */
function loop() {
  t++;
  const frozen = scene === 'street' && ar && ar.ph !== 'leave';
  $('touch').hidden = !(scene === 'street' && !locked && !frozen && !me.down);
  if (scene === 'plenary') {
    drawPlenary(); person(190, 215, { ...dep.look }, dep.tag); person(450, 215, ASS, 'ASSESSORA');
  } else if (scene === 'court') {
    drawCourt();
  } else if (scene === 'street') {
    if (ar) tickArrest();
    let dx = 0, dy = 0, moved = false;
    if (!locked && !frozen && !me.down) {
      if (keys.arrowleft || keys.a) dx--; if (keys.arrowright || keys.d) dx++;
      if (keys.arrowup || keys.w) dy--; if (keys.arrowdown || keys.s) dy++;
      const byKey = dx || dy;
      if (me.tx !== null && !byKey) { const l = Math.hypot(me.tx - me.x, me.ty - me.y); if (l > 4) { dx = (me.tx - me.x) / l; dy = (me.ty - me.y) / l; } else me.tx = null; }
      const l = Math.hypot(dx, dy);
      if (l) {
        const nx = Math.max(14, Math.min(626, me.x + dx / l * 2.2)), ny = Math.max(70, Math.min(304, me.y + dy / l * 2.2)), stuck = blockedAt(me.x, me.y);
        if (stuck || !blockedAt(nx, me.y)) { if (nx !== me.x) moved = true; me.x = nx; }
        if (stuck || !blockedAt(me.x, ny)) { if (ny !== me.y) moved = true; me.y = ny; }
        if (!moved && !byKey) me.tx = null; // encostou em alguém: cancela o toque
      }
    }
    drawStreet();
    // carros: param para quem está na faixa; fora dela, atropelam
    const corr = safeX(me.x) && me.y + 22 > 96 && me.y + 22 < 262 && !me.down;
    CARS.forEach(c => {
      let v = c.sp, gap = Infinity;
      if (corr) {
        const front = c.x + c.d * 22, line = c.d > 0 ? XW.l - 4 : XW.r + 4;
        gap = c.d > 0 ? line - front : front - line;
        if (gap < 0) { const pf = c.d > 0 ? me.x - 9 : me.x + 9, g2 = c.d > 0 ? pf - front : front - pf; gap = g2 < -2 ? Infinity : g2; }
        if (gap < 70) v = Math.min(v, Math.max(0, (gap - 4) * .07));
      }
      const bl = v < c.sp * .3 && gap < 40; if (bl && !c.hn) sfx('horn'); c.hn = bl;
      c.x += c.d * v;
      if (c.d > 0 && c.x > 700) { c.x = -60; c.col = CC[Math.random() * 6 | 0]; } if (c.d < 0 && c.x < -60) { c.x = 700; c.col = CC[Math.random() * 6 | 0]; }
      drawCar(c);
    });
    if (!locked && !ar && !me.down && !safeX(me.x)) { const f = foot(me.x, me.y); if (CARS.some(c => overlap(f, carBox(c)))) gotHit(); }
    const n = !locked && !ar && !me.down ? near() : null;
    $('prompt').hidden = !n; if (n) $('prompt').textContent = '[E] falar com ' + n.name;
    const list = citizens.map(c => ({ y: c.y, f: () => person(c.x, c.y, c, c.name, c.state === 'signed') }));
    list.push({ y: me.y, f: () => { if (me.down && (t >> 2) % 2) return; person(me.x, me.y, { ...dep.look, walk: moved }, dep.tag); } });
    if (ar) ar.cops.forEach(c => list.push({ y: ar.y, f: () => person(c.x, ar.y, { ...COP, walk: Math.abs(c.tx - c.x) > 3 || ar.ph === 'haul' || ar.ph === 'leave' }, 'POLICIAL') }));
    list.sort((a, b) => a.y - b.y).forEach(o => o.f());
    citizens.forEach(c => { if (c.state === 'open') {
      const lv = LEVELS[c.q.lv]; g.font = '6px "Press Start 2P"';
      const w = Math.round(g.measureText(lv.label).width) + 8, bx = Math.round(c.x - w / 2 + 1), by = Math.round(c.y - 62 + Math.sin(t / 6) * 2);
      R('#000', bx - 1, by - 1, w + 2, 12); R(lv.color, bx, by, w, 10); g.fillStyle = c.q.lv === 'F' || c.q.lv === 'M' ? '#101010' : '#fff'; g.fillText(lv.label, bx + 4, by + 8);
      g.font = '8px "Press Start 2P",monospace'; g.fillStyle = '#f2b632'; g.fillText(c.tries ? '?' : '!', c.x + 2, c.y - 40 + Math.sin(t / 6) * 2);
    } });
    for (let i = FL.length - 1; i >= 0; i--) {
      const f = FL[i]; f.t++; if (f.t > 70) { FL.splice(i, 1); continue; }
      g.globalAlpha = Math.min(1, (70 - f.t) / 20); g.font = '10px "Press Start 2P",monospace'; const w = g.measureText(f.txt).width;
      R('#000a', f.x - w / 2 - 3, f.y - f.t * .6 - 10, w + 6, 14); g.fillStyle = f.col; g.fillText(f.txt, f.x - w / 2, f.y - f.t * .6); g.globalAlpha = 1;
    }
    if (ar && ar.ph === 'black') {
      const a = ar.t < 30 ? ar.t / 30 : ar.t > 140 ? Math.max(0, 1 - (ar.t - 140) / 30) : 1;
      g.globalAlpha = a; R('#000', 0, 0, 640, 360);
      if (ar.t > 70 && ar.t < 140) { g.fillStyle = '#fff'; g.font = '10px "Press Start 2P",monospace'; const s = 'Na delegacia, algum tempo depois...', w = g.measureText(s).width; g.fillText(s, 320 - w / 2, 190); }
      g.globalAlpha = 1;
    }
    if (t % 15 === 0 && run && run.t0) $('hud-time').textContent = '⏱ ' + clock((Date.now() - run.t0) / 1000);
  } else if (scene === 'vote') {
    const p = me.vt ? Math.min(48, Math.floor((t - me.vt) / 3)) : 0, yes = me.ap ? p : Math.floor(p * .3), no = p - yes;
    drawPlenary(yes); if (p !== me.lv) { me.lv = p; if (p % 2 === 0 && p > 0 && p < 48) sfx('vote'); }
    person(290, 296, { ...dep.look, up: me.ap && p >= 48 }, dep.tag); person(350, 296, { ...ASS, up: me.ap && p >= 48 }, 'ASSESSORA');
    g.font = '12px "Press Start 2P"'; g.fillStyle = '#fff'; g.fillText('SIM: ' + yes * 8, 150, 262); g.fillStyle = '#d8404a'; g.fillText('NÃO: ' + no * 8, 380, 262);
    if (p >= 48 && !me.done) { me.done = true; endVote(); }
  }
  requestAnimationFrame(loop);
}

/* ====== ENTRADAS ====== */
addEventListener('keydown', e => {
  if (e.target && e.target.tagName === 'INPUT') return;
  const k = e.key.toLowerCase(); keys[k] = true;
  if (scene === 'street' && (k === 'e' || k === ' ') && !locked && !ar && !me.down) { const n = near(); if (n) { e.preventDefault(); talk(n); } }
  if (k.startsWith('arrow')) e.preventDefault();
});
addEventListener('keyup', e => keys[e.key.toLowerCase()] = false);
cv.addEventListener('pointerdown', e => {
  if (scene !== 'street' || locked || ar || me.down) return;
  const r = cv.getBoundingClientRect(); me.tx = (e.clientX - r.left) * 640 / r.width; me.ty = (e.clientY - r.top) * 360 / r.height;
  const n = citizens.find(c => Math.hypot(c.x - me.tx, c.y - me.ty) < 28);
  if (n && Math.hypot(n.x - me.x, n.y - me.y) < 60) talk(n);
});
/* controles de toque (celular/tablet) */
document.querySelectorAll('#touch [data-k]').forEach(b => {
  const k = b.dataset.k, on = e => { e.preventDefault(); keys[k] = true; me.tx = null; b.classList.add('on'); }, off = () => { keys[k] = false; b.classList.remove('on'); };
  b.addEventListener('pointerdown', on); ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => b.addEventListener(ev, off));
});
$('act').addEventListener('pointerdown', e => { e.preventDefault(); if (scene === 'street' && !locked && !ar && !me.down) { const n = near(); if (n) talk(n); } });
document.addEventListener('contextmenu', e => { if (e.target.closest && e.target.closest('#touch, #stage')) e.preventDefault(); });

$('start').onclick = () => { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); startMatch(); };
$('goplen').onclick = () => { if (!locked && !ar && scene === 'street') { sfx('click'); startVote(true); } };
$('rank-btn').onclick = () => { sfx('click'); showRanking(); };
$('rank-close').onclick = () => { sfx('click'); showScreen('title'); };
$('rank-clear').onclick = () => { if (confirm('Apagar o ranking salvo neste aparelho?')) { saveRank([]); showRanking(); } };
$('fin-again').onclick = () => { sfx('click'); resetState(); scene = 'title'; showScreen('title'); };

$('mute').onclick = e => { muted = !muted; e.target.textContent = muted ? '🔇' : '🔊'; };
loop();
