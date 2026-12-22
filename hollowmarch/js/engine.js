// The rules of Hollowmarch. No drawing here: act(state, action) changes the state and records events for the screen to play.
(function (root) {
const { CARDS, RELICS } = typeof require !== 'undefined' && typeof module !== 'undefined' ? require('./cards.js') : root;
const LANE = 4, HAND = 10, HP = 30, MAX = 12, SHADOW = 1;

const rand = s => { s.seed = (s.seed + 0x6D2B79F5) | 0; let t = Math.imul(s.seed ^ s.seed >>> 15, 1 | s.seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const rnd = (s, a) => a[Math.floor(rand(s) * a.length)];
const ev = (s, e) => { if (!s.quiet) s.ev.push(e); };
const def = c => CARDS[c.id];
// lv: the upgrades a player has made, by card id. Each is +1 attack and +1 health, up to three; spells and supports cost 1 less instead
const inst = (s, id, p) => { const c = { u: ++s.uid, id, a: 0, h: 0 }, l = p != null && s.p[p].lv ? s.p[p].lv[id] : 0; if (l) { c.l = l; if (['creature', 'item'].includes(CARDS[id].type)) { c.h = l; c.a = l; } else c.off = 1; } return c; };

const all = s => [0, 1].flatMap(p => s.p[p].lanes.flat());
const unit = (s, u) => all(s).find(x => x.u === u);
const mine = (s, p, lane) => lane == null ? s.p[p].lanes.flat() : s.p[p].lanes[lane].slice();
const foes = (s, p, lane) => mine(s, 1 - p, lane);

// ----- things cards can do
function by(s, u, f) { const was = s.by; s.by = u; try { f(); } finally { s.by = was; } } // damage dealt inside f is dealt by creature u
function dmg(s, ref, n, src) {
  if (n <= 0) return 0;
  if (ref.f != null) {
    const p = s.p[ref.f]; p.hp -= n; ev(s, { t: 'dmg', f: ref.f, n });
    while (p.runes > 0 && p.hp <= p.runes * 5) { p.runes--; s.queue.push(ref.f); ev(s, { t: 'rune', f: ref.f }); }
    if (p.hp <= 0 && s.over == null) s.over = 1 - ref.f;
    return n;
  }
  const u = unit(s, ref.u); if (!u) return 0;
  if (u.kw.ward) { delete u.kw.ward; ev(s, { t: 'ward', u: u.u }); return 0; }
  u.hp -= n; ev(s, { t: 'dmg', u: u.u, n });
  if (src && src.kw.lethal) u.hp = Math.min(u.hp, 0);
  return n;
}
function heal(s, p, n) { const h = s.p[p]; h.hp += n; ev(s, { t: 'heal', f: p, n }); fire(s, p, 'onHeal'); }
function draw(s, p, n = 1) {
  let c;
  for (let i = 0; i < n; i++) {
    const h = s.p[p];
    if (!h.deck.length && h.loop) h.deck = shuffle(s, h.loop.slice()); // a drafted deck is shuffled again when it runs out
    if (!h.deck.length) { // an empty deck costs you your next rune, then the match
      if (h.runes > 0) { const hit = h.hp - h.runes * 5; h.runes--; h.hp -= Math.max(hit, 0); ev(s, { t: 'rune', f: p, empty: 1 }); } else { h.hp = 0; if (s.over == null) s.over = 1 - p; }
      c = null; continue;
    }
    c = inst(s, h.deck.pop(), p);
    if (h.hand.length >= HAND) { h.disc.push(c.id); ev(s, { t: 'burn', f: p, id: c.id }); c = null; continue; }
    h.hand.push(c); ev(s, { t: 'draw', f: p, u: c.u });
  }
  return c;
}
function buff(s, u, a, h) { if (!u) return; u.atk = Math.max(0, u.atk + a); u.mhp += h; u.hp += h; ev(s, { t: 'buff', u: u.u, a, h }); }
function give(s, u, k) { if (!u) return; u.kw[k] = 1; if (k === 'charge' && !u.acted && !u.frozen) u.ready = true; if (k === 'guard') u.cover = false; ev(s, { t: 'kw', u: u.u, k }); }
function freeze(s, u) { if (!u) return; u.frozen = 2; u.ready = false; ev(s, { t: 'freeze', u: u.u }); }
function hush(s, u) { if (!u) return; const d = def(u); u.kw = {}; u.hush = 1; u.cover = false; u.frozen = 0; u.atk = d.atk; u.mhp = d.hp; u.hp = Math.min(u.hp, d.hp); ev(s, { t: 'hush', u: u.u }); }
function kill(s, u) { if (u) { u.hp = 0; u.doomed = 1; } }
function ember(s, p, n) { const h = s.p[p]; h.max = Math.min(MAX, h.max + n); ev(s, { t: 'ember', f: p }); }
function place(s, p, lane, c) {
  const d = def(c), row = s.p[p].lanes[lane]; if (row.length >= LANE) return null;
  const u = { u: c.u, id: c.id, p, lane, atk: d.atk + c.a, hp: d.hp + c.h, mhp: d.hp + c.h, kw: {}, items: [], ready: false, cover: false, frozen: 0, l: c.l };
  d.kw.forEach(k => { u.kw[k] = 1; });
  u.ready = !!u.kw.charge; u.cover = lane === SHADOW && !u.kw.guard;
  row.push(u); ev(s, { t: 'in', u: u.u });
  return u;
}
function sum(s, p, lane, id) { const u = place(s, p, lane, inst(s, id, p)); if (u) fire(s, p, 'onAlly', { unit: u }); return u; }
function raise(s, p, lane) { const h = s.p[p], ids = h.disc.filter(id => CARDS[id].type === 'creature' && !CARDS[id].token); if (!ids.length) return; const id = rnd(s, ids); if (sum(s, p, lane, id)) h.disc.splice(h.disc.indexOf(id), 1); }
function lift(s, u) { const row = s.p[u.p].lanes[u.lane]; row.splice(row.indexOf(u), 1); }
function bounce(s, u) { if (!u) return; lift(s, u); ev(s, { t: 'bounce', u: u.u }); const h = s.p[u.p]; u.items.forEach(i => h.disc.push(i)); if (!def(u).token) { if (h.hand.length < HAND) h.hand.push(inst(s, u.id, u.p)); else h.disc.push(u.id); } }
function move(s, u) { if (!u) return; const to = 1 - u.lane, row = s.p[u.p].lanes[to]; if (row.length >= LANE) return; lift(s, u); u.lane = to; row.push(u); if (to === SHADOW && !u.kw.guard) u.cover = true; ev(s, { t: 'move', u: u.u }); }

function fetch(s, p, id) { const h = s.p[p]; if (h.hand.length < HAND) { const c = inst(s, id, p); h.hand.push(c); ev(s, { t: 'draw', f: p, u: c.u }); } }
const hurt = (s, ref, n, src) => { src = src || s.by; const done = dmg(s, ref, n, src); if (src && done && src.hp > 0 && !src.hush) { if (src.kw.drain || src.kw.feast) heal(s, src.p, done); if (src.kw.feast) buff(s, src, 1, 1); } return done; };
const E = { fetch, dmg: hurt, heal, draw, buff, give, freeze, hush, kill, ember, sum, raise, bounce, move, unit, mine, foes, rnd };

// ----- triggers
function fire(s, p, name, x = {}) {
  if ((s.depth = (s.depth || 0) + 1) < 12) {
    for (const u of mine(s, p)) { const f = def(u)[name]; if (f && !u.hush && u.hp > 0 && u !== x.unit) by(s, u, () => f(E, s, { p, me: u, lane: u.lane, ...x })); }
    for (const c of s.p[p].supp.slice()) { const f = def(c)[name]; if (f) { ev(s, { t: 'supp', u: c.u }); f(E, s, { p, me: c, ...x }); } }
    for (const r of s.p[p].relics || []) { const f = RELICS[r] && RELICS[r][name]; if (f) { ev(s, { t: 'relic', r, f: p }); f(E, s, { p, ...x }); } } // draft relics
  }
  s.depth--;
}
// a creature's own rule, then the rules of whatever it carries
const own = (s, u, name, x = {}) => { if (u.hush) return; for (const d of [def(u), ...u.items.map(i => CARDS[i])]) if (d[name]) by(s, u, () => d[name](E, s, { p: u.p, me: u, lane: u.lane, ...x })); };
function sweep(s) {
  for (let i = 0; i < 40; i++) {
    const dead = all(s).filter(u => u.hp <= 0); if (!dead.length) return;
    for (const u of dead) { lift(s, u); ev(s, { t: 'die', u: u.u }); const h = s.p[u.p]; if (!def(u).token) h.disc.push(u.id); u.items.forEach(id => h.disc.push(id)); }
    for (const u of dead) { own(s, u, 'last'); fire(s, u.p, 'onDeath'); }
  }
}
// Broken runes hand over their cards one at a time; an Omen pauses the match until its owner chooses.
function settle(s) {
  sweep(s);
  while (s.queue.length && !s.pend && s.over == null) { const p = s.queue.shift(), c = draw(s, p); if (c && def(c).omen) { s.pend = { p, u: c.u }; ev(s, { t: 'omen', f: p, u: c.u }); } }
}

// ----- what is allowed
function targets(s, p, kind, ok) {
  const vis = u => u.p === p || !u.cover, good = u => !ok || ok(u);
  const un = k => (k === 'ally' ? mine(s, p) : k === 'foe' ? foes(s, p) : all(s)).filter(u => vis(u) && good(u)).map(u => ({ u: u.u }));
  if (kind === 'any') return [...un('unit'), { f: 1 - p }, { f: p }];
  if (kind === 'lane') return [{ l: 0 }, { l: 1 }];
  return un(kind);
}
const cost = (s, p, c) => Math.max(1, def(c).cost - (c.off || 0));
function playable(s, p, c, free) {
  const d = def(c); if (!free && cost(s, p, c) > s.p[p].mana) return false;
  if (d.type === 'creature') return s.p[p].lanes.some(l => l.length < LANE);
  if (d.tgt) return targets(s, p, d.tgt, d.ok).length > 0;
  return d.type !== 'support' || s.p[p].supp.length < 4;
}
function attackTargets(s, a) {
  if (!a || !a.ready || a.atk <= 0) return [];
  const row = foes(s, a.p, a.lane), g = row.filter(u => u.kw.guard && !u.cover);
  return g.length ? g.map(u => ({ u: u.u })) : [...row.filter(u => !u.cover).map(u => ({ u: u.u })), { f: 1 - a.p }];
}
const same = (a, b) => a && b && a.u === b.u && a.f === b.f && a.l === b.l;
function plays(s, p, c, free) {
  const d = def(c), out = []; if (!playable(s, p, c, free)) return out;
  const base = free ? { t: 'omen', play: 1 } : { t: 'play', c: c.u };
  if (d.type === 'creature') { for (const lane of [0, 1]) if (s.p[p].lanes[lane].length < LANE) { const T = d.tgt ? targets(s, p, d.tgt, d.ok) : []; if (T.length) T.forEach(tg => out.push({ ...base, lane, tg })); else out.push({ ...base, lane }); } } else if (d.tgt) targets(s, p, d.tgt, d.ok).forEach(tg => out.push({ ...base, tg }));
  else out.push(base);
  return out;
}
function legal(s) {
  if (s.over != null) return [];
  if (s.pend) { const c = s.p[s.pend.p].hand.find(x => x.u === s.pend.u); return [{ t: 'omen', play: 0 }, ...plays(s, s.pend.p, c, true)]; }
  const p = s.turn, h = s.p[p], out = [{ t: 'end' }];
  for (const c of h.hand) out.push(...plays(s, p, c));
  for (const u of mine(s, p)) attackTargets(s, u).forEach(tg => out.push({ t: 'atk', a: u.u, tg }));
  for (const c of h.supp) { const d = def(c); if (d.use && !c.used && c.n > 0) { if (d.useTgt) targets(s, p, d.useTgt).forEach(tg => out.push({ t: 'use', c: c.u, tg })); else out.push({ t: 'use', c: c.u }); } }
  if (h.ring > 0 && !h.ringUsed) out.push({ t: 'ring' });
  return out;
}
const key = a => JSON.stringify([a.t, a.c, a.a, a.lane, a.tg, a.play]);

// ----- turns
function startTurn(s, p) {
  s.turn = p; s.n++; const h = s.p[p]; h.max = Math.min(MAX, h.max + 1); h.mana = h.max; h.ringUsed = false; h.supp.forEach(c => { c.used = false; });
  ev(s, { t: 'turn', f: p });
  for (const u of mine(s, p)) { u.acted = false; u.twice = false; u.ready = !u.frozen; if (!def(u).keepCover || u.hush) u.cover = false; if (u.kw.regen && u.hp < u.mhp) { u.hp = u.mhp; ev(s, { t: 'buff', u: u.u, a: 0, h: 0 }); } }
  fire(s, p, 'turn'); draw(s, p, 1);
}
function runCard(s, p, c, a) {
  const d = def(c), h = s.p[p];
  h.hand.splice(h.hand.indexOf(c), 1); ev(s, { t: 'play', f: p, id: c.id, u: c.u, tg: a.tg, lane: a.lane });
  if (d.type === 'creature') { const u = place(s, p, a.lane, c); if (d.arrive) by(s, u, () => d.arrive(E, s, { p, me: u, lane: a.lane, t: a.tg })); fire(s, p, 'onAlly', { unit: u }); } else if (d.type === 'item') {
    const u = unit(s, a.tg.u); u.items.push(c.id); buff(s, u, d.atk + c.a, d.hp + c.h); d.kw.forEach(k => give(s, u, k)); if (d.attach) d.attach(E, s, { p, me: u, lane: u.lane }); fire(s, p, 'onItem');
  } else if (d.type === 'support') { h.supp.push({ u: c.u, id: c.id, n: d.uses || 0, used: false }); if (d.onPlay) d.onPlay(E, s, { p }); } else {
    d.play(E, s, { p, t: a.tg, lane: a.tg && a.tg.l }); h.disc.push(c.id); sweep(s); fire(s, p, 'onAction');
  }
}
function attack(s, a, tg) {
  ev(s, { t: 'atk', u: a.u, tg }); a.ready = false; a.acted = true; a.cover = false; const p = a.p;
  if (a.kw.rally) { const cs = s.p[p].hand.filter(c => def(c).type === 'creature'); if (cs.length) { const c = rnd(s, cs); c.a++; c.h++; ev(s, { t: 'rally', u: c.u }); } }
  let dealt = 0, face = 0;
  if (tg.f != null) { dealt = face = dmg(s, tg, a.atk, a); } else {
    const d = unit(s, tg.u), hp = d.hp, back = d.atk;
    dealt = dmg(s, tg, a.atk, a); dmg(s, { u: a.u }, back, d);
    if (dealt && a.kw.break && a.atk > hp) face = dmg(s, { f: 1 - p }, a.atk - hp, a);
    if (d.kw.thorns && a.hp > 0) dmg(s, { u: a.u }, 2, d); // Thorns hurts whatever attacks it
    if (d.hp <= 0 && a.hp > 0) own(s, a, 'slay');
  }
  if ((a.kw.drain || a.kw.feast) && dealt) { heal(s, p, dealt); if (a.kw.feast && a.hp > 0) buff(s, a, 1, 1); } // Drain +1/+1 also grows
  if (face && a.hp > 0) own(s, a, 'plunder');
  if (a.kw.swift && !a.twice && a.hp > 0 && !a.frozen) { a.twice = true; a.ready = true; } // Swift: a second attack
}
function act(s, a) {
  if (!legal(s).some(x => key(x) === key(a))) throw Error('Not allowed: ' + key(a));
  const p = s.pend ? s.pend.p : s.turn, h = s.p[p];
  if (a.t === 'omen') { const c = h.hand.find(x => x.u === s.pend.u); s.pend = null; if (a.play) runCard(s, p, c, a); } else if (a.t === 'play') { const c = h.hand.find(x => x.u === a.c); h.mana -= cost(s, p, c); runCard(s, p, c, a); } else if (a.t === 'atk') attack(s, unit(s, a.a), a.tg);
  else if (a.t === 'ring') { h.ring--; h.ringUsed = true; h.mana++; ev(s, { t: 'ember', f: p }); } else if (a.t === 'use') { const c = h.supp.find(x => x.u === a.c); c.used = true; c.n--; ev(s, { t: 'supp', u: c.u }); def(c).use(E, s, { p, t: a.tg }); if (c.n <= 0) { h.supp.splice(h.supp.indexOf(c), 1); h.disc.push(c.id); } } else if (a.t === 'end') {
    for (const u of mine(s, p)) { if (u.kw.vigil && u.hp > 0 && u.hp < u.mhp) { u.hp = u.mhp; ev(s, { t: 'buff', u: u.u, a: 0, h: 0 }); } u.ready = false; if (u.frozen) u.frozen--; if (u.frozen === 1) u.frozen = 0; }
    h.mana = 0; startTurn(s, 1 - p);
  }
  settle(s);
  return s;
}
function shuffle(s, a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand(s) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
// decks: two lists of 50 card ids. first: who starts (0 or 1). The other player gets the ember ring.
function create(decks, seed, first = 0, lv = []) {
  const s = { v: 1, seed: seed | 0, uid: 0, n: 0, turn: first, over: null, pend: null, queue: [], ev: [], p: [] };
  s.p = decks.map((d, i) => ({ hp: HP, runes: 5, mana: 0, max: 0, deck: shuffle(s, d.slice()), hand: [], disc: [], lanes: [[], []], supp: [], ring: i === first ? 0 : 3, ringUsed: false, lv: lv[i] || null }));
  [0, 1].forEach(p => draw(s, p, p === first ? 3 : 4)); s.ev = [];
  return s;
}
function mulligan(s, p, uids) { const h = s.p[p], back = h.hand.filter(c => uids.includes(c.u)); h.hand = h.hand.filter(c => !uids.includes(c.u)); draw(s, p, back.length); back.forEach(c => h.deck.push(c.id)); shuffle(s, h.deck); }
const begin = s => { [0, 1].forEach(p => fire(s, p, 'battle')); startTurn(s, s.turn); settle(s); }; // relics that act as a battle starts go first
function clone(s) {
  const U = u => ({ ...u, kw: { ...u.kw }, items: u.items.slice() });
  return { ...s, by: null, quiet: 1, ev: [], queue: s.queue.slice(), pend: s.pend && { ...s.pend }, p: s.p.map(h => ({ ...h, deck: h.deck.slice(), hand: h.hand.map(c => ({ ...c })), disc: h.disc.slice(), lanes: h.lanes.map(l => l.map(U)), supp: h.supp.map(c => ({ ...c })) })) };
}
// deck building rules
const limit = id => CARDS[id].rarity === 4 ? 1 : 3;
function deckHouses(ids) { return [...new Set(ids.flatMap(i => [CARDS[i].house, CARDS[i].house2]).filter(h => h && h !== 'N'))]; }
function deckProblem(ids) {
  if (deckHouses(ids).length > 2) return 'A deck can use two houses.';
  for (const i of new Set(ids)) if (ids.filter(x => x === i).length > limit(i)) return 'Too many copies of ' + CARDS[i].name + '.';
  if (ids.length !== 50) return ids.length < 50 ? `Add ${50 - ids.length} more cards.` : `Remove ${ids.length - 50} cards.`;
  return '';
}

// ----- the computer player
const KV = { guard: 1.2, ward: 1.6, drain: 1.3, feast: 2.2, swift: 2, thorns: 1, vigil: 1, lethal: 2, break: .8, regen: 1.2, rally: .8, charge: 0 };
const worth = u => { let v = 1 + u.atk * 1.05 + u.hp * .95; for (const k in u.kw) v += KV[k] || 0; if (u.frozen) v *= .8; const d = def(u); if (!u.hush) for (const i of u.items) { const w = CARDS[i]; if (w.plunder || w.slay || w.last) v += 1; } if (!u.hush && (d.turn || d.onAction || d.onAlly || d.plunder || d.slay || d.onHeal)) v += 1.2; return v; };
function score(s, p) {
  if (s.over != null) return s.over === p ? 1e5 : -1e5;
  const me = s.p[p], op = s.p[1 - p]; let v = 0;
  const hv = h => h <= 0 ? 0 : h < 12 ? h * 1.1 : 13.2 + (h - 12) * .5;
  v += hv(me.hp) * 1 - hv(op.hp) * 1.8;
  v += Math.min(me.hand.length, 8) * 1.7 - Math.min(op.hand.length, 8) * 1.2 + me.max * 1.6 + me.ring * .6;
  for (const l of [0, 1]) { const a = me.lanes[l], b = op.lanes[l]; a.forEach(u => { v += worth(u); }); b.forEach(u => { v -= worth(u) * 1.08; });
    const g = a.some(u => u.kw.guard), threat = b.reduce((n, u) => n + u.atk, 0); if (!g && threat) v -= threat * (me.hp < 15 ? .5 : .15); }
  if (!me.lanes.flat().some(u => u.kw.guard)) { const t = op.lanes.flat().reduce((n, u) => n + u.atk, 0); if (t >= me.hp) v -= 25; }
  v += me.supp.length * 2.5 - op.supp.length * 2.5;
  return v;
}
function tryIt(s, a) { const c = clone(s); act(c, a); for (let i = 0; i < 6 && c.pend; i++) act(c, { t: 'omen', play: 0 }); return c; }
// level 0 learner, 1 fighter, 2 warlord
function think(s, level = 1) {
  const p = s.pend ? s.pend.p : s.turn, c0 = { ...s, quiet: 1 }, acts = legal(c0);
  const base = score(s, p) + (s.pend ? 0 : .05);
  const R = acts.filter(a => a.t !== 'end').map(a => { const c = tryIt(s, a); let v = score(c, p); if (a.t === 'ring') v -= .1; if (level === 0) v += (Math.random() - .5) * 9; return { a, c, v }; }).sort((x, y) => y.v - x.v);
  if (level === 2) {
    for (const r of R.slice(0, 7)) { let c = r.c; for (let d = 0; d < 2 && c.over == null && c.turn === p; d++) { let best = null; for (const a of legal(c)) { if (a.t === 'end') continue; const k = tryIt(c, a), v = score(k, p); if (v > r.v && (!best || v > best.v)) best = { v, k }; } if (!best) break; r.v = best.v; c = best.k; } }
    R.sort((x, y) => y.v - x.v);
  }
  // spend the ring only when it makes a card playable
  const best = R.find(r => r.a.t !== 'ring' || s.p[p].hand.some(c => def(c).cost === s.p[p].mana + 1));
  const stop = s.pend ? { t: 'omen', play: 0 } : { t: 'end' };
  if (!best) return stop;
  if (best.a.t === 'ring') return s.p[p].mana + 1 >= 2 ? best.a : stop;
  return best.v > base || (s.pend && best.v > base - 1) ? best.a : (R.some(r => r.a.t === 'ring') && s.p[p].hand.some(c => def(c).cost === s.p[p].mana + 1 && def(c).type === 'creature') ? { t: 'ring' } : stop);
}
const aiMulligan = (s, p) => mulligan(s, p, s.p[p].hand.filter(c => def(c).cost > 4).map(c => c.u));

const api = { create, mulligan, aiMulligan, begin, act, legal, plays, playable, attackTargets, targets, unit, mine, foes, clone, think, score, same, def, deckProblem, deckHouses, limit, inst, cost, place, E, LANE, HP, MAX, SHADOW, rand };
if (typeof module !== 'undefined') module.exports = api; else root.Rules = api;
})(typeof window !== 'undefined' ? window : globalThis);
