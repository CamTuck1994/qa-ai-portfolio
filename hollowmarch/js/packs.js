// Packs and upgrades: what is inside each kind of pack, what a win earns, and how spare copies make a card stronger. No screens here, only the rules.
// A player's "book" is { found: copies of cards that packs hold, spare: copies beyond what a deck can use, level: upgrades made }, each by card id.
(function (root) {
const { CARDS } = typeof module !== 'undefined' ? require('./cards.js') : root;
const SIZE = 5, ALL = Object.values(CARDS).filter(c => !c.token), cap = id => CARDS[id].rarity === 4 ? 1 : 3;
// chances in a hundred for common, rare, epic, legendary. The last card is always rare or better; in a Premium pack it is always epic or better
const ODDS = [[64, 26, 8, 2], [0, 76, 18, 6]], RICH = [[0, 70, 24, 6], [0, 0, 75, 25]];
const of = (...sets) => ALL.filter(c => sets.includes(c.set));
const KINDS = {
  monster: { name: 'Monsters', odds: ODDS, pool: of(6), about: 'Wild creatures of fire, frost, storm and shadow. You only find them in here.' },
  wild: { name: 'The Wild March', odds: ODDS, pool: of(3), about: 'Raiders, riders, spells and beasts from beyond the valley.' },
  samurai: { name: 'Crimson Samurai', odds: ODDS, pool: of(2, 7), about: 'Six spirit samurai you can only find here, and spare copies of the whole samurai set.' },
  weapon: { name: 'The Armoury', odds: ODDS, pool: ALL.filter(c => c.type === 'item' && c.set !== 5 && c.set !== 9), about: 'Nothing but weapons and armour, with six elemental ones you can only find here.' },
  premium: { name: 'Premium', odds: RICH, pool: ALL.filter(c => [2, 3, 4, 6, 7, 8].includes(c.set) && c.rarity > 1), about: 'Every card is rare or better, and the last is always epic or legendary.' },
};
const book = (b = {}) => ({ found: {}, spare: {}, level: {}, ...b });
// 3, 6, 7 and 8 are found in packs and 5 in the story. Everything else is yours from the start
const inPacks = id => [3, 6, 7, 8].includes(CARDS[id].set), canUse = (own, id) => inPacks(id) || CARDS[id].set === 5 || CARDS[id].set === 9 ? own[id] || 0 : Infinity;

// ---------- upgrades. Creatures and weapons have three, each +1 attack and +1 health. Spells and supports have one: they cost 1 less
const top = id => ['creature', 'item'].includes(CARDS[id].type) ? 3 : 1, PRICE = { 4: [1, 2, 2] }, price = (id, l) => (PRICE[CARDS[id].rarity] || [2, 3, 4])[l];
const gain = (id, l = 0) => top(id) === 3 ? { a: l, h: l, off: 0 } : { a: 0, h: 0, off: l > 0 && CARDS[id].cost > 1 ? 1 : 0 };
const canGrow = id => top(id) === 3 || CARDS[id].cost > 1, owns = (b, id) => canUse(b.found, id) > 0;
const left = (b, id) => { let n = 0; if (canGrow(id)) for (let l = b.level[id] || 0; l < top(id); l++) n += price(id, l); return Math.max(0, n - (b.spare[id] || 0)); }; // spare copies it could still use
const ready = (b, id) => owns(b, id) && canGrow(id) && (b.level[id] || 0) < top(id) && (b.spare[id] || 0) >= price(id, b.level[id] || 0);
function upgrade(b, id) { if (!ready(b, id)) return false; b.spare[id] -= price(id, b.level[id] || 0); b.level[id] = (b.level[id] || 0) + 1; return true; }

const need = (b, id) => (inPacks(id) ? Math.max(0, cap(id) - (b.found[id] || 0)) : 0) + left(b, id);
const full = (b, k) => k ? KINDS[k].pool.every(c => !need(b, c.id)) : Object.keys(KINDS).every(q => full(b, q));
// Opens a pack. You never get a copy you could not use, in a deck or for an upgrade, so nothing in a pack is wasted.
function open(b, kind = 'wild', rnd = Math.random) {
  const got = [], K = KINDS[kind], wants = id => need(b, id) > got.filter(x => x === id).length;
  for (let i = 0; i < SIZE; i++) {
    let n = rnd() * 100, r = 1; for (const o of K.odds[i === SIZE - 1 ? 1 : 0]) { if (n < o) break; n -= o; r++; } r = Math.min(r, 4);
    // if you need nothing more of that rarity, take the nearest rarity that still has something for you
    const from = [r, r + 1, r - 1, r + 2, r - 2, r + 3, r - 3].map(k => { const a = K.pool.filter(c => c.rarity === k && wants(c.id)), z = a.filter(c => !got.includes(c.id)); return z.length ? z : a; }).find(a => a.length);
    if (from) got.push(from[Math.floor(rnd() * from.length)].id);
  }
  return got;
}
function keep(b, ids) { for (const i of ids) { if (inPacks(i) && (b.found[i] || 0) < cap(i)) b.found[i] = (b.found[i] || 0) + 1; else if (left(b, i)) b.spare[i] = (b.spare[i] || 0) + 1; } return b; }
// a win also earns spare copies of two cards from the deck you won with
function spoils(b, deck, n = 2, rnd = Math.random) { const got = []; for (let i = 0; i < n; i++) { const a = [...new Set(deck)].filter(id => CARDS[id] && !got.includes(id) && left(b, id)); if (a.length) got.push(a[Math.floor(rnd() * a.length)]); } got.forEach(i => { b.spare[i] = (b.spare[i] || 0) + 1; }); return got; }
// what a win is worth. story: the chapter was beaten for the first time
const prize = ({ won, level = 1, story = null, last = false }) => !won ? 0 : story === 'first' ? (last ? 3 : 2) : story ? 1 : level === 2 ? 2 : 1;
// how many more packs of a kind would hold something for you, and the chance that one has a legendary
const toFinish = (b, k = 'wild') => Math.ceil(KINDS[k].pool.reduce((n, c) => n + need(b, c.id), 0) / SIZE);
const legendChance = (k = 'wild') => { const o = KINDS[k].odds; return 1 - (1 - o[0][3] / 100) ** (SIZE - 1) * (1 - o[1][3] / 100); };
const api = { KINDS, book, need, left, owns, top, price, gain, canGrow, ready, upgrade, spoils, inPacks, toFinish, legendChance, SIZE, ODDS, RICH, cap, full, open, keep, prize, canUse };
if (typeof module !== 'undefined') module.exports = api; else root.Packs = api;
})(typeof window !== 'undefined' ? window : globalThis);
