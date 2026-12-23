// Draft runs: a map of battles, a deck you draft from the cards you own, and packs for how far you get. No screens here, only the rules.
// A run is { seed, hp, deck, start, map, at, done, wins, elites, boss, over, offer, step }, kept between visits so a run can be finished later.
(function (root) {
const C = typeof module !== 'undefined' ? require('./cards.js') : root, P = typeof module !== 'undefined' ? require('./packs.js') : root.Packs, S = typeof module !== 'undefined' ? require('./story.js') : root.Story;
const { CARDS, DECKS, RELICS } = C;
const ROWS = 8, COLS = 3, MAXHP = 30, START = 12, HEAL = 10, REST = 14, SMALLEST = 8;
// a small seeded random, so the same run always has the same map and the same offers
const rng = n => { let t = (n >>> 0) || 1; return () => { t += 0x6D2B79F5; let r = Math.imul(t ^ (t >>> 15), 1 | t); r ^= r + Math.imul(r ^ (r >>> 7), 61 | r); return ((r ^ (r >>> 14)) >>> 0) / 4294967296; }; };
const pick = (r, a) => a[Math.floor(r() * a.length)];
const weighted = (r, w) => { const sum = Object.values(w).reduce((a, b) => a + b, 0); let x = r() * sum; for (const [k, v] of Object.entries(w)) if ((x -= v) < 0) return k; return Object.keys(w)[0]; };

// ---------- the map: eight rows of three, climbing to the boss. From a place you can go straight on or one step to either side
const BOSS = S.CHAPTERS[S.CHAPTERS.length - 1].foe;
function makeMap(seed, asc = 0) {
  const r = rng(seed * 7 + 1), decks = Object.keys(DECKS), rows = [];
  for (let y = 0; y < ROWS - 1; y++) {
    const row = [];
    for (let x = 0; x < COLS; x++) {
      const kind = y === 0 ? 'fight' : y === 3 && x === 1 ? 'treasure' : y === ROWS - 2 ? (x === 1 ? 'camp' : weighted(r, { fight: 2, elite: 1 })) : weighted(r, y < 2 ? { fight: 8, treasure: 1 } : { fight: 6, elite: asc >= 3 ? 3 : 2, camp: 1, treasure: 1 });
      const deck = pick(r, decks), elite = kind === 'elite';
      row.push({ x, y, kind, ...(kind === 'fight' || elite ? { foe: deck, hero: DECKS[deck].hero, level: elite ? 2 : Math.min(2, (y < 4 ? 0 : 1) + (asc >= 6 ? 1 : 0)), hp: elite ? 20 + y + (asc >= 1 ? 2 : 0) + (asc >= 3 ? 4 : 0) + (asc >= 9 ? 4 : 0) : 12 + 2 * y + (asc >= 1 ? 2 : 0) } : {}) });
    }
    rows.push(row);
  }
  rows.push([{ x: 1, y: ROWS - 1, kind: 'boss', hero: BOSS.hero, level: 2, hp: 30 + (asc >= 4 ? 8 : 0) + (asc >= 10 ? 10 : 0) }]);
  return rows;
}
const next = (run) => run.at == null ? run.map[0] : run.at.y >= ROWS - 2 ? run.map[ROWS - 1] : run.map[run.at.y + 1].filter(n => Math.abs(n.x - run.at.x) <= 1);
const node = (run, y, x) => run.map[y] && run.map[y].find(n => n.x === x);
const foeDeck = n => n.kind === 'boss' ? BOSS.deck : DECKS[n.foe].cards;

// ---------- offers: three different cards you own, and could still add another copy of
const ODDS = { start: { 1: 62, 2: 28, 3: 8, 4: 2 }, fight: { 1: 55, 2: 32, 3: 10, 4: 3 }, elite: { 2: 60, 3: 30, 4: 10 }, treasure: { 3: 70, 4: 30 } };
const copies = (run, id) => run.deck.filter(i => i === id).length;
const room = (run, found, id) => copies(run, id) < Math.min(P.canUse(found, id), CARDS[id].rarity === 4 ? 1 : 3);
const pool = (run, found) => Object.values(CARDS).filter(c => !c.token && room(run, found, c.id));
function offer(run, found, how) {
  const r = rng(run.seed * 31 + run.step * 977 + 5), all = pool(run, found), out = [];
  const want3 = has(run, 'scholars-lens') ? 4 : 3;
  for (let tries = 0; out.length < want3 && tries < 60; tries++) {
    const want = +weighted(r, ODDS[how]), some = all.filter(c => c.rarity >= want && !out.includes(c.id)), same = some.filter(c => c.rarity === want), from = same.length ? same : some.length ? some : all.filter(c => !out.includes(c.id));
    if (!from.length) break; out.push(pick(r, from).id);
  }
  return out;
}

// ---------- ascension: beat the boss to unlock the next level. Each level keeps the ones below it
const ASC = ['', 'Every enemy has 2 more health.', 'You heal 5 after a win, not 10.', 'More elite battles, and elites have 4 more health.', 'The boss has 8 more health.', 'You start the run with 25 health.', 'Ordinary battles are one level harder.', 'Resting at a camp heals 10, not 14.', 'Every enemy draws an extra card when the battle starts.', 'Elites have 4 more health and start with an extra ember.', 'The boss has 10 more health and starts with two extra ember.'];
const TOP = 10;
const has = (run, r) => (run.relics || []).includes(r);
const heal = run => ((run.asc || 0) >= 2 ? 5 : HEAL) + (has(run, 'healers-kit') ? 6 : 0);
const restFor = run => (run.asc || 0) >= 7 ? 10 : REST;
// what the enemy gets on top of their hero's health, for this place on the map
const edge = (run, n) => ({ draw: (run.asc || 0) >= 8 ? 1 : 0, ember: n.kind === 'boss' && run.asc >= 10 ? 2 : n.kind === 'elite' && run.asc >= 9 ? 1 : 0 });

// ---------- relics
const relicIds = Object.keys(RELICS);
function relicOffer(run) { const r = rng(run.seed * 13 + run.step * 389 + 77), left = relicIds.filter(id => !has(run, id)), out = []; while (out.length < 3 && left.length) out.push(left.splice(Math.floor(r() * left.length), 1)[0]); return out; }
function takeRelic(run, found, id) {
  if (!run.relicOffer) return false; if (id != null) { if (!run.relicOffer.includes(id)) return false; run.relics.push(id); if (id === 'giants-heart') { run.max += 10; run.hp += 10; } run.most = Math.max(run.most || 0, run.relics.length); }
  run.relicOffer = null; run.step++; if (!run.deck.length && run.how === 'start') run.offer = offer(run, found, 'start'); return true;
}

// ---------- a run, start to finish
function begin(seed, asc = 0) { const max = asc >= 5 ? 25 : MAXHP; const run = { seed: seed >>> 0, asc, hp: max, max: MAXHP, deck: [], start: START, map: makeMap(seed >>> 0, asc), at: null, done: [], wins: 0, elites: 0, boss: false, over: false, offer: null, how: 'start', more: 0, step: 0, relics: [], relicOffer: null, relicNext: false, rested: false, most: 0 }; run.relicOffer = relicOffer(run); return run; }
// choose a card from the offer, or pass on it. Starting picks carry on until the deck has twelve cards; an elite's picks end with a relic
function choose(run, found, id) {
  if (!run.offer) return false; if (id != null) { if (!run.offer.includes(id) || !room(run, found, id)) return false; run.deck.push(id); }
  run.step++; run.offer = null;
  if (run.how === 'start' && run.deck.length < START) run.offer = offer(run, found, 'start');
  else if (run.more > 0) { run.more--; run.offer = offer(run, found, run.how); }
  if (!run.offer && run.relicNext) { run.relicNext = false; run.relicOffer = relicOffer(run); }
  return true;
}
const canGo = (run, n) => !run.over && !run.offer && !run.relicOffer && next(run).includes(n);
function go(run, found, n) { // step onto a place on the map. A battle waits for its result; a treasure gives a pick at once
  if (!canGo(run, n)) return false; run.at = { y: n.y, x: n.x }; run.done.push([n.y, n.x]); run.deep = Math.max(run.deep || 0, n.y + 1);
  if (n.kind === 'treasure') { run.how = 'treasure'; run.more = has(run, 'merchants-ledger') ? 1 : 0; run.offer = offer(run, found, 'treasure'); }
  return true;
}
function won(run, found, hpLeft) {
  const n = node(run, run.at.y, run.at.x); run.wins++; if (n.kind === 'elite') run.elites++;
  if (n.kind === 'boss') { run.boss = true; run.over = true; return; }
  run.hp = Math.min(run.max, Math.max(1, hpLeft) + heal(run)); run.how = n.kind === 'elite' ? 'elite' : 'fight'; run.more = n.kind === 'elite' ? 1 + (has(run, 'merchants-ledger') ? 1 : 0) : 0; run.relicNext = n.kind === 'elite'; run.offer = offer(run, found, run.how);
}
// a loss ends the run, unless a Phoenix Feather burns in its place
function lost(run) { if (has(run, 'phoenix-feather')) { run.relics = run.relics.filter(r => r !== 'phoenix-feather'); run.hp = 10; run.saved = (run.saved || 0) + 1; return false; } run.hp = 0; run.over = true; return true; }
function rest(run) { run.hp = Math.min(run.max, run.hp + restFor(run)); run.rested = true; run.step++; }
function cut(run, id) { const i = run.deck.indexOf(id); if (i < 0 || run.deck.length <= SMALLEST) return false; run.deck.splice(i, 1); run.step++; return true; }
const base = run => Math.floor(run.wins / 2) + run.elites + (run.boss ? 2 : 0) + (has(run, 'gilded-purse') && run.wins >= 3 ? 2 : 0);
const packs = run => { const b = base(run); return b + Math.floor(b * (run.asc || 0) / 4); }; // ordinary packs the run has earned; higher ascensions pay more
const premium = run => run.boss ? 1 + Math.floor((run.asc || 0) / 3) : 0; // beating the boss also earns Premium packs
const runes = hp => Math.max(0, Math.min(5, Math.ceil(hp / 5) - 1)); // a hero below full health has already lost the runes above it
const LEGENDS9 = Object.values(CARDS).filter(c => c.set === 9).map(c => c.id);
const nextLegend = (found, seed) => { const left = LEGENDS9.filter(id => !found[id]); return left.length ? left[seed % left.length] : null; }; // the draft-only legendary a boss win gives

// ---------- milestones: one-off goals across all your runs, each paying out packs once
// stats: { wins, elites, bosses, deep, most, best (highest ascension beaten, or -1), legends }
const FEATS = [
  { id: 'first-win', name: 'First blood', goal: 'Win a draft battle.', n: 1, done: t => t.wins >= 1, of: t => [t.wins, 1] },
  { id: 'first-elite', name: 'Giant-killer', goal: 'Beat an elite battle.', n: 1, done: t => t.elites >= 1, of: t => [t.elites, 1] },
  { id: 'last-camp', name: 'Within sight', goal: 'Reach the last row before the boss.', n: 2, done: t => t.deep >= 7, of: t => [t.deep, 7] },
  { id: 'hoard', name: 'Magpie', goal: 'Hold four relics in one run.', n: 2, done: t => t.most >= 4, of: t => [t.most, 4] },
  { id: 'wins-10', name: 'Seasoned', goal: 'Win 10 draft battles.', n: 2, done: t => t.wins >= 10, of: t => [t.wins, 10] },
  { id: 'boss', name: 'Wyrmslayer', goal: 'Beat Vhar, the boss of Draft Mode.', n: 3, prem: 1, done: t => t.bosses >= 1, of: t => [t.bosses, 1] },
  { id: 'lean', name: 'Travelling light', goal: 'Beat the boss with 12 cards or fewer.', prem: 2, done: (t, run) => t.lean >= 1, of: t => [t.lean || 0, 1] },
  { id: 'no-rest', name: 'No rest for the brave', goal: 'Beat the boss without resting at a camp.', prem: 2, done: t => t.norest >= 1, of: t => [t.norest || 0, 1] },
  { id: 'wins-25', name: 'Veteran', goal: 'Win 25 draft battles.', n: 3, prem: 1, done: t => t.wins >= 25, of: t => [t.wins, 25] },
  { id: 'asc-3', name: 'Climber', goal: 'Beat the boss on Ascension 3.', prem: 3, done: t => t.best >= 3, of: t => [Math.max(0, t.best + 1), 4] },
  { id: 'asc-5', name: 'Mountaineer', goal: 'Beat the boss on Ascension 5.', prem: 4, done: t => t.best >= 5, of: t => [Math.max(0, t.best + 1), 6] },
  { id: 'wins-50', name: 'Warlord of the March', goal: 'Win 50 draft battles.', prem: 5, done: t => t.wins >= 50, of: t => [t.wins, 50] },
  { id: 'collector', name: 'The six', goal: 'Win all six draft-only legendaries.', prem: 5, done: t => t.legends >= 6, of: t => [t.legends, 6] },
  { id: 'asc-10', name: 'Champion of the March', goal: 'Beat the boss on Ascension 10.', prem: 10, done: t => t.best >= 10, of: t => [Math.max(0, t.best + 1), 11] },
];
const newFeats = (stats, claimed) => FEATS.filter(f => !claimed[f.id] && f.done(stats));
// titles for the start screen, earned by the highest ascension beaten
const TITLES = [[10, 'Champion of the March'], [6, 'Warden of the Valley'], [3, 'Hollow Knight'], [0, 'Wyrmslayer']];
const title = best => { const t = TITLES.find(([n]) => best >= n); return t ? t[1] : null; };

const api = { ROWS, COLS, MAXHP, START, HEAL, REST, SMALLEST, ODDS, ASC, TOP, FEATS, TITLES, LEGENDS9, makeMap, next, node, foeDeck, offer, pool, room, begin, choose, canGo, go, won, lost, rest, cut, packs, premium, runes, heal, restFor, edge, has, relicOffer, takeRelic, nextLegend, newFeats, title, BOSS };
if (typeof module !== 'undefined') module.exports = api; else root.Draft = api;
})(typeof window !== 'undefined' ? window : globalThis);
