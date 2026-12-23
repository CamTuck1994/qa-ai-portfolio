// The screens: home, the table, the deck builder. The rules live in engine.js and the pictures in art/.
{
const $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)], R = Rules;
const app = $('#app'), over = $('#over'), fxl = $('#fx'), pv = $('#preview'), aim = $('#aim');
const kept = {}; // pictures stay loaded here, so that redrawing the table never makes them blink
const ahead = ids => Promise.all([...new Set(ids)].map(i => { if (!kept[i]) { kept[i] = new Image(); kept[i].src = `art/${i}.webp`; if (CARDS[i] && CARDS[i].type === 'creature') { kept['cut-' + i] = new Image(); kept['cut-' + i].src = `art/cut-${i}.webp`; } } return kept[i].decode().catch(() => {}); }));
const pic = (d, alt = '', y = 22) => (ahead([d.id]), `<img src="art/${d.id}.webp" alt="${esc(alt)}" decoding="sync" style="object-position:50% ${d.type === 'creature' ? y : 50}%">`);
const esc = t => String(t).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const store = { get(k, d) { try { const v = JSON.parse(localStorage.getItem('hollowmarch.' + k)); return v == null ? d : v; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('hollowmarch.' + k, JSON.stringify(v)); return true; } catch (e) { return false; } } };
const opt = Object.assign({ deck: 'redroad', foe: 'random', level: 1, sound: true, speed: 1 }, store.get('options', {}));
const saveOpt = () => store.set('options', opt);
const own = store.get('decks', {}); // the player's own decks: id -> {name, cards}
// cards that have been renamed since a deck was saved
const RENAMED = { 'silverpaw-fox-of-fortune': 'silverpaw-cat-of-fortune', 'white-stag': 'white-mare', 'bog-hydra': 'bog-kraken' };
Object.values(own).forEach(d => { d.cards = d.cards.map(c => RENAMED[c] || c); });
// ---------- cards won in packs
const found = store.get('found', {}), bag = store.get('packs', { n: 1, won: 0 }); // a new player starts with one pack to use as they like
const book = Packs.book({ found, spare: store.get('spare', {}), level: store.get('level', {}) }); bag.k = bag.k || {}; if (!bag.gift) { bag.gift = 1; bag.k.monster = (bag.k.monster || 0) + 1; } // and everyone gets a first Monster pack
const saveBag = () => store.set('packs', bag) && store.set('found', found) && store.set('spare', book.spare) && store.set('level', book.level);
const packsOf = k => (bag.k[k] || 0) + (k === 'premium' ? 0 : bag.n), packsAll = () => bag.n + Object.values(bag.k).reduce((a, b) => a + b, 0); // packs you won open as any kind but Premium
const mineCard = id => { const l = book.level[id] || 0, g = Packs.gain(id, l); return l ? { a: g.a, h: g.h, off: g.off, l } : null; }; // a card as its owner has upgraded it
const has = id => Packs.canUse(found, id), usable = ids => !ids.some(i => ids.filter(x => x === i).length > has(i));
const calm = matchMedia('(prefers-reduced-motion:reduce)');
const wait = ms => new Promise(r => setTimeout(r, ms * opt.speed));
let G = null, M = null, sel = null, busy = false, run = 0, hist = [], screen = 'home';

const ICON = {
  guard: 'M8 1l6 2v5c0 4-3 6-6 7-3-1-6-3-6-7V3z', charge: 'M9 1L3 9h4l-1 6 7-9H8z', ward: 'M8 1a7 7 0 1 0 .01 0zM8 4a4 4 0 1 1-.01 0z', drain: 'M8 1c3 4 5 6 5 9a5 5 0 0 1-10 0c0-3 2-5 5-9z', feast: 'M8 1c3 4 5 6 5 9a5 5 0 0 1-10 0c0-3 2-5 5-9zM7.2 7.2h1.6v1.9h1.9v1.6H8.8v1.9H7.2v-1.9H5.3V9.1h1.9z', swift: 'M2 3l5 5-5 5h3l5-5-5-5zM7 3l5 5-5 5h3l5-5-5-5z', thorns: 'M8 0l1.5 4.5L14 3l-2.5 4L16 8l-4.5 1L14 13l-4.5-1.5L8 16l-1.5-4.5L2 13l2.5-4L0 8l4.5-1L2 3l4.5 1.5z', vigil: 'M8 3C4 3 1.5 6 1 8c.5 2 3 5 7 5s6.5-3 7-5c-.5-2-3-5-7-5zm0 2.2a2.8 2.8 0 1 1 0 5.6 2.8 2.8 0 0 1 0-5.6z', lethal: 'M8 1a6 6 0 0 0-3.500 10.900V15h7v-3.100A6 6 0 0 0 8 1zM5.600 6a1.500 1.500 0 1 1-.01 0zM10.400 6a1.500 1.500 0 1 1-.01 0z', break: 'M1 6h7V2l7 6-7 6v-4H1z', regen: 'M6 1h4v5h5v4h-5v5H6v-5H1V6h5z', rally: 'M3 1h2v1h9l-3 3.500L14 9H5v6H3z',
};
const svg = k => `<svg viewBox="0 0 16 16"><path fill="currentColor" fill-rule="evenodd" d="${ICON[k]}"/></svg>`;
const hs = d => `--c:${HOUSES[d.house].c};--d:${d.house2 ? HOUSES[d.house2].c : HOUSES[d.house].d}`;
const rich = t => esc(t).replace(/(Arrive|Last breath|Plunder|Slay|Omen|Guard|Charge|Ward|Drain|Lethal|Breakthrough|Regenerate|Rally|Swift|Thorns|Vigil|Cover|Shackle|Silence)(?=[ .:,]|$)/g, '<b>$1</b>');
const text = d => [d.type === 'item' ? '' : d.kw.map(k => KEYWORDS[k][0]).join(', '), d.text].filter(Boolean).map(rich).join('<br>');
const typ = d => d.token ? 'Token' : d.rarity > 1 ? `<span class="rw">${['', '', 'Rare', 'Epic', 'Legendary'][d.rarity]} </span>${d.type}` : d.type[0].toUpperCase() + d.type.slice(1); // on small cards the rarity word hides and the colour says it
const NAME = { 'lich-of-saltmere': 'Master Orrin', 'the-merciful-widow': 'Elin', 'seraph-of-the-last-light': 'Ilse', 'high-marshal-aldric': 'Aldric', 'ruska-two-knives': 'Ruska', 'kaelin-stormbrand': 'Kaelin', 'morrow-the-plague-crow': 'Morrow' }, nameOf = id => NAME[id] || CARDS[id].name.split(/,| of /)[0];
const rar = d => Math.max(1, d.rarity), frameOf = (d, kind) => `<img class="fr" src="art/frame-${kind}-${rar(d)}.webp" alt="" decoding="sync">`;
// upgraded twice or more, a creature steps out of its frame, Marvel Snap style
const popOf = (d, l) => l >= 2 && d.type === 'creature' && POP[d.id] ? `<span class="popbox" aria-hidden="true"><img src="art/cut-${d.id}.webp" alt="" style="left:${POP[d.id][0] * 100}%;top:${POP[d.id][1] * 100}%;width:${POP[d.id][2] * 100}%"></span>` : '';
const pips = (id, l) => l ? `<span class="pips" aria-hidden="true">${'<i></i>'.repeat(l)}</span>` : '', costOf = (d, c) => Math.max(1, d.cost - (c && c.off || 0)), levelSaid = l => l ? `, upgraded ${['', 'once', 'twice', 'three times'][l]}` : '';
const card = (d, c, cls = '', attr = '') => { const a = d.atk + (c ? c.a : 0), h = d.hp + (c ? c.h : 0), l = c && c.l || 0, mini = cls.includes('mini'), body = d.type === 'creature', cost = costOf(d, c), words = text(d) + (l && d.type === 'item' ? `<br><b class="plus">Upgraded: +${l}/+${l} more</b>` : ''); return `<button class="card r${rar(d)} ${l ? 'lv lv' + l : ''} ${cls}" style="${hs(d)}" data-id="${d.id}" ${attr} aria-label="${esc(d.name)}, cost ${cost}${body ? `, ${a} attack, ${h} health` : ''}${levelSaid(l)}"><i class="in">${pic(d, '', mini ? 22 : 12)}<span class="ft"><b class="nm ${d.name.length > 18 ? 'xl' : d.name.length > 13 ? 'long' : ''}"><span>${esc(d.name)}</span></b>${mini ? '' : `<span class="tx ${((n) => n > 64 ? 'lg xl' : n > 56 ? 'lg' : '')(words.replace(/<[^>]*>/g, '').length)}"><span>${words}</span></span><span class="ty">${typ(d)}</span>`}</span></i>${frameOf(d, 'card')}${popOf(d, l)}${l === 3 ? '<i class="foil" aria-hidden="true"></i>' : ''}${pips(d.id, l)}<span class="cost ${cost < d.cost ? 'up' : ''}">${cost}</span>${body ? `<span class="st a ${a > d.atk ? 'up' : ''}">${a}</span><span class="st h ${h > d.hp ? 'up' : ''}">${h}</span>` : ''}</button>`; };
const deckOf = id => DECKS[id] || (own[id] && { name: own[id].name, who: own[id].name, houses: R.deckHouses(own[id].cards), hero: heroOf(own[id].cards), about: 'Your own deck.', cards: own[id].cards });
const heroOf = ids => ids.slice().sort((a, b) => (CARDS[b].type === 'creature') - (CARDS[a].type === 'creature') || CARDS[b].rarity - CARDS[a].rarity || CARDS[b].cost - CARDS[a].cost)[0] || 'tin-sellsword';
const ready = () => Object.keys(own).filter(k => !R.deckProblem(own[k].cards) && usable(own[k].cards));

// ---------- sound: recordings, matched to each weapon, creature and spell in sounds.js
Sounds.when(() => opt.sound); const snd = Sounds.play;
addEventListener('pointerdown', e => { Sounds.wake(); if (e.target.closest && e.target.closest('.btn:not(:disabled),.ico,.ring:not(:disabled)')) snd('click'); }, true);

// ---------- home
function home() {
  screen = 'home'; run++; G = null; sel = null; over.innerHTML = fxl.innerHTML = ''; hide();
  const t = tale(), n = Math.min(t.done, Story.CHAPTERS.length - 1), told = t.done >= Story.CHAPTERS.length, champ = Draft.title(stats().best), going = RUN && !RUN.over;
  const KAN = { quick: '戦', draft: '選', packs: '札', build: '組', shop: '店' }, item = (id, name, sub = '', extra = '') => `<button class="mi" id="${id}"><i class="kan" aria-hidden="true">${KAN[id]}</i><b>${name}</b>${sub ? `<small>${sub}</small>` : ''}${extra}</button>`;
  app.innerHTML = `<div class="home"><div class="art" aria-hidden="true"></div><header><h1 class="mark"><span class="sun" aria-hidden="true"></span><span class="w">Hollowmarch</span><span class="sub"><i></i>Blade of the Red Sun<i></i></span><span class="rule"><svg class="blade" viewBox="0 0 600 24" aria-hidden="true" preserveAspectRatio="none"><defs><linearGradient id="bl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffaf0"/><stop offset=".45" stop-color="#c9ccd2"/><stop offset="1" stop-color="#5d6168"/></linearGradient><linearGradient id="gd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe7a8"/><stop offset="1" stop-color="#8a6a32"/></linearGradient></defs><rect x="2" y="9" width="96" height="8" rx="2" fill="#5a120d"/><path d="M8 9l8 8M20 9l8 8M32 9l8 8M44 9l8 8M56 9l8 8M68 9l8 8M80 9l8 8M16 9l-8 8M28 9l-8 8M40 9l-8 8M52 9l-8 8M64 9l-8 8M76 9l-8 8M88 9l-8 8" stroke="#c9a45c" stroke-width="1.4"/><rect x="98" y="4" width="7" height="18" rx="2" fill="url(#gd)"/><path d="M106 10.5L560 8.2Q590 8.4 598 12Q585 14.6 560 14.6L106 15.5z" fill="url(#bl)"/><path d="M106 10.5L560 8.2Q590 8.4 598 12" fill="none" stroke="#fff" stroke-width=".8" opacity=".8"/></svg><i class="seal" aria-hidden="true">虚谷</i></span></h1><p>A dragon's heart has been stolen. The valley is freezing, and everyone wants the thief.</p>${champ ? `<p class="champtitle home">${esc(champ)}</p>` : ''}</header>
  <nav class="menu" aria-label="Main menu"><button class="mi main" id="tale"><i class="kan" aria-hidden="true">物語</i><small>${told ? 'The story is told' : `Chapter ${n + 1}`}</small><b>${told ? 'Play the Story Again' : t.done ? 'Continue the Story' : 'Begin the Story'}</b><span>${told ? 'The Long Dark' : esc(Story.CHAPTERS[n].name)}</span></button>
  ${item('quick', 'Quick Battle', 'Any deck, any opponent')}${item('draft', going ? 'Resume Draft' : 'Draft Mode', going ? `${RUN.hp} health, ${RUN.wins} ${RUN.wins === 1 ? 'win' : 'wins'} so far` : 'Draft a deck and climb the valley')}${item('packs', 'Packs', packsAll() ? '' : 'Win battles to earn more', packsAll() ? `<u aria-label="${packsAll()} to open">${packsAll()}</u>` : '')}${item('build', 'Deck Builder', 'Build decks and upgrade cards')}${item('shop', 'Shop')}</nav>
  <p class="credit">Card art from Edo-period woodblock prints by Kuniyoshi, Yoshitoshi, Hokusai, Hiroshige and others, public domain courtesy of the Art Institute of Chicago. Other paintings adapted from <a href="https://www.wesnoth.org" target="_blank" rel="noopener">The Battle for Wesnoth</a> by its artists, shared under the GNU GPL. Armour and swords from The Metropolitan Museum of Art's open access collection.</p></div>`;
  app.onclick = e => { const b = e.target.closest('button'); if (!b) return; ({ tale: story, quick, draft, packs, build: builder, shop })[b.id]?.(); };
}
// ---------- quick battle: your deck, an opponent and a difficulty
function quick() {
  screen = 'quick'; run++; G = null; sel = null; over.innerHTML = fxl.innerHTML = ''; hide();
  if (!deckOf(opt.deck) || (own[opt.deck] && (R.deckProblem(own[opt.deck].cards) || !usable(own[opt.deck].cards)))) opt.deck = 'redroad';
  if (opt.foe !== 'random' && !DECKS[opt.foe]) opt.foe = 'random';
  const rec = store.get('record', { w: 0, l: 0 }), dk = k => { const d = deckOf(k), on = opt.deck === k; return `<button class="deck ${on ? 'on' : ''}" data-deck="${k}" aria-pressed="${on}" aria-label="${esc(d.name)}, ${d.houses.map(h => HOUSES[h].n).join(' and ') || 'Wayfarer'}" style="${hs(CARDS[d.hero])}"><i class="in">${pic(CARDS[d.hero], '', 14)}<b class="nm">${esc(d.name)}</b></i><img class="fr" src="art/frame-card-2.webp" alt=""><img class="fr lit" src="art/frame-card-4.webp" alt=""></button>`; };
  const about = () => { const d = deckOf(opt.deck); return `<b>${esc(d.name)}.</b> ${d.houses.map(h => `<i class="pip" style="background:${HOUSES[h].c}"></i>${HOUSES[h].n}`).join(' and ') || 'Wayfarer'}. ${esc(d.about)}`; };
  app.innerHTML = `<div class="page quickpage"><header><h2>Quick Battle</h2><button class="btn" id="leave">Back</button></header>
  <section class="shelf"><h3>Your deck</h3><div class="decks">${[...Object.keys(DECKS), ...ready()].map(dk).join('')}</div><p class="about" aria-live="polite">${about()}</p>
  <div class="opts"><div><label for="foe">Opponent</label><select id="foe"><option value="random">Random</option>${Object.entries(DECKS).map(([k, d]) => `<option value="${k}" ${opt.foe === k ? 'selected' : ''}>${d.who}, ${d.name}</option>`).join('')}</select></div><div><span class="lab">Difficulty</span><div class="seg" role="group" aria-label="Difficulty">${['Learner', 'Fighter', 'Warlord'].map((n, i) => `<button data-level="${i}" aria-pressed="${opt.level === i}">${n}</button>`).join('')}</div></div>${rec.w + rec.l ? `<span class="rec">Record: ${rec.w} won, ${rec.l} lost</span>` : ''}<button class="btn go" id="start">Start Battle</button></div></section></div>`;
  app.onclick = e => { const d = e.target.closest('[data-deck]'), l = e.target.closest('[data-level]'); if (d) { opt.deck = d.dataset.deck; saveOpt(); $$('.deck').forEach(x => { const on = x === d; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); }); $('.about').innerHTML = about(); } else if (l) { opt.level = +l.dataset.level; saveOpt(); $$('[data-level]').forEach(x => x.setAttribute('aria-pressed', x === l)); } else if (e.target.id === 'start') start(); else if (e.target.id === 'leave') home(); };
  $('#foe').onchange = e => { opt.foe = e.target.value; saveOpt(); };
}
function how() {
  over.innerHTML = `<div class="box" role="dialog" aria-label="How to play"><h2>How to play</h2><ul class="how"><li><b>Win</b> by taking the enemy hero from 30 health to 0.</li><li><b>Ember</b> pays for cards. You get one more each turn, up to 12.</li><li><b>Two lanes, side by side.</b> The enemy is at the top of both and you are at the bottom. A creature can only fight creatures in its own lane, or hit the hero. Four fit on each side.</li><li><b>The shadow wood</b> gives a new creature Cover: it can't be attacked until your next turn.</li><li><b>Runes.</b> Each hero has five. One breaks for every 5 health lost, and the hero who was hurt draws a card. If it is an Omen, they can play it at once for free.</li><li><b>New creatures wait</b> a turn before attacking, unless they have Charge.</li><li><b>Going second</b> gives you an extra card and an ember ring: three uses, one extra ember each.</li><li><b>Empty deck?</b> Each draw breaks your next rune instead.</li></ul><h3>Words on the cards</h3><dl>${[...Object.values(KEYWORDS), ...Object.entries(TERMS)].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl><div class="row"><button class="btn go" id="close">Got it</button></div></div>`;
  $('#close').onclick = () => { over.innerHTML = ''; if (G) prompt(); }; $('#close').focus({ preventScroll: true });
}

// ---------- starting and drawing a match
function start(o = {}) {
  if (o.draft) { const n = o.draft, deck = RUN.deck, seed = Math.floor(Math.random() * 2 ** 31), theirs = Draft.foeDeck(n); M = { mine: null, foe: n.foe || null, draft: n, story: null, luck: 0, level: n.level, names: ['You', nameOf(n.hero)], heroes: [heroOf(deck), n.hero], phase: 'mulligan', swap: [], said: {} }; G = R.create([deck, theirs], seed, seed % 2, [{ ...book.level }]); G.p[0].loop = deck.slice(); G.p[0].hp = RUN.hp; G.p[0].runes = Draft.runes(RUN.hp); G.p[1].hp = n.hp; G.p[1].runes = Draft.runes(n.hp); M.full = [RUN.max, n.hp]; G.p[0].relics = RUN.relics.slice(); const edge = Draft.edge(RUN, n); G.p[1].max += edge.ember; if (edge.draw) R.E.draw(G, 1, edge.draw); R.aiMulligan(G, 1); G.ev = []; hist = []; ahead([...deck, ...theirs, 'militia', 'skeleton']); return enter(); }
  const mine = o.deck || opt.deck, ch = o.story == null ? null : Story.CHAPTERS[o.story], seed = o.seed == null ? Math.floor(Math.random() * 2 ** 31) : o.seed, first = o.first == null ? seed % 2 : o.first;
  const foe = ch ? null : o.foe || (opt.foe === 'random' ? (a => a[Math.floor(Math.random() * a.length)])(Object.keys(DECKS).filter(k => k !== mine)) : opt.foe), theirs = ch ? ch.foe.deck : DECKS[foe].cards, hero = ch ? ch.foe.hero : DECKS[foe].hero;
  M = { mine, foe, story: o.story == null ? null : o.story, luck: o.luck || 0, level: o.level == null ? (ch ? ch.foe.level : opt.level) : o.level, names: [ch ? 'Ruska' : deckOf(mine).name, nameOf(hero)], heroes: [ch ? 'ruska-two-knives' : deckOf(mine).hero, hero], phase: 'mulligan', swap: [], said: {} };
  G = R.create([deckOf(mine).cards, theirs], seed, first, [{ ...book.level }]); if (ch && ch.foe.hp) G.p[1].hp = ch.foe.hp; G.p[0].hp += M.luck; M.full = [G.p[0].hp, G.p[1].hp]; R.aiMulligan(G, 1); G.ev = []; hist = []; ahead([...deckOf(mine).cards, ...theirs, 'militia', 'skeleton']);
  enter();
}
function enter() {
  screen = 'match'; run++; sel = null; busy = false; over.innerHTML = fxl.innerHTML = ''; app.onclick = null;
  app.innerHTML = `<div class="match"><section class="hero foe" data-f="1"></section><section class="lane" data-l="0" aria-label="Barley field" style="background-image:url(art/scene-plain.webp)"><div class="side" data-p="1"></div><div class="side" data-p="0"></div><em>Barley field</em></section><section class="lane" data-l="1" aria-label="Shadow wood" style="background-image:url(art/scene-forest.webp)"><div class="side" data-p="1"></div><div class="side" data-p="0"></div><i class="mist"></i><em>Shadow wood</em></section><section class="hero me" data-f="0"></section><div class="handwrap"><div class="hint" aria-live="polite"></div><div class="hand"></div></div><aside class="hist" aria-label="Cards played"></aside></div>`;
  draw(); prompt(); next();
}
const acts = () => G && !busy && M.phase === 'play' && (G.pend ? G.pend.p === 0 : G.turn === 0) ? R.legal(G) : [];
function unitHTML(u, can) {
  const d = R.def(u), up = (a, b) => a > b ? 'up' : a < b ? 'dn' : '';
  return `<div class="unit r${rar(d)} ${u.l ? 'lv lv' + u.l : ''} ${Object.keys(u.kw).join(' ')} ${u.cover ? 'cover' : ''} ${u.frozen ? 'frozen' : ''} ${can ? 'ready' : u.p === 0 && !u.ready ? 'sleep' : ''}" style="${hs(d)}" data-u="${u.u}" data-id="${u.id}" tabindex="0" role="button" aria-label="${esc(d.name)}, ${u.atk} attack, ${u.hp} health${u.items.length ? ', carrying ' + esc(u.items.map(i => CARDS[i].name).join(' and ')) : ''}"><i class="art">${pic(d)}</i>${frameOf(d, u.kw.guard ? 'guard' : 'token')}${pips(u.id, u.l)}${u.items.length ? `<span class="gear">${u.items.slice(-2).map(i => `<img src="art/${i}.webp" alt="" class="r${rar(CARDS[i])}">`).join('')}${u.items.length > 2 ? `<b>+${u.items.length - 2}</b>` : ''}</span>` : ''}<span class="kws">${Object.keys(u.kw).filter(k => k !== 'guard' && k !== 'ward').map(svg).join('')}</span><span class="st a ${up(u.atk, d.atk)}">${u.atk}</span><span class="st h ${u.hp < u.mhp ? 'dn' : up(u.mhp, d.hp)}">${u.hp}</span></div>`;
}
function draw() {
  const L = acts(), can = new Set(L.filter(a => a.t === 'atk').map(a => a.a)), play = new Set(L.filter(a => a.t === 'play').map(a => a.c)), use = new Set(L.filter(a => a.t === 'use').map(a => a.c));
  $$('.lane').forEach(l => $$('.side', l).forEach(s => { s.dataset.n = G.p[s.dataset.p].lanes[l.dataset.l].length; s.innerHTML = G.p[s.dataset.p].lanes[l.dataset.l].map(u => unitHTML(u, can.has(u.u))).join(''); }));
  [0, 1].forEach(p => {
    const h = G.p[p], el = $(`.hero[data-f="${p}"]`), mineTurn = G.turn === 0 && M.phase === 'play';
    const supps = h.supp.length ? `<div class="supps">${h.supp.map(c => `<button class="supp ${use.has(c.u) ? 'ready' : ''}" style="${hs(R.def(c))}" data-s="${c.u}" data-id="${c.id}" aria-label="${esc(R.def(c).name)}">${pic(R.def(c))}${c.n ? `<u>${c.n}</u>` : ''}</button>`).join('')}</div>` : '';
    const face = `<div class="face" role="button" tabindex="0" aria-label="${esc(M.names[p])}, ${Math.max(0, h.hp)} health" style="--hp:${Math.max(0, Math.min(100, h.hp / ((M.full && M.full[p]) || 30) * 100))}"><i>${pic(CARDS[M.heroes[p]], '', 14)}</i><strong>${Math.max(0, h.hp)}</strong></div>`;
    const runes = `<div class="runes" role="img" aria-label="${h.runes} runes left">${[0, 1, 2, 3, 4].map(i => `<i class="${i < h.runes ? '' : 'x'}"></i>`).join('')}</div>`;
    const tools = `<div class="tools"><button class="ico" data-do="how" aria-label="How to play">?</button><button class="ico" data-do="menu" aria-label="Menu"><svg viewBox="0 0 16 16"><path stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M2 4h12M2 8h12M2 12h12"/></svg></button></div>`;
    if (!p) keepEmber = $('.ember', el); if (p) el.innerHTML = `${face}<div class="info"><div class="who">${esc(M.names[p])}</div>${runes}<div class="meta"><span><b>${h.mana}/${h.max}</b> ember</span><span><b>${h.deck.length}</b> in deck</span></div></div><div class="backs" role="img" aria-label="${h.hand.length} cards in hand">${h.hand.map(() => '<i></i>').join('')}</div>${supps}${tools}`;
    else el.innerHTML = `<div class="ctl">${h.ring || h.ringUsed ? `<button class="ring" data-do="ring" aria-label="Ember ring: gain 1 ember. ${h.ring} left" ${L.some(a => a.t === 'ring') ? '' : 'disabled'}><b>+1</b><span>${[0, 1, 2].map(i => `<i class="${i < h.ring ? '' : 'x'}"></i>`).join('')}</span></button>` : ''}<button class="btn go end ${mineTurn && !busy && L.length === 1 ? 'hot' : ''}" data-do="end" ${mineTurn && !busy && !G.pend ? '' : 'disabled'}>${G.turn === 0 ? 'End turn' : 'Their turn'}</button><div class="ember" role="img" data-k="${h.mana}/${h.max}" aria-label="${h.mana} of ${h.max} ember"><b>${h.mana}<small>/${h.max}</small></b><span class="coals">${Array.from({ length: 12 }, (_, i) => `<i class="${i < h.mana ? 'on' : i < h.max ? 'out' : 'none'}"></i>`).join('')}</span></div></div>${supps}${face}<div class="info"><div class="who">${esc(M.names[p])}</div>${runes}<div class="meta"><span><b>${h.deck.length}</b> in deck</span></div></div>${M.draft && G.p[0].relics && G.p[0].relics.length ? `<div class="relics mini" aria-label="Your relics">${G.p[0].relics.map(relicChip).join('')}</div>` : ''}`;
  });
  if (keepEmber && keepEmber.dataset.k === `${G.p[0].mana}/${G.p[0].max}`) $('.hero.me .ember').replaceWith(keepEmber); // so its fire is not cut short by a redraw
  const H = $('.hand'), x = H.scrollLeft; H.innerHTML = G.p[0].hand.map(c => card(R.def(c), c, 'mini' + (play.has(c.u) ? ' yes' : ''), `data-c="${c.u}"`)).join(''); H.scrollLeft = x; const n = G.p[0].hand.length, wide = innerWidth >= 820 && innerHeight >= 520, w = n && H.firstChild.offsetWidth, room = H.clientWidth - 24; H.classList.toggle('rest', busy && G.turn === 0); H.style.setProperty('--lap', wide && n > 1 && n * (w + 8) > room ? (room - n * w) / (n - 1) - 8 + 'px' : '0px'); // a big hand overlaps
  $('.hist').innerHTML = hist.slice(0, 12).map(h => `<i style="--o:${h.p ? '#ff6a55' : '#ffe08a'}" data-id="${h.id}">${pic(CARDS[h.id], CARDS[h.id].name)}</i>`).join('');
  mark();
}
const costIn = u => { const c = G && G.p[0].hand.find(x => x.u === +u); return c ? R.cost(G, 0, c) : 0; };
let keepEmber = null;
// Show on the coals what a card would cost: the ones it burns glow white, and any you are short of are ringed in red
function price(cost) { const c = $$('.hero.me .coals i'), m = G ? G.p[0].mana : 0; c.forEach((e, i) => { e.classList.toggle('spend', cost > 0 && cost <= m && i >= m - cost && i < m); e.classList.toggle('lack', cost > m && i >= m && i < cost); }); const b = $('.hero.me .ember'); if (b) b.classList.toggle('short', cost > m); }
// The fire itself: coals burn out as they are spent, and light one after another as they come back
function burn(was, max) {
  const e = $('.hero.me .ember'), h = G.p[0]; if (!e || calm.matches || opt.speed < .2) return; const c = $$('.coals i', e), T = k => Math.max(1, k * opt.speed), at = i => mid(c[i].getBoundingClientRect());
  if (h.mana < was) for (let i = h.mana; i < Math.min(was, 12); i++) { const w = (i - h.mana) * 35; burst(...at(i), EMBER, 9, { up: 1, g: -90, v: 170, s: 2.4, life: 620, wait: w }); c[i].animate([{ filter: 'brightness(3)', transform: 'scale(1.5)' }, { filter: 'brightness(1)', transform: 'none' }], { duration: T(380), delay: T(w), fill: 'backwards', easing: 'ease-out' }); }
  else if (h.mana > was || h.max > max) for (let i = h.max > max || h.mana - was > 1 ? 0 : was; i < h.mana; i++) { const w = i * 38, neu = i >= max; burst(...at(i), EMBER, neu ? 20 : 5, { up: 1, g: -120, v: neu ? 240 : 110, s: neu ? 3 : 2, life: 620, wait: w, ring: neu ? 34 : 0 }); c[i].animate([{ filter: 'brightness(.2)', transform: 'scale(.5)' }, { filter: 'brightness(2.6)', transform: `scale(${neu ? 2 : 1.35})`, offset: .4 }, { filter: 'brightness(1)', transform: 'none' }], { duration: T(neu ? 620 : 360), delay: T(w), fill: 'backwards', easing: 'ease-out' }); }
  const b = $('b', e); if (h.mana !== was) b.animate([{ transform: 'scale(1)' }, { transform: `scale(${h.mana > was ? 1.4 : 1.22})`, offset: .3 }, { transform: 'none' }], { duration: T(340), easing: 'ease-out' });
}
// What the current choice still needs: a lane, a target, or just a go-ahead
const need = () => !sel ? null : sel.acts.some(a => a.lane != null) && sel.lane == null ? 'lane' : sel.acts.some(a => a.tg) ? (sel.acts[0].tg.l != null ? 'tglane' : 'target') : 'go';
function mark() {
  $$('.tgt,.can,.sel').forEach(e => e.classList.remove('tgt', 'can', 'sel'));
  const hint = $('.hint'); if (!hint) return; const n = need(), L = acts();
  if (sel) {
    const e = $(`[data-c="${sel.u}"],[data-u="${sel.u}"],[data-s="${sel.u}"]`); if (e) e.classList.add('sel');
    const A = sel.acts.filter(a => sel.lane == null || a.lane === sel.lane);
    if (n === 'lane') new Set(A.map(a => a.lane)).forEach(l => $(`.lane[data-l="${l}"]`).classList.add('can'));
    if (n === 'tglane' || n === 'go') $$('.lane').forEach(l => l.classList.add('can'));
    if (n === 'target') A.forEach(a => { const t = a.tg.u ? $(`.unit[data-u="${a.tg.u}"]`) : $(`.hero[data-f="${a.tg.f}"]`); if (t) t.classList.add('tgt'); });
  }
  const d = sel && CARDS[sel.id], say = { lane: 'Choose a lane.', tglane: 'Choose a lane.', target: sel && sel.kind === 'unit' ? 'Pick a target.' : 'Pick a target.', go: '' }[n];
  price(sel && sel.kind === 'hand' ? costIn(sel.u) : 0);
  hint.innerHTML = G.over != null ? '' : sel ? `<span><b>${esc(d.name)}.</b> ${sel.kind === 'unit' ? '' : text(d).replace(/<br>/g, '. ')} ${say}</span>${n === 'go' ? '<button class="btn go" data-do="go">Play</button>' : ''}<button class="btn" data-do="cancel">Cancel</button>` : M.phase !== 'play' ? '' : G.turn === 1 ? `<span>${esc(M.names[1])} is thinking…</span>` : busy ? '' : L.some(a => a.t === 'play') ? '<span>Drag a card onto a lane, or tap the card and then the lane.</span>' : L.some(a => a.t === 'atk') ? '<span>Glowing creatures can attack. Drag one onto its target.</span>' : '<span>You’re out of moves. End your turn.</span>';
}
function pick(kind, u, id, list) { if (!list.length) { sel = null; mark(); return false; } sel = { kind, u, id, acts: list, lane: null }; hide(); mark(); snd('pick'); return true; }
const cancel = () => { const om = sel && sel.kind === 'omen'; sel = null; aim.style.display = 'none'; mark(); if (om) prompt(); };
function choose(el) { // a lane, creature or hero was chosen for the current selection
  if (!sel) return false; const n = need(); let A = sel.acts;
  if (n === 'go') { if (!el || !el.closest('.lane,[data-do=go]')) return false; return commit(A[0]); }
  if (n === 'lane') { const l = el && el.closest('.lane'); if (!l) return false; A = A.filter(a => a.lane === +l.dataset.l); if (!A.length) return false; if (!A[0].tg) return commit(A[0]); sel.lane = +l.dataset.l; sel.acts = A; mark(); return true; }
  if (n === 'tglane') { const l = el && el.closest('.lane'); return l ? commit(A.find(a => a.tg.l === +l.dataset.l)) : false; }
  const t = el && el.closest('.unit,.hero'); if (!t) return false;
  const a = A.find(x => t.dataset.u ? x.tg.u === +t.dataset.u : x.tg.f === +t.dataset.f && x.tg.f != null); return a ? commit(a) : false;
}
function commit(a) { sel = null; hide(); aim.style.display = 'none'; go(a); return true; }

// ---------- sparks: a small particle canvas that only runs while something is on it
const sc = $('#spark'), sx = sc.getContext('2d'); let bits = [], ticking = 0; const glow = matchMedia('(pointer:coarse)').matches ? 0 : 1; // soft glows are slow to draw on phones

const EMBER = ['#fff3c8', '#ffc45a', '#ff7a2b', '#e0380c'], FROST = ['#ffffff', '#cdefff', '#7cd0ff', '#2f8fe0'], LEAF = ['#f2ffe0', '#a9f0a0', '#4fd07a'], tint = d => ['#ffffff', HOUSES[d.house].c, HOUSES[d.house].c, '#ffe6b0'];
const lamps = {}; // soft pools of light, one per colour, drawn once and reused
const lamp = (c, hot = 1) => { const k = c + hot; if (lamps[k]) return lamps[k]; const e = document.createElement('canvas'); e.width = e.height = 64; const x = e.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, hot ? '#fff' : c); g.addColorStop(hot ? .16 : .2, c); g.addColorStop(1, c.length === 4 ? c + '0' : c.slice(0, 7) + '00'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return lamps[k] = e; };
const shine = (c, x, y, r, hot) => sx.drawImage(lamp(c, hot), x - r, y - r, r * 2, r * 2);
function tick() {
  const k = Math.min(2, devicePixelRatio || 1), w = innerWidth, h = innerHeight; if (sc.width !== Math.round(w * k)) { sc.width = Math.round(w * k); sc.height = Math.round(h * k); } else if (sc.height !== Math.round(h * k)) sc.height = Math.round(h * k);
  sx.setTransform(k, 0, 0, k, 0, 0); sx.clearRect(0, 0, w, h); sx.globalCompositeOperation = 'lighter'; const now = performance.now();
  bits = bits.filter(b => now < b.t0 + b.life);
  for (const b of bits) { const t = (now - b.t0) / 1000, f = (now - b.t0) / b.life; if (f < 0) continue; const drag = (1 - Math.exp(-3.2 * t)) / 3.2; sx.globalAlpha = 1 - f * f;
    if (b.ring) { sx.strokeStyle = b.c; sx.lineWidth = b.s * (1 - f); sx.beginPath(); sx.arc(b.x, b.y, b.ring * (1 - (1 - f) ** 3), 0, 7); sx.stroke(); continue; }
    if (b.flash) { sx.globalAlpha = (1 - f) ** 2; shine(b.c, b.x, b.y, b.flash * (.5 + f * .7)); continue; }
    if (b.star) { // sharp spikes of light at the point of a blow
      const R0 = b.star * (.45 + .75 * (1 - (1 - f) ** 3)); sx.save(); sx.translate(b.x, b.y); sx.rotate(b.t0 % 6); sx.globalAlpha = 1 - f; sx.fillStyle = b.c; for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283 + (i * 7 % 5) * .06, L = R0 * (.55 + (i * 37 % 10) / 14), w = .05 * (1 - f) + .012, q = R0 * .22 * (.5 + f); sx.beginPath(); sx.moveTo(Math.cos(a - w) * q, Math.sin(a - w) * q); sx.lineTo(Math.cos(a) * L, Math.sin(a) * L); sx.lineTo(Math.cos(a + w) * q, Math.sin(a + w) * q); sx.fill(); } sx.restore(); continue; }
    if (b.slam) { const k = 1 - (1 - f) ** 3; sx.save(); sx.translate(b.x, b.y); sx.scale(1, .3); sx.globalAlpha = (1 - f) ** 1.4; sx.strokeStyle = b.c; sx.lineWidth = 9 * (1 - f) + 1; sx.beginPath(); sx.arc(0, 0, b.slam * (.35 + .65 * k), 0, 7); sx.stroke(); sx.restore(); continue; }
    if (b.slash) { // a blade of light: a wide coloured edge, then a thin white-hot core, both fading towards the tail
      const k = Math.min(1, f * 2.2), w = b.w * Math.sin(Math.min(1, f * 1.15) * 3.14), L = b.len / 2, e = -L + 2 * L * k, c = b.c.slice(0, 7); sx.save(); sx.translate(b.x, b.y); sx.rotate(b.a); sx.shadowColor = b.c; sx.shadowBlur = 26 * glow;
      for (const [q, hot] of [[1, 0], [.34, 1]]) { const g = sx.createLinearGradient(-L, 0, Math.max(e, -L + 1), 0); g.addColorStop(0, c + '00'); g.addColorStop(.45, c + (hot ? '66' : '40')); g.addColorStop(1, hot ? '#ffffff' : c + 'b0'); sx.fillStyle = g; sx.beginPath(); sx.moveTo(-L, 0); sx.quadraticCurveTo((k * 2 - 1) * L * .3, -w * 2 * q - L * .22, e, 0); sx.quadraticCurveTo((k * 2 - 1) * L * .3, -L * .22 + w * .3 * q, -L, 0); sx.fill(); }
      sx.globalAlpha *= .8; shine(b.c, e, 0, w * 1.5 + 6); sx.restore(); continue; }
    if (b.bite) { const k = f < .4 ? 1 - f / .4 : 0, R0 = b.bite; sx.save(); sx.translate(b.x, b.y); sx.shadowColor = b.c; sx.shadowBlur = 16 * glow; sx.fillStyle = '#fffdf2'; for (const d of [-1, 1]) for (let i = -2; i <= 2; i++) { const px = i * R0 * .36, py = d * (R0 * (.16 + k * .9) - i * i * R0 * .05), q = R0 * .17; sx.beginPath(); sx.moveTo(px - q, py + d * R0 * .42); sx.lineTo(px + q, py + d * R0 * .42); sx.lineTo(px, py - d * R0 * .16); sx.fill(); } sx.restore(); continue; }
    if (b.dart) { const [dx, dy] = b.dart, a = Math.atan2(dy, dx), px = b.x + dx * f, py = b.y + dy * f; sx.globalAlpha = 1; sx.save(); sx.translate(px, py); sx.rotate(a); sx.shadowColor = '#ffd27a'; sx.shadowBlur = 14 * glow; sx.strokeStyle = b.c; sx.lineWidth = 4; sx.beginPath(); sx.moveTo(-46, 0); sx.lineTo(6, 0); sx.stroke(); sx.fillStyle = '#fff'; sx.beginPath(); sx.moveTo(18, 0); sx.lineTo(2, -8); sx.lineTo(2, 8); sx.fill(); sx.restore(); continue; }
    const x = b.x + b.vx * drag + (b.to ? (b.to[0] - b.x) * f : 0), y = b.y + b.vy * drag + (b.to ? (b.to[1] - b.y) * f : 0) + b.g * t * t / 2, v = Math.exp(-3.2 * t), r = b.s * (1 - f * .7); if (b.soft) { sx.globalAlpha = (1 - f) * Math.min(1, f * 6) * .22; shine(b.c, x, y, b.s * (1.1 + f * 1.5), 0); continue; } sx.globalAlpha *= .55; shine(b.c, x, y, r * 3.2); sx.globalAlpha /= .55; sx.strokeStyle = b.c; sx.lineWidth = r; sx.lineCap = 'round'; sx.beginPath(); sx.moveTo(x, y); sx.lineTo(x - b.vx * v * .03, y - (b.vy * v + b.g * t) * .03 + .1); sx.stroke(); }
  if (bits.length) requestAnimationFrame(tick); else { ticking = 0; sx.clearRect(0, 0, w, h); }
}
function flash(o, wait = 0) { if (calm.matches || opt.speed < .2) return; const f = document.createElement('i'); f.className = 'flash'; document.body.append(f); f.animate([{ opacity: 0 }, { opacity: o, offset: .2 }, { opacity: 0 }], { duration: 300 * opt.speed, delay: wait * opt.speed, fill: 'both' }).onfinish = () => f.remove(); } // a white-gold flash across the screen
function burst(x, y, cols, n, o = {}) { if (calm.matches || opt.speed < .2) return; const t = performance.now() + (o.wait || 0) * opt.speed; for (let i = 0; i < n; i++) { const a = o.up ? -Math.PI / 2 + (Math.random() - .5) * 1.5 : Math.random() * 6.283, v = (o.v || 320) * (.25 + Math.random()); bits.push({ x: x + (Math.random() - .5) * (o.w || 0), y: y + (Math.random() - .5) * (o.h || 0), vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: o.g == null ? 500 : o.g, s: (o.s || 3.4) * (.5 + Math.random()), c: cols[Math.floor(Math.random() * cols.length)], to: o.to, soft: o.soft, t0: t + Math.random() * (o.spread || 0), life: (o.life || 620) * (.6 + Math.random() * .7) }); } if (o.ring) bits.push({ x, y, ring: o.ring, s: 9, c: cols[1], t0: t, life: 420 }); if (!ticking) { ticking = 1; requestAnimationFrame(tick); } }
// a bolt of light from one place to another
async function bolt(a, b, cols) { if (calm.matches || opt.speed < .2) return; const n = 16, up = Math.min(120, Math.abs(a[0] - b[0]) * .3 + 30); for (let i = 0; i <= n; i++) { const t = i / n; burst(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * 3.14) * up, cols, 4, { v: 34, g: 0, s: 13, soft: 1, life: 300, w: 8, h: 8, wait: i * 13 }); burst(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * 3.14) * up, cols, 4, { v: 110, g: 60, s: 2, life: 420, wait: i * 13 }); } await wait(220); }
const shake = n => { const e = $('.match'); if (e && !calm.matches) e.animate([0, -1, .8, -.5, .25, 0].map((k, i) => ({ transform: `translate(${k * n}px,${(i % 2 ? .6 : -.5) * k * n}px)` })), { duration: Math.max(1, 300 * opt.speed) }); };

// ---------- every creature fights in its own way: the character leaps out of its frame, strikes, and drops back
const WAY = [['fire', 'dragon'], ['arrow', 'bow'], ['bolt', 'staff orb book lute potion'], ['smash', 'hammer club golem treant giant banner'], ['twin', 'daggers dagger'], ['thrust', 'spear scorpion'], ['slash', 'sword axe axe2 scythe shovel torch lantern'], ['claw', 'wolf bear cat griffin owl raven bats bird'], ['bite', 'serpent hydra rat spider boar fish frog ant'], ['soul', 'wraith'], ['smash', 'stag']];
const wayOf = id => { const w = CARDS[id].art.split('@')[0].split(' '); return (WAY.find(([, k]) => k.split(' ').some(x => w.includes(x))) || ['smash'])[0]; };
const shape = o => { if (calm.matches || opt.speed < .2) return; bits.push({ t0: performance.now() + (o.wait || 0) * opt.speed, life: 300, ...o }); if (!ticking) { ticking = 1; requestAnimationFrame(tick); } };
const wound = (way, x, y, size, col) => { shape({ flash: size * 1.1, x, y, c: way === 'fire' ? '#ff9a3c' : col, life: 260 }); const cut = (a, len, w, wait, dx = 0, dy = 0) => shape({ slash: 1, x: x + dx, y: y + dy, a, len: len * size, w: w * size, c: col, wait });
  if (way === 'slash') { cut(-.75, 2.2, .34, 0); burst(x, y, ['#fff', '#ffe9c0', '#ffb45a'], 26, { v: 420 }); } else if (way === 'twin') { cut(-.8, 1.9, .24, 0); cut(.8, 1.9, .24, 90); burst(x, y, ['#fff', '#d8f0ff'], 24, { v: 400 }); } else if (way === 'thrust') { cut(1.57, 2.3, .22, 0); burst(x, y, ['#fff', '#ffe9c0'], 26, { v: 460, ring: 60 }); } else if (way === 'claw') { [-.34, 0, .34].forEach((k, i) => cut(1.05, 1.8, .2, i * 38, k * size, k * size * .2)); burst(x, y, ['#fff', '#ff9a7a', '#e03a2a'], 24); } else if (way === 'bite') { shape({ bite: size * .62, x, y, c: col, life: 340 }); burst(x, y, ['#e8ffb0', '#8fe05a', '#fff'], 22, { wait: 110 }); } else if (way === 'smash') { burst(x, y, ['#fff', '#e8d8b8', '#b09a78'], 34, { v: 480, ring: 130, s: 4 }); burst(x, y, ['#8a7456', '#6a5840'], 20, { v: 200, g: -30, s: 22, soft: 1, life: 900 }); for (let i = 0; i < 7; i++) cut(i / 7 * 6.283, 1.2, .05, 0, Math.cos(i / 7 * 6.283) * size * .6, Math.sin(i / 7 * 6.283) * size * .6); shake(11); } else if (way === 'fire') { burst(x, y, EMBER.slice(1), 46, { up: 1, g: -220, v: 260, w: size * .8, h: size * .3, s: 17, life: 760, soft: 1 }); burst(x, y, EMBER, 26, { up: 1, g: -120, v: 420, w: size * .6, s: 2.6, life: 900 }); } else if (way === 'soul') { burst(x, y, ['#c9b8ff', '#8a6aff'], 26, { v: 150, g: -120, s: 18, soft: 1, life: 800 }); burst(x, y, ['#fff', '#c9b8ff'], 24, { v: 260, g: -80, ring: 100, life: 800 }); } else burst(x, y, [...FROST, col], 40, { ring: 90 }); };
async function strike(e, id, a, b, target) {
  if (calm.matches || opt.speed < .2) return wait(150);
  const way = wayOf(id), far = ['fire', 'arrow', 'bolt', 'soul'].includes(way), [x, y] = mid(a), [X, Y] = mid(b), z = a.height * 1.62, go = far ? .16 : .8, lx = (X - x) * go, ly = (Y - y) * go, side = X < x ? -1 : 1, T = k => Math.max(1, k * opt.speed), col = HOUSES[CARDS[id].house].c;
  const l = document.createElement('img'); l.src = `art/cut-${id}.webp`; l.className = 'leap'; Object.assign(l.style, { width: z + 'px', height: z + 'px', left: x - z / 2 + 'px', top: y - z * .56 + 'px' }); fxl.append(l); e.classList.add('away');
  const heavy = way === 'smash', up = heavy ? -a.height * .7 : 0, f = (dx, dy, k, r = 0) => `translate(${dx}px,${dy}px) scale(${k}) rotate(${r}deg)`;
  const wind = heavy ? 150 : 95, run1 = heavy ? 115 : 95, reach = { arrow: 130, fire: 210, bolt: 220, soul: 220 }[way]; Sounds.strike(id, way, (way === 'arrow' ? wind + 110 + reach : far ? wind + 60 : wind + run1) * opt.speed / 1000);
  l.animate([{ transform: f(0, 0, .74), opacity: 0 }, { transform: f(0, -6, .95), opacity: 1, offset: .3 }, { transform: f(-lx * .14, -ly * .14 + up, 1.08, -9 * side) }], { duration: T(wind), easing: 'ease-out', fill: 'forwards' }); await wait(wind);
  if (far) { l.animate([{ transform: f(-lx * .14, -ly * .14, 1.08, -9 * side) }, { transform: f(lx, ly, 1.2, 7 * side) }], { duration: T(110), easing: 'ease-in', fill: 'forwards' }); await wait(110);
    if (way === 'arrow') { shape({ dart: [X - x, Y - y], x, y, c: '#fff3d0', life: 140 * opt.speed }); await wait(reach); } else if (way === 'fire') { for (let i = 0; i < 18; i++) burst(x + lx, y + ly, EMBER.slice(1), 9, { v: 70, w: 12, g: 0, s: 19, soft: 1, life: 380 * Math.max(1, opt.speed), wait: i * 11, to: [X, Y] }); await wait(reach); } else await bolt([x + lx, y + ly], [X, Y], way === 'soul' ? ['#fff', '#c9b8ff', '#8a6aff'] : ['#fff', col, '#cdefff']);
  } else { for (const d of [24, 48]) { const g = l.cloneNode(); g.style.zIndex = 2; fxl.append(g); g.animate([{ transform: f(-lx * .14, -ly * .14 + up, 1.08, -9 * side), opacity: 0 }, { opacity: d < 30 ? .5 : .28, offset: .3 }, { transform: f(lx, ly, 1.28, 10 * side), opacity: 0 }], { duration: T(run1 + 40), delay: T(d), easing: 'cubic-bezier(.6,0,1,.6)', fill: 'both' }).onfinish = () => g.remove(); } /* after-images */ l.animate([{ transform: f(-lx * .14, -ly * .14 + up, 1.08, -9 * side) }, { transform: f(lx, ly, 1.28, 10 * side) }], { duration: T(run1), easing: 'cubic-bezier(.6,0,1,.6)', fill: 'forwards' }); await wait(run1); }
  shape({ star: Math.max(b.height, 70) * 1.15, x: X, y: Y, c: '#fffdf2', life: 170 }); wound(way, X, Y, Math.max(b.height, 70), col);
  if (target) { const t = target.classList.contains('unit') ? target.dataset.id : null; target.animate([{ transform: 'none', filter: 'brightness(1)' }, { transform: `translate(${(X - x) * .08}px,${(Y - y) * .1}px) rotate(${6 * side}deg) scale(.9)`, filter: 'brightness(3) contrast(1.2)', offset: .12 }, { transform: `translate(${(X - x) * .08}px,${(Y - y) * .1}px) rotate(${6 * side}deg) scale(.9)`, filter: 'brightness(1.4)', offset: .42 }, { transform: 'none', filter: 'brightness(1)' }], { duration: T(330), easing: 'ease-out' }); void t; }
  Sounds.blow(); await wait(70); // the blow is held for a moment
  l.animate([{ transform: f(lx, ly, far ? 1.2 : 1.28, 8 * side), opacity: 1 }, { transform: f(lx * .25, ly * .25, 1, 0), opacity: 1, offset: .7 }, { transform: f(0, 0, .7), opacity: 0 }], { duration: T(260), easing: 'ease-in-out', fill: 'forwards' }).onfinish = () => l.remove();
}

// Giving a creature a weapon or armour is an upgrade, so nothing flies at it or hits it: the item appears above, the creature rises into the light, and the item settles into place
const GOLD = ['#fffbe6', '#ffe08a', '#ffc84a', '#ffb03a'];
async function equip(e, id, b) {
  if (calm.matches || opt.speed < .2) return wait(150);
  const T = k => Math.max(1, k * opt.speed), [x, y] = mid(b), em = parseFloat(getComputedStyle(e).fontSize), z = Math.min(b.height * .86, 128), slot = Math.min(1, $$('.gear img', e).length), gx = b.left + em * .7 - x, gy = b.top + em * (2 + slot * 2.72) - y, top = Math.max(z / 2 + 8 - y, -b.height * .62);
  const beam = document.createElement('i'); beam.className = 'uplight'; Object.assign(beam.style, { left: b.left - b.width * .12 + 'px', top: b.top - b.height * .5 + 'px', width: b.width * 1.24 + 'px', height: b.height * 1.5 + 'px' }); fxl.append(beam);
  const g = document.createElement('img'); g.src = `art/${id}.webp`; g.className = 'gift r' + rar(CARDS[id]); Object.assign(g.style, { width: z + 'px', height: z + 'px', left: x - z / 2 + 'px', top: y - z / 2 + 'px' }); fxl.append(g);
  beam.animate([{ opacity: 0, transform: 'scaleY(.2)' }, { opacity: 1, transform: 'none', offset: .35 }, { opacity: 1, transform: 'none', offset: .75 }, { opacity: 0, transform: 'none' }], { duration: T(820), easing: 'ease-out', fill: 'forwards' }).onfinish = () => beam.remove();
  e.animate([{ transform: 'none', filter: 'brightness(1)' }, { transform: 'translateY(-7px) scale(1.07)', filter: 'brightness(1.22)', offset: .4 }, { transform: 'translateY(-7px) scale(1.07)', filter: 'brightness(1.22)' }], { duration: T(560), easing: 'ease-out' });
  burst(x, y + b.height * .42, GOLD, 34, { up: 1, g: -150, v: 110, w: b.width * .95, h: 8, life: 1000, s: 2.8, spread: 420 });
  g.animate([{ transform: `translate(0,${top + 16}px) perspective(700px) rotateY(90deg) scale(.7)`, opacity: 0 }, { transform: `translate(0,${top}px) perspective(700px) rotateY(0) scale(1)`, opacity: 1, offset: .42 }, { transform: `translate(0,${top - 5}px) perspective(700px) rotateY(0) scale(1)`, opacity: 1, offset: .68, easing: 'ease-in-out' }, { transform: `translate(${gx}px,${gy}px) perspective(700px) rotateY(0) scale(${2.5 * em / z})`, opacity: 1 }], { duration: T(560), easing: 'ease-out', fill: 'forwards' }).onfinish = () => setTimeout(() => g.remove(), 40);
  snd('equip', { wait: .3 * opt.speed }); await wait(560); burst(x + gx, y + gy, GOLD, 16, { ring: 34, v: 120, g: -60, s: 2.4, life: 520 });
}

// Your card leaves the hand, flies to where it is going, and turns into what it does
async function fly(held, p, a, from, spot) {
  if (calm.matches || opt.speed < .2) return; const d = CARDS[p.id], T = k => Math.max(1, k * opt.speed), side = $(`.lane[data-l="${a.lane != null ? a.lane : a.tg && a.tg.l != null ? a.tg.l : 0}"] .side[data-p="0"]`).getBoundingClientRect(), t = a.tg && spot[a.tg.u || 'f' + a.tg.f], board = $('.match').getBoundingClientRect();
  let [X, Y] = d.type === 'creature' ? mid(side) : t ? mid(t) : [board.width / 2, board.height * .42]; if (d.type === 'item' && t) Y = Math.max(t.height * .5, Y - t.height * .5); if (d.type === 'action' && t) { X = (X + from.left + from.width / 2) / 2; Y = (Y + from.top) / 2; }
  const g = held.cloneNode(true), [x, y] = mid(from); g.classList.remove('sel'); Object.assign(g.style, { position: 'absolute', margin: 0, left: from.left + 'px', top: from.top + 'px', width: from.width + 'px', height: from.height + 'px', fontSize: getComputedStyle(held).fontSize, zIndex: 5 }); fxl.append(g); held.style.visibility = 'hidden';
  const way = `translate(${X - x}px,${Y - y}px)`, tilt = Math.max(-14, Math.min(14, (X - x) * .05));
  g.animate([{ transform: 'none', filter: 'brightness(1)', opacity: 1 }, { transform: `translate(${(X - x) * .18}px,${(Y - y) * .3 - 26}px) scale(1.16) rotate(${tilt}deg)`, offset: .35, easing: 'cubic-bezier(.5,0,.9,.6)' }, { transform: `${way} scale(1.06)`, filter: 'brightness(1.3)', opacity: 1, offset: .86 }, { transform: `${way} scale(${d.type === 'action' ? 1.25 : .8})`, filter: 'brightness(3)', opacity: 0 }], { duration: T(240), fill: 'forwards' }).onfinish = () => g.remove();
  await wait(200); if (d.type !== 'creature') burst(X, Y, d.type === 'item' ? GOLD : tint(d), 22, { v: 260, s: 2.6, life: 420 });
}
// A fallen creature breaks like glass
function shatter(g) {
  const w = g.offsetWidth, h = g.offsetHeight, c = [50 + (Math.random() - .5) * 22, 46 + (Math.random() - .5) * 22], rim = [[0, 0], [38, 0], [72, 0], [100, 0], [100, 40], [100, 78], [100, 100], [60, 100], [26, 100], [0, 100], [0, 62], [0, 30]], T = k => Math.max(1, k * opt.speed);
  g.animate([{ filter: 'brightness(1)' }, { filter: 'brightness(2.8)' }], { duration: T(90), fill: 'forwards' }).onfinish = () => {
    rim.forEach((q, i) => { const n = rim[(i + 1) % rim.length], s = g.cloneNode(true), mx = (q[0] + n[0] + c[0]) / 3 - 50, my = (q[1] + n[1] + c[1]) / 3 - 50; s.style.clipPath = `polygon(${[q, n, c].map(v => v[0] + '% ' + v[1] + '%').join(',')})`; s.style.transformOrigin = `${mx + 50}% ${my + 50}%`; fxl.append(s);
      s.animate([{ transform: 'none', opacity: 1, filter: 'brightness(2.2)' }, { transform: `translate(${mx * w * .016}px,${my * h * .014 - 8}px) rotate(${(Math.random() - .5) * 50}deg)`, opacity: 1, filter: 'brightness(1.1)', offset: .35, easing: 'ease-in' }, { transform: `translate(${mx * w * .03}px,${my * h * .018 + h * .75}px) rotate(${(Math.random() - .5) * 190}deg) scale(.7)`, opacity: 0, filter: 'brightness(.6)' }], { duration: T(560), easing: 'ease-out', fill: 'forwards' }).onfinish = () => s.remove(); }); g.remove(); };
}

// ---------- talk: short speech bubbles from the heroes and from legendary creatures
function bubble(x, y, words, cls = '') { if (!words || !$('.match')) return; const b = document.createElement('div'); b.className = 'say ' + cls; b.textContent = words; fxl.append(b); const w = b.offsetWidth, h = b.offsetHeight; b.style.left = Math.max(8, Math.min(innerWidth - w - 8, x)) + 'px'; b.style.top = Math.max(8, Math.min(innerHeight - h - 8, y)) + 'px'; if (!calm.matches) b.animate([{ opacity: 0, transform: 'scale(.8)' }, { opacity: 1, transform: 'none' }], { duration: Math.max(1, 160 * opt.speed), easing: 'ease-out' }); setTimeout(() => b.remove(), (1500 + words.length * 38) * Math.max(.3, opt.speed)); }
function say(p, words) { const f = $(`.hero[data-f="${p}"] .face`); if (!f) return; $$(`.say.p${p}`).forEach(x => x.remove()); const r = f.getBoundingClientRect(); if (p && innerWidth < 700) bubble(r.left - 4, r.bottom + 12, words, 'p1 below'); else bubble(r.right + 14, p ? r.top + r.height * .28 : r.top - 12, words, `p${p} beside`); } // on a phone the enemy speaks from under their portrait, so the top bar stays clear
// your own creatures speak below themselves and enemies above, so words never cover an attack
const speak = (r, words) => { const mine = $('.side[data-p="0"]'), low = mine && r.top >= mine.getBoundingClientRect().top - 4; bubble(r.left + r.width * .5 - 60, low ? r.bottom + 8 : r.top - 44, words, 'unitsay'); };
function chatter(ev, who, spot, at) {
  const T = p => Story.talk(M.heroes[p]), one = a => a[Math.floor(Math.random() * a.length)], said = M.said;
  const p = ev.find(e => e.t === 'play'); if (p && CARDS[p.id].rarity === 4 && CARDS[p.id].type === 'creature') { const r = at(p.u); if (r) speak(r, Story.LEGENDS[p.id].in); if (who === 0 && !said.big) { said.big = 1; say(1, T(1).big); } return; }
  const d = ev.find(e => e.t === 'die' && spot[e.u] && G.ids && CARDS[G.ids[e.u]]); if (d && CARDS[G.ids[d.u]].rarity === 4) speak(spot[d.u], Story.LEGENDS[G.ids[d.u]].out);
  const b = ev.find(e => e.t === 'rune'); if (!b || G.over != null) return; const f = b.f; if (G.p[f].hp <= 8 && !said['low' + f]) { said['low' + f] = 1; say(f, T(f).low); } else if (Math.random() < .55) say(f, one(T(f).hurt)); else say(1 - f, one(T(1 - f).breaks));
}

// ---------- playing an action out on screen
const mid = r => [r.left + r.width / 2, r.top + r.height / 2];
function pop(x, y, t, cls = '') { const e = document.createElement('div'); e.className = 'num ' + cls; e.textContent = t; e.style.left = x + 'px'; e.style.top = y + 'px'; fxl.append(e); if (calm.matches) setTimeout(() => e.remove(), 700 * opt.speed); else e.animate([{ transform: 'translate(-50%,-50%) scale(.5)', opacity: 0 }, { transform: 'translate(-50%,-56%) scale(1.55)', opacity: 1, offset: .09 }, { transform: 'translate(-50%,-58%) scale(.94)', opacity: 1, offset: .2 }, { transform: 'translate(-50%,-60%) scale(1.06)', opacity: 1, offset: .28 }, { transform: 'translate(-50%,-72%) scale(1)', opacity: 1, offset: .72 }, { transform: 'translate(-50%,-130%)', opacity: 0 }], { duration: Math.max(1, 1000 * opt.speed) }).onfinish = () => e.remove(); }
async function go(a) {
  if (busy) return; busy = true; hide(); const me = run;
  const who = G.pend ? G.pend.p : G.turn, spot = {}, look = {};
  G.ids = G.ids || {}; const note = () => { $$('.unit').forEach(e => { G.ids[e.dataset.u] = e.dataset.id; spot[e.dataset.u] = e.getBoundingClientRect(); look[e.dataset.u] = e; }); [0, 1].forEach(f => { spot['f' + f] = $(`.hero[data-f="${f}"] .face`).getBoundingClientRect(); }); }; note();
  const was = G.p[0].mana, wasMax = G.p[0].max, held = a.t === 'play' && who === 0 && $(`.hand [data-c="${a.c}"]`), from = held && (dropped || held.getBoundingClientRect()); dropped = null;
  G.ev = []; R.act(G, a); const ev = G.ev; G.ev = [];
  const p = ev.find(e => e.t === 'play');
  if (p) { hist.unshift({ p: who, id: p.id }); snd('card'); if (from) { await fly(held, p, a, from, spot); if (me !== run) return; } if (who === 1) { const e = document.createElement('div'); e.className = 'reveal'; e.innerHTML = card(CARDS[p.id]); e.style.transform = 'translate(-50%,-50%)'; fxl.append(e); if (!calm.matches) e.animate([{ opacity: 0, transform: 'translate(-50%,-90%) perspective(900px) rotateY(80deg) scale(.6)' }, { opacity: 1, transform: 'translate(-50%,-50%) perspective(900px) rotateY(0) scale(1)' }], { duration: Math.max(1, 340 * opt.speed), easing: 'cubic-bezier(.2,.9,.3,1.15)' }); await wait(1150); e.remove(); if (me !== run) return; } const d0 = CARDS[p.id]; if (p.tg && (p.tg.u || p.tg.f != null)) { const t = spot[p.tg.u || 'f' + p.tg.f]; if (t && d0.type === 'item' && look[p.tg.u]) { await equip(look[p.tg.u], p.id, t); if (me !== run) return; } else if (t) { await bolt(mid(spot['f' + who]), mid(t), tint(d0)); if (me !== run) return; burst(...mid(t), tint(d0), 34, { ring: 80 }); } } }
  const hit = ev.find(e => e.t === 'atk');
  if (hit) { const e = look[hit.u], t = spot[hit.tg.u || 'f' + hit.tg.f]; if (e && t) { const id = e.dataset.id; if (CARDS[id].rarity === 4 && Math.random() < .6) speak(spot[hit.u], Story.LEGENDS[id].hit); await strike(e, id, spot[hit.u], t, look[hit.tg.u] || $(`.hero[data-f="${hit.tg.f}"] .face`)); if (me !== run) return; } }
  if (p) { const d = CARDS[p.id]; if (d.type === 'action' || d.type === 'support') Sounds.spell(p.id); }
  // The rules have already settled everything, so on your own turn you can act again while the effects finish
  const free = who === 0 && a.t !== 'end' && G.turn === 0 && !G.pend && G.over == null; if (free) busy = false;
  draw(); burn(was, wasMax); const at = u => { const e = $(`.unit[data-u="${u}"]`); return e ? e.getBoundingClientRect() : spot[u]; }; const stack = {};
  for (const e of ev) {
    const k = e.f != null ? 'f' + e.f : e.u, r = e.f != null ? spot['f' + e.f] : at(e.u); if (!r) continue; const [x, y] = mid(r), n = stack[k] = (stack[k] || 0) + 1, dy = (n - 1) * 34;
    if (e.t === 'dmg') { pop(x, y - dy, '-' + e.n); burst(x, y, EMBER, 12 + Math.min(30, e.n * 4), { v: 260 + e.n * 35 }); if (e.f != null || e.n >= 5) shake(Math.min(14, 3 + e.n * 1.3)); if (e.f != null) Sounds.face(); else { if (!hit) Sounds.blow(); if (!ev.some(q => q.t === 'die' && q.u === e.u) && G.ids[e.u]) Sounds.hurt(G.ids[e.u], .05); } } else if (e.t === 'heal') { pop(x, y - dy, '+' + e.n, 'good'); burst(x, y, LEAF, 22, { up: 1, g: -120, v: 160, w: 70, life: 900 }); if (!p) snd('holy', { vol: .6 }); } else if (e.t === 'ward') { pop(x, y - dy, 'Warded', 'word'); burst(x, y, FROST, 30, { ring: 75 }); snd('faerie', { vol: .6 }); } else if (e.t === 'freeze') { snd('thorns'); pop(x, y - dy, 'Shackled', 'word'); } else if (e.t === 'hush') { snd('stone', { vol: .7 }); pop(x, y - dy, 'Silenced', 'word'); } else if (e.t === 'rune') { pop(x, y - dy, 'Rune broken', 'word'); burst(x, y, FROST, 46, { ring: 120, v: 460 }); snd('break'); } else if (e.t === 'buff' && (e.a || e.h)) pop(x, y - dy, `${e.a < 0 ? '' : '+'}${e.a}/${e.h < 0 ? '' : '+'}${e.h}`, e.a < 0 || e.h < 0 ? '' : 'good'); else if (e.t === 'burn') pop(x, y - dy, 'Hand full', 'word'); else stack[k]--;
    if (e.t === 'die' && look[e.u]) { if (G.ids[e.u]) Sounds.die(G.ids[e.u], .04); burst(x, y, EMBER, 54, { w: r.width * .8, h: r.height * .8, up: 1, g: -160, v: 190, life: 950, spread: 160, s: 4 }); const g = look[e.u].cloneNode(true); Object.assign(g.style, { position: 'absolute', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', fontSize: r.height * .135 + 'px' }); fxl.append(g); if (calm.matches) g.remove(); else shatter(g); }
    if (e.t === 'relic' && RELICS[e.r]) relicPop(e.r, e.f);
    if (e.t === 'in') { const el = $(`.unit[data-u="${e.u}"]`); if (el) Sounds.land(el.dataset.id, (calm.matches ? 0 : .245) * opt.speed); if (el && !calm.matches) { el.animate([{ transform: 'translateY(-46px) scale(1.42)', opacity: 0, filter: 'brightness(2)' }, { transform: 'translateY(-30px) scale(1.34)', opacity: 1, filter: 'brightness(1.5)', offset: .3, easing: 'cubic-bezier(.7,0,1,.5)' }, { transform: 'scale(.92,.86)', offset: .62, filter: 'brightness(1.5)' }, { transform: 'scale(1.04)', offset: .8 }, { transform: 'none', filter: 'none' }], { duration: Math.max(1, 400 * opt.speed) }); const big = CARDS[el.dataset.id].cost >= 6; shape({ slam: r.width * (big ? 1.25 : .85), x, y: y + r.height * .46, c: '#ffe2ae', life: 300, wait: 245 }); if (big) setTimeout(() => shake(8), 245 * opt.speed); burst(x, y + r.height * .42, ['#fff', '#e8d8b8', '#bfa67a'], 18, { w: r.width, g: 200, v: 170, wait: 210, life: 500 }); } }
    if (e.t === 'draw' && e.f === 0) { const el = $(`.hand [data-c="${e.u}"]`); if (el && !calm.matches) el.animate([{ transform: 'translate(80px,40px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: Math.max(1, 300 * opt.speed), easing: 'ease-out' }); }
  }
  if (p && CARDS[p.id].type === 'item' && !calm.matches) { const w = $(`.unit[data-u="${p.tg.u}"]`), im = w && $$('.gear img', w).pop(); if (im) { const o = { duration: Math.max(1, 420 * opt.speed), easing: 'ease-out' }; im.animate([{ transform: 'scale(1.35)', filter: 'brightness(1.7)' }, { transform: 'none', filter: 'none' }], o); $$('.st', w).forEach(q => q.animate([{ scale: 1 }, { scale: 1.5, offset: .35 }, { scale: 1 }], o)); } }
  chatter(ev, who, spot, at);
  if (a.t === 'end') { snd(G.turn === 0 ? 'horn' : 'drum', { vol: G.turn === 0 ? .55 : .9 }); if (G.turn === 0 && G.over == null) { const r = $('.match').getBoundingClientRect(); pop(r.width / 2, r.height * .42, 'Your turn', 'word'); } }
  if (free) { prompt(); if (later) { const q = later; later = null; const A = q.k === 'hand' ? acts().filter(z => z.t === 'play' && z.c === q.u) : q.k === 'unit' ? acts().filter(z => z.t === 'atk' && z.a === q.u) : acts().filter(z => z.t === 'use' && z.c === q.u); if (A.length) { pick(q.k, q.u, q.id, A); const t = q.to && $(q.to); if (t && sel) choose(t); } } return; }
  later = null; await wait(ev.some(e => ['dmg', 'die', 'rune', 'heal'].includes(e.t)) ? 460 : 220); if (me !== run) return;
  busy = false; draw(); prompt(); next();
}
// Hand control to whoever must act
function next() {
  if (!G || busy || M.phase !== 'play') return;
  if (G.over != null) return finish();
  if ((G.pend ? G.pend.p : G.turn) === 1 && !over.innerHTML) { const me = run; setTimeout(() => { if (me === run && G && !busy && !over.innerHTML && G.over == null && (G.pend ? G.pend.p : G.turn) === 1) go(R.think(G, M.level)); }, 420 * opt.speed); }
}
// Choices that interrupt play: swapping the first hand, and Omens
function prompt() {
  if (!G || screen !== 'match') return; const h = G.p[0].hand;
  if (M.phase === 'mulligan') {
    over.innerHTML = `<div class="box mid" role="dialog" aria-label="Your first hand"><h2>Your first hand</h2><p>You go ${G.turn === 0 ? 'first' : 'second'}. Tap any cards you want to swap.</p><div class="cards">${h.map(c => card(R.def(c), c, M.swap.includes(c.u) ? 'out' : '', `data-m="${c.u}" aria-pressed="${M.swap.includes(c.u)}"`)).join('')}</div><button class="btn go big" id="keep">${M.swap.length ? `Swap ${M.swap.length} and begin` : 'Keep this hand'}</button></div>`;
    $$('[data-m]').forEach(b => { b.onclick = () => { const u = +b.dataset.m; M.swap = M.swap.includes(u) ? M.swap.filter(x => x !== u) : [...M.swap, u]; prompt(); }; });
    $('#keep').onclick = () => { R.mulligan(G, 0, M.swap); M.phase = 'play'; R.begin(G); G.ev = []; over.innerHTML = ''; draw(); prompt(); say(1, (M.heroes[0] !== 'ruska-two-knives' && Story.talk(M.heroes[1]).hello) || Story.talk(M.heroes[1]).start); next(); }; return;
  }
  if (G.pend && G.pend.p === 0 && !sel && G.over == null) {
    const c = h.find(x => x.u === G.pend.u), A = R.legal(G).filter(a => a.play);
    over.innerHTML = `<div class="box mid omen" role="dialog" aria-label="Omen"><h2>An Omen</h2><p>Your broken rune revealed an Omen. Play it now for free, or keep it.</p><div class="cards">${card(R.def(c), c)}</div><div class="row"><button class="btn go big" id="omen" ${A.length ? '' : 'disabled'}>Play it free</button><button class="btn" id="hold">Keep it</button></div></div>`;
    $('#omen').onclick = () => { over.innerHTML = ''; if (A.length === 1 && A[0].lane == null && !A[0].tg) go(A[0]); else pick('omen', c.u, c.id, A); };
    $('#hold').onclick = () => { over.innerHTML = ''; go({ t: 'omen', play: 0 }); };
  }
}
function finish() {
  if (M.phase === 'done') return; if (M.draft) { M.phase = 'done'; const won = G.over === 0; snd(won ? 'victory' : 'lost', { vary: 0 }); draftAfter(won); mark(); return result(); }
  if (M.phase === 'done') return; M.phase = 'done'; const won = G.over === 0, rec = store.get('record', { w: 0, l: 0 }); rec[won ? 'w' : 'l']++; store.set('record', rec); snd(won ? 'victory' : 'lost', { vary: 0 }); M.spoils = won ? Packs.spoils(book, deckOf(M.mine) ? deckOf(M.mine).cards : []) : []; M.prize = ['monster', 'wild', 'samurai', 'weapon'].every(k => Packs.full(book, k)) ? 0 : Packs.prize({ won, level: M.level, story: M.story == null ? null : tale().done > M.story ? 'again' : 'first', last: M.story === Story.CHAPTERS.length - 1 }); bag.n += M.prize; bag.won += M.prize; saveBag(); if (won && M.story != null) { const t = tale(); t.done = Math.max(t.done, M.story + 1); store.set('story', t); unlock(); saveBag(); } mark(); result();
}
function result() {
  if (M.draft) { const won = G.over === 0, h = M.heroes[1], line = Story.talk(h)[won ? 'lose' : 'win'], boss = M.draft.kind === 'boss';
    over.innerHTML = `<div class="box mid result" role="dialog" aria-label="Result"><h2>${won ? 'Victory' : 'Defeat'}</h2><div class="quote"><img src="art/cut-${h}.webp" alt=""><p>“${esc(line)}”<small>${esc(M.names[1])}, after ${Math.ceil(G.n / 2)} round${G.n > 2 ? 's' : ''}</small></p></div><p>${won ? boss ? 'The valley is quiet again.' : `Your hero ${G.p[0].hp < RUN.hp ? `heals ${RUN.hp - Math.max(1, G.p[0].hp)} and ` : ''}has ${RUN.hp} health for the next battle.` : M.saved ? 'The Phoenix Feather burns to ash, and you rise with 10 health. The run continues.' : `The run ends with ${RUN.wins} win${RUN.wins === 1 ? '' : 's'}.`}</p><div class="row"><button class="btn go big" id="on">${won && !boss ? 'Choose your reward' : M.saved ? 'Back to the map' : 'See what you earned'}</button></div></div>`;
    $('#on').onclick = draft; $('#on').focus({ preventScroll: true }); return; }
  const won = G.over === 0, h = M.heroes[1], ch = M.story == null ? null : Story.CHAPTERS[M.story], line = Story.talk(h)[won ? 'lose' : 'win'];
  over.innerHTML = `<div class="box mid result" role="dialog" aria-label="Result"><h2>${won ? 'Victory' : 'Defeat'}</h2><div class="quote"><img src="art/cut-${h}.webp" alt=""><p>“${esc(line)}”<small>${esc(M.names[1])}, after ${Math.ceil(G.n / 2)} round${G.n > 2 ? 's' : ''}</small></p></div>${M.prize ? `<button class="prize" id="prize"><img src="art/pack-monster.webp" alt=""><span><b>You won ${M.prize === 1 ? 'a pack' : M.prize + ' packs'}</b>${ch ? 'Open them now, or later from the menu.' : 'Choose which kind to open: monsters, samurai, weapons and more.'}<em>Open ${M.prize === 1 ? 'it' : 'them'} now</em></span></button>` : ''}${(M.spoils || []).length ? `<div class="spoils"><div>${M.spoils.map(i => card(CARDS[i], mineCard(i))).join('')}</div><p><b>${M.spoils.length > 1 ? 'Two spare copies' : 'A spare copy'}</b> from the deck you played. ${M.spoils.some(i => Packs.ready(book, i)) ? 'You can upgrade a card. Head to the Deck Builder.' : 'Spend spare copies on upgrades in the Deck Builder.'}</p></div>` : ''}${ch && !won ? '<p>Silverpaw slips you a lucky charm. You’ll start your next attempt with 3 extra health.</p>' : ''}<div class="row">${ch ? won ? '<button class="btn go big" id="on">Continue the story</button>' : '<button class="btn go big" id="again">Try again</button>' : '<button class="btn go big" id="again">Play again</button>'}<button class="btn" id="leave">${ch ? 'Leave the story' : 'Choose another deck'}</button></div></div>`;
  if ($('#again')) $('#again').onclick = () => ch ? start({ deck: M.mine, story: M.story, luck: Math.min(9, M.luck + 3) }) : start({ deck: M.mine, foe: opt.foe === 'random' ? null : M.foe, level: M.level });
  if ($('#on')) $('#on').onclick = () => { after(M.story); };
  $('#leave').onclick = () => (M.story == null && !M.draft ? quick() : home()); if ($('#prize')) $('#prize').onclick = () => { const i = M.story, back = ch ? () => after(i) : null; packs(back); };
}

// ---------- packs: what you have, what you have found, and opening them
let kind = 'monster'; // the kind of pack being looked at
const wrap = k => `art/pack-${k}.webp`, SORT = (a, b) => 'FLGUVN'.indexOf(a.house) - 'FLGUVN'.indexOf(b.house) || a.rarity - b.rarity || a.cost - b.cost;
// what you have of a card, in words
const owned = id => { const n = book.spare[id] || 0, sp = n ? `${n} spare` : ''; return Packs.inPacks(id) ? found[id] ? `${found[id]} of ${Packs.cap(id)}${sp ? ', ' + sp : ''}` : 'Not found yet' : sp || 'Yours already'; };
function packs(next, k) {
  if (k) kind = k; screen = 'packs'; run++; hide(); if (!next) G = null; over.innerHTML = fxl.innerHTML = ''; const K = Packs.KINDS[kind], n = packsOf(kind), special = K.pool.filter(c => Packs.inPacks(c.id)), got = special.filter(c => found[c.id]).length, all = Packs.full(book, kind);
  app.innerHTML = `<div class="page packpage"><header><h2>Packs</h2>${next ? '' : '<button class="btn" id="shop">Shop</button>'}<button class="btn" id="back">${next ? 'Continue the story' : 'Back'}</button></header>
  <nav class="rack" aria-label="Kinds of pack">${Object.entries(Packs.KINDS).map(([q, z]) => `<button data-kind="${q}" aria-pressed="${q === kind}"><img src="${wrap(q)}" alt=""><b>${z.name}</b>${packsOf(q) ? `<u>${packsOf(q)}</u>` : ''}</button>`).join('')}</nav>
  <section class="bag"><button class="sealed ${n ? '' : 'none'}" id="open1" ${n && !all ? '' : 'disabled'} aria-label="Open a pack"><img src="${wrap(kind)}" alt=""></button><div><h1>${K.name}</h1><p class="lede">${K.about}</p><p class="count" role="status">${all ? 'You’ve collected and maxed every card in this pack.' : n ? `You have <b>${n}</b> ${kind === 'premium' ? 'Premium ' : ''}pack${n === 1 ? '' : 's'} to open.${kind !== 'premium' && bag.n ? ` ${bag.k[kind] ? `${bag.n} of them` : bag.n === 1 ? 'It' : 'They'} can be opened as any kind except Premium.` : ''}` : kind === 'premium' ? 'No Premium packs. You’ll find them in the Shop.' : 'No packs left. Win a battle to earn another.'}</p>${n && !all ? '<button class="btn go big" id="open2">Open a pack</button>' : ''}<ul class="earn"><li>Win a battle: 1 pack, plus 2 spare copies from your deck</li><li>Beat a Warlord: 2 packs</li><li>Clear a story chapter for the first time: 2 packs (3 for the finale)</li></ul></div></section>
  ${kind === 'premium' ? '<h3 class="tally">No card is only in Premium packs</h3><p class="lede">Drawn from Monsters, The Wild March, Crimson Samurai and The Armoury, with no commons.</p>' : `<h3 class="tally">${got} of ${special.length} cards found</h3><div class="grid">${K.pool.slice().sort((a, b) => Packs.inPacks(b.id) - Packs.inPacks(a.id) || SORT(a, b)).map(c => `<div class="slot ${Packs.owns(book, c.id) ? '' : 'lost'}">${card(c, mineCard(c.id))}<u>${owned(c.id)}</u></div>`).join('')}</div>`}</div>`;
  app.onclick = e => { const q = e.target.closest('[data-kind]'); if (q) { const y = $('.rack').scrollLeft; packs(next, q.dataset.kind); $('.rack').scrollLeft = y; $(`[data-kind="${kind}"]`).focus({ preventScroll: true }); } else if (e.target.closest('#open1,#open2')) opening(next); else if (e.target.id === 'back') (next || home)(); else if (e.target.id === 'shop') shop(); };
}
function opening(next) {
  if (!packsOf(kind)) return; const ids = Packs.open(book, kind); if (!ids.length) return; const neu = ids.map((i, k) => Packs.inPacks(i) && !found[i] && ids.indexOf(i) === k), seen = {}, spare = ids.map(i => { seen[i] = (seen[i] || 0) + 1; return !Packs.inPacks(i) || (found[i] || 0) + seen[i] > Packs.cap(i); }); if (bag.k[kind]) bag.k[kind]--; else bag.n--; Packs.keep(book, ids); saveBag(); ahead(ids); let left = ids.length;
  over.innerHTML = `<div class="open" role="dialog" aria-label="Open a pack"><button class="foil" id="tear" aria-label="Tear the pack open"><img src="${wrap(kind)}" alt=""><span>Tap to tear it open</span></button></div>`;
  $('#tear').focus({ preventScroll: true }); $('#tear').onclick = async () => {
    const f = $('#tear'), b = f.getBoundingClientRect(), cx = b.left + b.width / 2, cy = b.top + b.height / 2, img = $('img', f), move = !calm.matches && opt.speed >= .2; f.onclick = null; snd('seal', { vol: .9 });
    if (move) { // a quick build, a hard flash, and the seal is gone
      img.style.animation = 'none'; $('span', f).style.opacity = 0;
      img.animate([{ transform: 'none', filter: 'brightness(1)' }, { transform: 'scale(1.04)', filter: 'brightness(1.35)', offset: .4 }, { transform: 'scale(1.05) translateX(-4px) rotate(-1deg)', filter: 'brightness(1.7)', offset: .55 }, { transform: 'scale(1.06) translateX(4px) rotate(1deg)', filter: 'brightness(2.1)', offset: .7 }, { transform: 'scale(1.07)', filter: 'brightness(2.6)', offset: .82 }, { transform: 'scale(1.18)', filter: 'brightness(5)', opacity: 0 }], { duration: 400 * opt.speed, easing: 'cubic-bezier(.5,0,.75,0)', fill: 'forwards' });
      flash(.6, 300); burst(cx, cy, ['#fff', '#ffe08a', '#ff8a3c'], 70, { v: 760, ring: 240, wait: 300, g: 260 }); await new Promise(z => setTimeout(z, 360 * opt.speed)); }
    if (!$('.open')) return;
    $('.open').innerHTML = `<h2>${left} cards</h2><div class="five">${ids.map((i, k) => `<button class="flip r${CARDS[i].rarity}" data-k="${k}" aria-label="Face-down card ${k + 1}"><i class="bk"><img src="art/card-back.webp" alt=""></i><i class="fc" data-id="${i}"></i></button>`).join('')}</div><div class="row"><button class="btn go big" id="all">Turn them all over</button></div>`;
    if (move) $$('.flip').forEach((e, k) => { const r = e.getBoundingClientRect(), d = k * 55 * opt.speed; e.animate([{ transform: `translate(${cx - r.left - r.width / 2}px,${cy - r.top - r.height / 2}px) scale(.3) rotate(${(k - 2) * 9}deg)`, opacity: 0 }, { opacity: 1, offset: .25 }, { transform: 'none', opacity: 1 }], { duration: 320 * opt.speed, delay: d, easing: 'cubic-bezier(.16,.84,.3,1)', fill: 'backwards' }); snd('flip', { wait: d / 1000, vol: .28, rate: 1.3 }); }); // dealt out of the pack
    const turn = e => { if (!e || e.classList.contains('up')) return; const k = +e.dataset.k, c = CARDS[ids[k]]; e.classList.add('up'); $('.fc', e).innerHTML = card(c, mineCard(c.id)) + (neu[k] ? '<em>New</em>' : spare[k] ? '<em class="sp">Spare</em>' : ''); e.setAttribute('aria-label', `${c.name}, ${['', 'common', 'rare', 'epic', 'legendary'][c.rarity]}`); const q = e.getBoundingClientRect(), col = [0, ['#fff', '#b8c0c8'], ['#fff', '#6ab0ff'], ['#fff', '#b46aff', '#e0b0ff'], ['#fff', '#ffd24a', '#ff9a2a']][c.rarity]; snd('flip', { vol: .8 }); if (c.rarity > 1) snd(['', '', 'gold', 'epic', 'legend'][c.rarity], { wait: .1, vol: [0, 0, .5, .7, .9][c.rarity] }); if (!calm.matches && opt.speed >= .2) { e.animate([{ transform: 'none' }, { transform: `scale(${c.rarity > 2 ? 1.1 : 1.06})`, offset: .45 }, { transform: 'none' }], { duration: 300 * opt.speed, easing: 'cubic-bezier(.3,.7,.2,1)' }); if (c.rarity > 2) e.classList.add('glow'); if (c.rarity === 4) flash(.35, 120); } burst(q.left + q.width / 2, q.top + q.height / 2, col, [0, 10, 24, 50, 100][c.rarity], { v: 200 + c.rarity * 120, w: q.width, h: q.height, ring: c.rarity > 2 ? 170 : 0, wait: 120 }); if (Story.LEGENDS[c.id]) bubble(q.left + 10, q.top - 46, Story.LEGENDS[c.id].in, 'unitsay');
      if (!--left) $('.open .row').innerHTML = `<button class="btn go big" id="done">${packsOf(kind) && !Packs.full(book, kind) ? 'Open another' : 'Add to my cards'}</button>${packsOf(kind) && !Packs.full(book, kind) ? '<button class="btn" id="stop">Back to packs</button>' : ''}`; };
    $('.open').onclick = e => { const t = e.target; if (t.id === 'all') $$('.flip').forEach((x, k) => setTimeout(() => x.isConnected && turn(x), k * 120 * opt.speed)); else if (t.id === 'done') { const more = packsOf(kind) && !Packs.full(book, kind); packs(next); if (more) opening(next); } else if (t.id === 'stop') packs(next); else { const x = t.closest('.flip'); hide(); if (x && x.classList.contains('up')) show(ids[+x.dataset.k], x); else turn(x); } }; // tap a card again to read it
  };
}

// ---------- the shop
const pounds = p => '£' + (p / 100).toFixed(2), bought = store.get('bought', []); // every purchase, so that none is ever counted twice
const spareRoom = k => Math.max(0, Packs.toFinish(book, k) - packsOf(k)), sizeName = g => `${Packs.KINDS[g.kind].name}: ${g.packs} pack${g.packs > 1 ? 's' : ''}`;
function shop(msg) {
  screen = 'shop'; run++; hide(); G = null; over.innerHTML = fxl.innerHTML = ''; const chances = (o, last) => `<table><thead><tr><th scope="col">Rarity</th><th scope="col">Cards 1 to 4, each</th><th scope="col">Card 5</th></tr></thead><tbody>${['Common', 'Rare', 'Epic', 'Legendary'].map((n, i) => `<tr class="r${i + 1}"><th scope="row">${n}</th><td>${o[0][i] ? o[0][i] + '%' : 'Never'}</td><td>${o[1][i] ? o[1][i] + '%' : 'Never'}</td></tr>`).join('')}</tbody></table>`;
  app.innerHTML = `<div class="page shoppage"><header><h2>Shop</h2><button class="btn" id="packs">Packs${packsAll() ? ` (${packsAll()})` : ''}</button><button class="btn" id="back">Back</button></header>${Shop.live() ? '' : '<p class="trial"><b>Test shop.</b> No real money is taken. Purchases are free while we test.</p>'}<p class="said" role="status">${msg ? esc(msg) : ''}</p>
  <section class="goods">${Object.entries(Packs.KINDS).map(([k, K]) => { const mine = Shop.GOODS.filter(g => g.kind === k), one = mine[0], left = spareRoom(k); return `<article class="good k-${k}"><div class="pile" aria-hidden="true"><img src="${wrap(k)}" alt=""><img src="${wrap(k)}" alt=""><img src="${wrap(k)}" alt=""></div><h3>${K.name}</h3><p>${K.about}</p><div class="sizes">${mine.map(g => { const off = Math.round((1 - g.price / (one.price * g.packs)) * 100); return `<button class="size" data-buy="${g.id}" ${g.packs > left ? 'disabled' : ''} aria-label="Buy ${esc(sizeName(g))} for ${pounds(g.price)}"><b>${g.packs}</b><span>pack${g.packs > 1 ? 's' : ''}${off > 0 ? `<i>save ${off}%</i>` : ''}</span><em>${pounds(g.price)}</em></button>`; }).join('')}</div>${left < mine[mine.length - 1].packs ? `<small>${left ? `You only need ${left} more pack${left > 1 ? 's' : ''}` : 'You have, or can open, everything in here'}</small>` : ''}</article>`; }).join('')}</section>
  <section class="odds"><h3>What's in a pack</h3><p>Five cards per pack. Here are the odds for Monsters, The Wild March, Crimson Samurai and The Armoury.</p>${chances(Packs.ODDS)}<p>About one of these packs in ${Math.round(1 / Packs.legendChance())} has a legendary.</p><h3>What's in a Premium pack</h3>${chances(Packs.RICH)}<p>About ${Math.round(Packs.legendChance('premium') * 100)} in 100 Premium packs have a legendary.</p><p>Within a rarity, every card you still need is equally likely. A copy you can't use in a deck becomes a spare, and spares upgrade your cards. Once you need nothing more of a rarity, you get the nearest rarity you do need instead.</p><p>Every card can be earned by playing. Under 18? Ask a parent or guardian before buying.</p></section></div>`;
  app.onclick = e => { const b = e.target.closest('[data-buy]'); if (b && !b.disabled) buy(b.dataset.buy); else if (e.target.id === 'back') home(); else if (e.target.id === 'packs') packs(); };
}
function buy(id) {
  const g = Shop.GOODS.find(x => x.id === id), live = Shop.live();
  over.innerHTML = `<div class="box mid" role="dialog" aria-label="Confirm your purchase"><h2>${esc(Packs.KINDS[g.kind].name)}</h2><p>${g.packs} pack${g.packs > 1 ? 's' : ''} for <b>${pounds(g.price)}</b>.${live ? '' : ' This is a test, so you won\'t be charged.'}</p><div class="row"><button class="btn go big" id="pay">${live ? `Buy for ${pounds(g.price)}` : 'Get them free (test)'}</button><button class="btn" id="nope">Cancel</button></div></div>`;
  $('#nope').onclick = () => { over.innerHTML = ''; }; $('#nope').focus({ preventScroll: true });
  $('#pay').onclick = async () => { $('#pay').disabled = true; const got = await Shop.buy(g).catch(() => null); if (screen !== 'shop') return; if (!got) return shop('That didn\'t go through. You haven\'t been charged, and nothing was added.'); deliver(g, got.receipt); shop(); over.innerHTML = `<div class="box mid" role="dialog" aria-label="Thank you"><h2>Thank you</h2><p>${g.packs} pack${g.packs > 1 ? 's have' : ' has'} been added. You have ${packsOf(g.kind)} to open.</p><div class="row"><button class="btn go big" id="openit">Open a pack</button><button class="btn" id="later">Later</button></div></div>`; $('#later').onclick = () => { over.innerHTML = ''; }; $('#openit').onclick = () => { packs(null, g.kind); opening(); }; };
}
const deliver = (g, receipt) => { if (bought.some(b => b.receipt === receipt)) return; bought.push({ receipt, id: g.id }); bag.k[g.kind] = (bag.k[g.kind] || 0) + g.packs; store.set('bought', bought); saveBag(); };

// ---------- draft runs: draft a deck from your own cards, then climb a map of battles to the boss. Health carries from battle to battle
// a run saved by an earlier version of draft mode is brought up to date, so it can be carried on
const upgradeRun = r => r && Object.assign({ relics: [], max: Draft.MAXHP, asc: 0, relicOffer: null, relicNext: false, rested: false, most: 0 }, r);
let RUN = upgradeRun(store.get('draft', null)); const saveRun = () => store.set('draft', RUN);
const NODE = { fight: 'Battle', elite: 'Elite battle', camp: 'Camp', treasure: 'Treasure', boss: 'Boss' };
const MARK = {
  fight: '<path d="M5 3l9.5 9.5M3.5 5.5l2-2M12 14l2.2-2.2 2 2-2.2 2.2zM15 14l4.6 4.6M19 3l-9.5 9.5M20.5 5.5l-2-2M12 14l-2.2-2.2-2 2 2.2 2.2zM9 14l-4.6 4.6"/>',
  elite: '<path d="M12 3c-4.2 0-7 2.9-7 6.8 0 2.3 1 3.7 2.3 4.6V17h2v2h1.4v-2h2.6v2h1.4v-2h2v-2.6c1.3-.9 2.3-2.3 2.3-4.6C19 5.9 16.2 3 12 3z"/><path d="M5.6 6.4C3.2 5.6 2.2 3.6 2.6 1.8 4 3.4 5.6 3.9 7 3.8M18.4 6.4c2.4-.8 3.4-2.8 3-4.6-1.4 1.6-3 2.1-4.4 2"/><circle cx="9.2" cy="10.4" r="1.5"/><circle cx="14.8" cy="10.4" r="1.5"/>',
  camp: '<path d="M12 3c1.6 2.3 4.2 4.2 4.2 7.4a4.2 4.2 0 0 1-8.4 0c0-1.7.9-2.8 1.9-3.8.2 1.3.8 2.1 1.6 2.5C11 7.4 11.2 5.2 12 3z"/><path d="M4 21l16-5M20 21L4 16"/>',
  treasure: '<path d="M3.5 10.5h17v9h-17zM3.5 10.5C3.5 6 6.5 4 12 4s8.5 2 8.5 6.5M3.5 13.5h17"/><path d="M10.6 12.2h2.8v3.2h-2.8z"/>',
};
const icon = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${MARK[k]}</svg>`;
const runDeckCards = () => RUN.deck.slice().sort((a, b) => CARDS[a].cost - CARDS[b].cost || CARDS[a].name.localeCompare(CARDS[b].name));
const earned = () => { const n = Draft.packs(RUN); return `${n} pack${n === 1 ? '' : 's'} earned`; };
function draft() { try { draftScreen(); } catch (err) { // never lose a run to a broken screen: say so, keep the run, and offer a way back
  console.error(err); store.set('draftRescue', RUN); over.innerHTML = `<div class="box mid" role="dialog" aria-label="Problem"><h2>Your run is safe</h2><p>Something went wrong opening the map. Your run is still saved, with ${RUN ? RUN.deck.length : 0} cards and ${RUN ? RUN.wins : 0} wins.</p><div class="row"><button class="btn go big" id="retry">Try again</button><button class="btn" id="tostart2">Main menu</button></div></div>`; $('#retry').onclick = () => { RUN = upgradeRun(RUN); if (RUN) { RUN.offer = RUN.offer || null; } over.innerHTML = ''; draft(); }; $('#tostart2').onclick = home; } }
function draftScreen() {
  screen = 'draft'; run++; G = null; hide(); over.innerHTML = fxl.innerHTML = '';
  if (!RUN) return draftIntro();
  draftMap(); if (RUN.over) draftEnd(); else if (RUN.relicOffer) relicPick(); else if (RUN.offer) draftPick(); else if (RUN.fighting) foeBox(Draft.node(RUN, RUN.at.y, RUN.at.x));
}
// draft progress kept between runs: totals for milestones, the highest ascension beaten, and milestones already paid
const stats = () => ({ wins: 0, elites: 0, bosses: 0, deep: 0, most: 0, best: -1, legends: 0, lean: 0, norest: 0, ...store.get('draftStats', {}) });
const RICON = { 'ember-shard': 'M12 2l5 8-5 12-5-12zM7 10h10', 'war-banner': 'M6 21V3M6 4h11l-3 4 3 4H6', bloodstone: 'M12 3c3 4 6 7 6 11a6 6 0 0 1-12 0c0-4 3-7 6-11zM9.5 14.5a2.5 2.5 0 0 0 2.5 2.5', 'iron-crown': 'M3 18h18M4 18L3 8l5 4 4-7 4 7 5-4-1 10', 'lucky-coin': 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M12 7v10M14.5 9.5c0-1.6-5-1.6-5 0s5 1.4 5 3-5 1.6-5 0', warhorn: 'M3 9c6 0 10-2 14-5v16c-4-3-8-5-14-5zM3 9v6M17 8c2 1 3 2.5 3 4s-1 3-3 4', 'spiked-collar': 'M12 7a5 5 0 1 0 0 10a5 5 0 1 0 0-10M12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3', swiftboots: 'M8 3h5v9l7 3v4H6V12zM6 19h14M3 7h3M2 10h4', 'storm-totem': 'M13 2L5 13h6l-2 9 8-11h-6z', 'grave-lantern': 'M9 4h6M10 4V2h4v2M7 7h10l-1 12H8zM12 10c1.5 1.5 1.5 3.5 0 5-1.5-1.5-1.5-3.5 0-5z', 'phoenix-feather': 'M19 3C10 4 6 10 5 21M19 3c-1 6-5 10-11 12M14 6l-3 4M16 9l-4 3', 'healers-kit': 'M4 7h16v12H4zM9 7V5h6v2M12 10v6M9 13h6', 'giants-heart': 'M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.5A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z', 'scholars-lens': 'M10 3a7 7 0 1 0 0 14a7 7 0 1 0 0-14M15 15l6 6', 'merchants-ledger': 'M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11M9 8h6', 'gilded-purse': 'M8 7h8l3 4c1 5-1 9-7 9s-8-4-7-9zM9 7L7 3h10l-2 4M12 11v5' };
const relicIcon = id => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${RICON[id]}"/></svg>`;
const relicChip = id => `<button class="relic" data-relic-info="${id}" aria-label="${esc(RELICS[id].name)}: ${esc(RELICS[id].text)}">${relicIcon(id)}<span>${esc(RELICS[id].name)}</span></button>`;
function relicInfo(id) { const b = document.createElement('div'); b.className = 'box mid relicinfo'; b.setAttribute('role', 'dialog'); b.setAttribute('aria-label', RELICS[id].name); b.innerHTML = `${relicIcon(id)}<h2>${esc(RELICS[id].name)}</h2><p>${esc(RELICS[id].text)}</p><div class="row"><button class="btn go">Close</button></div>`; const wrap = document.createElement('div'); wrap.className = 'relicveil'; wrap.append(b); document.body.append(wrap); const shut = () => wrap.remove(); wrap.onclick = e => { if (e.target === wrap || e.target.closest('.btn')) shut(); }; $('.btn', b).focus({ preventScroll: true }); } // tap a relic to read what it does
document.addEventListener('click', e => { const r = e.target.closest('[data-relic-info]'); if (r) { e.stopPropagation(); relicInfo(r.dataset.relicInfo); } }, true);
const prem = () => bag.k.premium || 0;
function draftIntro() {
  const t = stats(), top = Math.min(Draft.TOP, t.best + 1), lv = Math.min(opt.asc || 0, top), claimed = store.get('feats', {}), title = Draft.title(t.best), legends = Draft.LEGENDS9;
  const ascRows = Draft.ASC.slice(1, lv + 1).map((x, i) => `<li><b>${i + 1}</b>${esc(x)}</li>`).join('');
  app.innerHTML = `<div class="page draftpage intro"><header><h2>Draft Mode</h2><button class="btn" id="back">Back</button></header>
  <section class="dhero"><div>${title ? `<p class="champtitle">${esc(title)}</p>` : ''}<p class="lede">Pick a relic, then draft ${Draft.START} cards from your collection, one from each set of three. Then fight your way up the valley to Vhar, the Hollow Wyrm.</p>
  <ul class="drules"><li>${icon('fight')}<span><b>Battles</b> Win to add a card to your deck. Your hero keeps their wounds, and heals after each win.</span></li><li>${icon('elite')}<span><b>Elite battles</b> Harder foes. Win two better cards and a relic.</span></li><li>${icon('camp')}<span><b>Camps</b> Rest to heal, or cut a card you no longer want.</span></li><li>${icon('treasure')}<span><b>Treasure</b> Choose an epic or legendary card.</span></li></ul>
  <p class="lede">One loss ends the run. Your card upgrades still apply, and your deck reshuffles when it runs out.</p>
  <div class="ascpick"><div class="asctop"><b>Ascension</b><div class="seg" role="radiogroup" aria-label="Ascension level">${Array.from({ length: Draft.TOP + 1 }, (_, i) => `<button role="radio" aria-checked="${i === lv}" data-asc="${i}" ${i > top ? 'disabled aria-label="Ascension ' + i + ', locked"' : `aria-label="${i ? 'Ascension ' + i : 'Normal'}"`}>${i > top ? '<i class="padlock"></i>' : i}</button>`).join('')}</div></div>
  <p class="asctext">${lv ? `Ascension ${lv}. Everything below applies, and the prizes are ${Math.round(lv * 25)}% bigger, with ${1 + Math.floor(lv / 3)} Premium pack${lv >= 3 ? 's' : ''} for beating the boss.` : top ? 'The standard climb. Beat the boss to unlock the next level.' : 'Beat the boss to unlock Ascension 1. Tougher fights, bigger prizes.'}</p>${ascRows ? `<ol class="ascrules">${ascRows}</ol>` : ''}</div>
  <p class="lede"><b>Prizes:</b> a pack for every two wins, one more for each elite you beat, and two more for beating the boss. Beating the boss also wins a Premium pack and a legendary you can only get here.</p>
  <button class="btn go big" id="begin">Start a run${lv ? ` on Ascension ${lv}` : ''}</button></div><img src="art/cut-vhar-the-hollow-wyrm.webp" alt=""></section>
  <section class="dsec"><h3>Legendaries of the draft <small>${legends.filter(i => found[i]).length} of 6</small></h3><p class="lede">Beat the boss to win one you don't have yet. You can only find them here.</p><div class="legrow">${legends.map(id => found[id] ? `<div class="leg">${card(CARDS[id], mineCard(id))}</div>` : `<div class="leg locked" aria-label="Not won yet"><div class="cardback"></div><small>${HOUSES[CARDS[id].house].n}</small></div>`).join('')}</div>
  ${t.bosses ? `<label class="champtoggle"><input type="checkbox" id="champ" ${opt.champ !== false ? 'checked' : ''}> <span><b>Champion frames</b> Your cards in battle wear gilded frames, earned by beating the boss.</span></label>` : '<p class="lede dim">Beat the boss to earn Champion frames for your cards, and a title.</p>'}</section>
  <section class="dsec"><h3>Milestones <small>${Draft.FEATS.filter(f => claimed[f.id]).length} of ${Draft.FEATS.length}</small></h3><ol class="feats">${Draft.FEATS.map(f => { const [a, b] = f.of(t), ok = claimed[f.id]; return `<li class="${ok ? 'got' : ''}"><div><b>${esc(f.name)}</b><span>${esc(f.goal)}</span>${ok ? '' : `<i class="bar"><i style="width:${Math.min(100, a / b * 100)}%"></i></i>`}</div><em>${ok ? 'Done' : [f.n ? `${f.n} pack${f.n > 1 ? 's' : ''}` : '', f.prem ? `${f.prem} Premium` : ''].filter(Boolean).join(' + ')}</em></li>`; }).join('')}</ol></section></div>`;
  app.onclick = e => { const a = e.target.closest('[data-asc]'); if (a && !a.disabled) { opt.asc = +a.dataset.asc; saveOpt(); draftIntro(); } else if (e.target.id === 'back') home(); else if (e.target.id === 'begin') { RUN = Draft.begin(Math.floor(Math.random() * 2 ** 31), lv); saveRun(); draft(); } };
  const c = $('#champ'); if (c) c.onchange = () => { opt.champ = c.checked; saveOpt(); champ(); };
}
function draftMap() {
  const open = RUN.over || RUN.offer || RUN.relicOffer ? [] : Draft.next(RUN), here = RUN.at, was = (y, x) => RUN.done.some(([a, b]) => a === y && b === x);
  const nodeHtml = n => { const st = here && here.y === n.y && here.x === n.x ? 'here' : open.includes(n) ? 'open' : was(n.y, n.x) ? 'done' : n.y < (here ? here.y : 0) ? 'past' : 'shut', foe = n.hero ? nameOf(n.hero) : ''; return `<button class="node k-${n.kind} ${st}" data-y="${n.y}" data-x="${n.x}" ${st === 'open' ? '' : 'tabindex="-1"'} aria-label="${NODE[n.kind]}${foe ? ' against ' + esc(foe) : ''}, ${st === 'open' ? 'you can go here' : st === 'here' ? 'you are here' : st === 'done' ? 'done' : 'not reachable'}">${n.kind === 'boss' ? `<i class="face2">${pic(CARDS[n.hero], '', 14)}</i>` : icon(n.kind)}<small>${n.kind === 'boss' ? esc(foe) : NODE[n.kind]}</small></button>`; };
  app.innerHTML = `<div class="page draftpage"><header><h2>Draft Mode</h2><button class="btn" id="leave">Abandon run</button></header>
  <div class="runbar"><span class="hpb" style="--hp:${RUN.hp / RUN.max * 100}"><b>${RUN.hp}</b> of ${RUN.max} health</span>${RUN.asc ? `<span class="ascb">Ascension ${RUN.asc}</span>` : ''}<button class="btn" id="mydeck">Your deck: ${RUN.deck.length} cards</button><span class="tally2"><b>${RUN.wins}</b> win${RUN.wins === 1 ? '' : 's'}, ${earned()}</span></div>${RUN.relics.length ? `<div class="relics" aria-label="Your relics">${RUN.relics.map(relicChip).join('')}</div>` : ''}
  <p class="said" role="status">${RUN.over ? '' : RUN.relicOffer ? 'Choose a relic.' : RUN.offer ? 'Pick a card.' : open.length ? (open.length > 1 ? 'Choose your path. You can reach anywhere that glows.' : 'Onward. One path ahead.') : ''}</p>
  <div class="map"><svg class="paths" aria-hidden="true"></svg>${RUN.map.slice().reverse().map(row => `<div class="mrow ${row.length === 1 ? 'one' : ''}">${row.map(nodeHtml).join('')}</div>`).join('')}</div></div>`;
  requestAnimationFrame(paths); const tgt = $('.node.open') || $('.node.here'); if (tgt) tgt.scrollIntoView({ block: 'center' });
  app.onclick = e => { const b = e.target.closest('.node'); if (b && b.classList.contains('open')) visit(Draft.node(RUN, +b.dataset.y, +b.dataset.x)); else if (e.target.id === 'mydeck') deckBox(); else if (e.target.id === 'leave') leaveBox(); };
}
function paths() { // the roads between places: gold where you have walked, bright where you can go next
  const m = $('.map'), svg = $('.map .paths'); if (!m || !svg || !RUN) return; const box = m.getBoundingClientRect(), at = (y, x) => { const e = $(`.node[data-y="${y}"][data-x="${x}"]`); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2 - box.left, r.top + r.height / 2 - box.top]; };
  svg.setAttribute('viewBox', `0 0 ${box.width} ${box.height}`); let out = '';
  for (const row of RUN.map) for (const n of row) { const to = n.y >= Draft.ROWS - 2 ? RUN.map[Draft.ROWS - 1] : (RUN.map[n.y + 1] || []).filter(q => Math.abs(q.x - n.x) <= 1); for (const q of to) { const a = at(n.y, n.x), b = at(q.y, q.x); if (!a || !b) continue; const i = RUN.done.findIndex(([y, x]) => y === n.y && x === n.x), walked = i >= 0 && RUN.done[i + 1] && RUN.done[i + 1][0] === q.y && RUN.done[i + 1][1] === q.x, next2 = RUN.at && RUN.at.y === n.y && RUN.at.x === n.x && !RUN.offer && !RUN.over; out += `<path class="${walked ? 'walked' : next2 ? 'next' : ''}" d="M${a[0]} ${a[1]} L${b[0]} ${b[1]}"/>`; } }
  svg.innerHTML = out;
}
function visit(n) {
  if (n.kind === 'camp') return campBox(n);
  if (n.kind === 'treasure') { Draft.go(RUN, found, n); saveRun(); snd('gold', { vol: .7 }); draftMap(); return draftPick(); }
  foeBox(n);
}
function foeBox(n) {
  const boss = n.kind === 'boss', d = n.foe ? DECKS[n.foe] : null, word = ['Learner', 'Fighter', 'Warlord'][n.level];
  over.innerHTML = `<div class="box mid foebox ${n.kind}" role="dialog" aria-label="${NODE[n.kind]}"><h2>${boss ? 'The boss' : NODE[n.kind]}</h2><div class="quote"><img src="art/cut-${n.hero}.webp" alt=""><p><b>${esc(nameOf(n.hero))}</b>${d ? esc(d.name) + '. ' : 'The last battle. '}${word}.<small>Their hero has ${n.hp} health. Yours has ${RUN.hp}.</small></p></div><div class="row"><button class="btn go big" id="fight">Fight</button>${RUN.fighting ? '' : '<button class="btn" id="nope">Not this one</button>'}</div></div>`;
  $('#fight').onclick = () => { if (!RUN.fighting) { Draft.go(RUN, found, n); RUN.fighting = true; saveRun(); } start({ draft: n }); };
  if ($('#nope')) $('#nope').onclick = () => { over.innerHTML = ''; }; $('#fight').focus({ preventScroll: true });
}
function campBox(n) {
  const can = RUN.deck.length > Draft.SMALLEST, heal = Math.min(Draft.MAXHP, RUN.hp + Draft.REST) - RUN.hp;
  over.innerHTML = `<div class="box mid campbox" role="dialog" aria-label="Camp"><h2>Camp</h2><p>A fire, a hot meal and a quiet night. Rest up, or trim your deck.</p><div class="choices"><button class="pickone" id="rest">${icon('camp')}<b>Rest</b><span>${heal ? `+${heal} health, up to ${RUN.hp + heal}` : 'You are already at full health'}</span></button><button class="pickone" id="cut" ${can ? '' : 'disabled'}>${icon('fight')}<b>Cut a card</b><span>${can ? 'Take one card out of your deck' : `Your deck can't go below ${Draft.SMALLEST} cards`}</span></button></div><div class="row"><button class="btn" id="nope">Not this one</button></div></div>`;
  $('#rest').onclick = () => { Draft.go(RUN, found, n); Draft.rest(RUN); saveRun(); snd('potion', { vol: .7 }); draftMap(); };
  $('#cut').onclick = () => { if (!can) return; Draft.go(RUN, found, n); RUN.cutting = true; saveRun(); deckBox(true); };
  $('#nope').onclick = () => { over.innerHTML = ''; };
}
function deckBox(cutting) {
  over.innerHTML = `<div class="box deckbox" role="dialog" aria-label="${cutting ? 'Cut a card' : 'Your deck'}"><h2>${cutting ? 'Cut a card' : 'Your deck'}</h2><p>${cutting ? 'Pick a card to cut.' : `${RUN.deck.length} cards. They are shuffled again whenever the deck runs out.`}</p><div class="grid">${runDeckCards().map((id, i) => card(CARDS[id], mineCard(id), '', cutting ? `data-cut="${id}"` : '')).join('')}</div><div class="row">${cutting ? '' : '<button class="btn go" id="nope">Close</button>'}</div></div>`;
  over.querySelector('.deckbox').onclick = e => { const c = e.target.closest('[data-cut]'); if (c && cutting) { Draft.cut(RUN, c.dataset.cut); RUN.cutting = false; saveRun(); snd('no', { vol: .6 }); draftMap(); } else if (!cutting && e.target.closest('.card')) { const k = e.target.closest('.card'); show(k.dataset.id, k); } else if (e.target.id === 'nope') over.innerHTML = ''; };
}
function draftPick() {
  const how = RUN.how, first = how === 'start', n = RUN.deck.length + 1;
  const title = first ? 'Build your deck' : how === 'treasure' ? 'Treasure' : how === 'elite' ? 'Spoils of an elite' : 'Spoils of battle';
  const sub = first ? `Card ${n} of ${Draft.START}. Choose one.` : how === 'treasure' ? 'Treasure! Pick an epic or legendary card.' : how === 'elite' ? `Choose a card for your deck${RUN.more ? ', then one more' : ''}.` : 'Pick a card for your deck.';
  over.innerHTML = `<div class="box pickbox" role="dialog" aria-label="${title}"><h2>${title}</h2><p>${sub}</p><div class="three">${RUN.offer.map(id => `<div class="slot">${card(CARDS[id], mineCard(id), '', `data-take="${id}"`)}<u>${['', 'Common', 'Rare', 'Epic', 'Legendary'][CARDS[id].rarity]}${RUN.deck.includes(id) ? `, you have ${RUN.deck.filter(i => i === id).length}` : ''}</u></div>`).join('')}</div>${first ? `<div class="meter" aria-hidden="true"><i style="width:${(n - 1) / Draft.START * 100}%"></i></div>` : ''}<div class="row">${first ? '' : '<button class="btn" id="skip">Take nothing</button>'}<button class="btn" id="mydeck2">Your deck (${RUN.deck.length})</button></div></div>`;
  if (!calm.matches && opt.speed >= .2) $$('.pickbox .slot').forEach((e, k) => e.animate([{ transform: 'translateY(24px) scale(.9)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260 * opt.speed, delay: k * 60 * opt.speed, easing: 'cubic-bezier(.16,.84,.3,1)', fill: 'backwards' }));
  over.querySelector('.pickbox').onclick = async e => {
    const t = e.target.closest('[data-take]');
    if (t) { if (busy2) return; busy2 = true; const id = t.dataset.take; snd('flip', { vol: .8 }); if (!calm.matches && opt.speed >= .2) { $$('.pickbox .slot').forEach(s => { if (!s.contains(t)) s.animate([{ opacity: 1 }, { opacity: .15, transform: 'scale(.94)' }], { duration: 200 * opt.speed, fill: 'forwards' }); }); await t.animate([{ transform: 'none' }, { transform: 'scale(1.08)', filter: 'brightness(1.3)', offset: .4 }, { transform: 'translateY(40px) scale(.6)', opacity: 0 }], { duration: 380 * opt.speed, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'forwards' }).finished; } busy2 = false; take(id); }
    else if (e.target.id === 'skip') take(null); else if (e.target.id === 'mydeck2') { over.innerHTML = ''; deckBox(); $('#nope').onclick = () => draftPick(); }
  };
}
let busy2 = false;
function take(id) { Draft.choose(RUN, found, id); saveRun(); if (RUN.offer) draftPick(); else { over.innerHTML = ''; draftMap(); if (RUN.relicOffer) relicPick(); } } // after an elite's cards comes its relic
function leaveBox() {
  over.innerHTML = `<div class="box mid" role="dialog" aria-label="Leave the run"><h2>Abandon this run?</h2><p>Your run is saved. Pick it up from the menu whenever you like. Or end it now and keep the ${earned()}.</p><div class="row"><button class="btn go big" id="later">Come back later</button><button class="btn" id="end">End the run</button></div></div>`;
  $('#later').onclick = home; $('#end').onclick = () => { if ($('#end').dataset.sure) { RUN.over = true; RUN.quit = true; saveRun(); draftEnd(); } else { $('#end').dataset.sure = 1; $('#end').textContent = 'Tap again to end it'; } };
}
function relicPick() {
  const first = !RUN.deck.length;
  over.innerHTML = `<div class="box pickbox relicbox" role="dialog" aria-label="Choose a relic"><h2>${first ? 'Choose a relic' : 'A relic for the road'}</h2><p>${first ? 'Yours for the whole run.' : 'Elite spoils. Yours for the rest of the run.'}</p><div class="relics3">${RUN.relicOffer.map(id => `<button class="relicpick" data-relic="${id}">${relicIcon(id)}<b>${esc(RELICS[id].name)}</b><span>${esc(RELICS[id].text)}</span></button>`).join('')}</div>${first ? '' : '<div class="row"><button class="btn" id="skip">Take nothing</button></div>'}</div>`;
  if (!calm.matches && opt.speed >= .2) $$('.relicpick').forEach((e, k) => e.animate([{ transform: 'translateY(24px) scale(.9)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 280 * opt.speed, delay: k * 70 * opt.speed, easing: 'cubic-bezier(.16,.84,.3,1)', fill: 'backwards' }));
  over.querySelector('.relicbox').onclick = e => { const b = e.target.closest('[data-relic]'); if (b || e.target.id === 'skip') { snd(b ? 'gold' : 'no', { vol: .7 }); Draft.takeRelic(RUN, found, b ? b.dataset.relic : null); feats(); saveRun(); over.innerHTML = ''; draftMap(); if (RUN.offer) draftPick(); } };
}
// milestones: pay out any newly met ones, and say so
function feats(extra) {
  const t = { ...stats(), ...extra }; if (RUN) { t.deep = Math.max(t.deep, RUN.deep || 0); t.most = Math.max(t.most, RUN.most || 0); } store.set('draftStats', t);
  const claimed = store.get('feats', {}), got = Draft.newFeats(t, claimed); if (!got.length) return [];
  for (const f of got) { claimed[f.id] = true; bag.n += f.n || 0; bag.won += f.n || 0; if (f.prem) bag.k.premium = prem() + f.prem; }
  store.set('feats', claimed); saveBag();
  const box = document.createElement('div'); box.className = 'featpop'; box.setAttribute('role', 'status'); box.innerHTML = got.map(f => `<p><b>Milestone: ${esc(f.name)}</b>${[f.n ? `${f.n} pack${f.n > 1 ? 's' : ''}` : '', f.prem ? `${f.prem} Premium pack${f.prem > 1 ? 's' : ''}` : ''].filter(Boolean).join(' and ')} added to your bag</p>`).join('');
  document.body.append(box); snd('gold', { vol: .8 }); setTimeout(() => box.classList.add('go'), 4200); setTimeout(() => box.remove(), 5000); return got;
}
function draftEnd() { // the run is over: hand out the prizes, unlock the next ascension, remember it all, and clear it
  const n = Draft.packs(RUN), pr = Draft.premium(RUN), w = RUN.wins, boss = RUN.boss, asc = RUN.asc || 0, best = store.get('draftBest', null), t = stats();
  let legend = RUN.legend || null, unlocked = false;
  if (!RUN.paid) {
    RUN.paid = true; bag.n += n; bag.won += n; if (pr) bag.k.premium = prem() + pr;
    if (boss) { legend = Draft.nextLegend(found, RUN.seed); if (legend) { found[legend] = 1; RUN.legend = legend; } unlocked = asc >= t.best + 1 && asc < Draft.TOP; t.bosses++; t.best = Math.max(t.best, asc); if (RUN.deck.length <= 12) t.lean = (t.lean || 0) + 1; if (!RUN.rested) t.norest = (t.norest || 0) + 1; t.legends = Draft.LEGENDS9.filter(i => found[i]).length; if (unlocked) opt.asc = asc + 1; saveOpt(); }
    saveBag(); store.set('draftStats', t); if (!best || w > best.wins || (boss && !best.boss)) store.set('draftBest', { wins: w, boss });
  }
  RUN = null; store.set('draft', null); feats(); champ();
  const prizes = [n ? `${n === 1 ? 'a pack' : n + ' packs'}` : '', pr ? `${pr === 1 ? 'a Premium pack' : pr + ' Premium packs'}` : ''].filter(Boolean).join(' and ');
  over.innerHTML = `<div class="box mid result runend ${boss ? 'won' : ''}" role="dialog" aria-label="The run is over"><h2>${boss ? 'The wyrm is beaten' : 'The run is over'}</h2><p>${boss ? `You climbed the whole valley${asc ? ` on Ascension ${asc}` : ''}.` : `You won ${w} battle${w === 1 ? '' : 's'}.`}${best && !boss && w > best.wins ? ' Your best run yet.' : ''}${unlocked ? ` <b>Ascension ${asc + 1} is now open.</b>` : ''}</p>${legend ? `<div class="legwin"><div>${card(CARDS[legend], mineCard(legend))}</div><p><b>${esc(CARDS[legend].name)}</b> joins your collection. Only the draft gives this card.</p></div>` : ''}${prizes ? `<button class="prize" id="prize"><img src="art/pack-${pr ? 'premium' : 'monster'}.webp" alt=""><span><b>You won ${prizes}</b>Choose which kind to open.<em>Open ${n + pr === 1 ? 'it' : 'them'} now</em></span></button>` : '<p>Two wins earns you a pack.</p>'}<div class="row"><button class="btn go big" id="again">New run</button><button class="btn" id="tostart">Main menu</button></div></div>`;
  if (legend && !calm.matches && opt.speed >= .2) { const c = $('.legwin .card'); c.animate([{ transform: 'rotateY(90deg) scale(.6)', filter: 'brightness(3)' }, { transform: 'none', filter: 'none' }], { duration: 700 * opt.speed, easing: 'cubic-bezier(.2,.8,.3,1)' }); snd('legend', { vol: .9 }); }
  $('#again').onclick = () => { over.innerHTML = ''; draftIntro(); }; $('#tostart').onclick = home; if ($('#prize')) $('#prize').onclick = () => packs();
}
// after a draft battle: a win heals and offers a card, a loss ends the run unless a Phoenix Feather burns instead
function draftAfter(won) {
  RUN.fighting = false; const t = stats();
  if (won) { Draft.won(RUN, found, G.p[0].hp); t.wins++; if (M.draft.kind === 'elite') t.elites++; store.set('draftStats', t); } else M.saved = !Draft.lost(RUN);
  saveRun(); if (won) feats();
}
function relicPop(id, f) { const h = $(`.hero[data-f="${f}"]`) || $(".hero"); if (!h) return; const r = h.getBoundingClientRect(), b = document.createElement('div'); b.className = 'relicpop'; b.innerHTML = `${relicIcon(id)}<span>${esc(RELICS[id].name)}</span>`; b.style.left = r.left + r.width / 2 + 'px'; b.style.top = (f ? r.bottom + 8 : r.top - 44) + 'px'; fxl.append(b); setTimeout(() => b.remove(), 1700 * Math.max(.3, opt.speed)); }
const champ = () => document.body.classList.toggle('champ', stats().bosses > 0 && opt.champ !== false); // gilded frames, once earned

// ---------- the story: a road of chapters, scenes between them, and the people you meet
const tale = () => Object.assign({ done: 0, end: '' }, store.get('story', {}));
const COVER = ['b04', 'b13', 'b21', 'a30', 'b41', 'b57', 'b61']; // the panel on the front of each chapter
function story() {
  screen = 'story'; run++; G = null; over.innerHTML = fxl.innerHTML = ''; hide(); const t = tale(), got = Story.earned(t), cards = [...Story.REWARDS.flatMap((a, i) => a.map(id => [id, `Beat chapter ${i + 1}`])), ...Object.entries(Story.ENDINGS).map(([k, id]) => [id, `Ending: ${Story.CHAPTERS[6].choice[k].label}`])];
  app.innerHTML = `<div class="page storypage"><header><h2>The Long Dark</h2><button class="btn" id="cast">Characters</button><button class="btn" id="back">Back</button></header><p class="lede">${esc(Story.WORLD)}</p><div class="pickdeck"><label for="sdeck">Your deck for the story</label><select id="sdeck">${[...Object.keys(DECKS), ...ready()].map(k => `<option value="${k}" ${opt.deck === k ? 'selected' : ''}>${esc(deckOf(k).name)}</option>`).join('')}</select></div>
  <ol class="road">${Story.CHAPTERS.map((c, i) => { const st = i < t.done ? 'done' : i === t.done ? 'now' : 'shut'; return `<li><button class="chap ${st}" data-ch="${i}" ${st === 'shut' ? 'disabled' : ''} ><img src="${inkOf(COVER[i])}" alt=""><span><small>Chapter ${i + 1}${st === 'done' ? ', complete' : ''}</small><b>${st === 'shut' ? 'Not yet' : esc(c.name)}</b><em>${st === 'shut' ? 'Locked' : 'Against ' + esc(nameOf(c.foe.hero))}</em><i>${st === 'done' ? 'Story cards unlocked' : i === 6 ? 'Unlocks 3 story cards' : 'Unlocks 2 story cards'}</i></span></button></li>`; }).join('')}</ol>
  <h3 class="tally">${got.length} of ${cards.length} story cards</h3><p class="lede">Story exclusives. Clear a chapter to unlock its two cards, and pick an ending for one more. Then add them to any deck in the Deck Builder.</p><div class="grid storycards">${cards.map(([id, how]) => `<div class="slot ${got.includes(id) ? '' : 'lost'}">${card(CARDS[id])}<u>${got.includes(id) ? 'Unlocked' : how}</u></div>`).join('')}</div></div>`;
  app.onclick = e => { const c = e.target.closest('[data-ch]'); if (c && !c.disabled) { const i = +c.dataset.ch; scene('before' + i, () => start({ story: i })); } else if (e.target.id === 'back') home(); else if (e.target.id === 'cast') cast(); };
  $('#sdeck').onchange = e => { opt.deck = e.target.value; saveOpt(); };
}
// ---------- the manga reader. Pages come from manga.js, words from story.js; each press shows the next panel
const inkOf = n => `art/ink-${n}.webp`;
const linesOf = key => { const m = key.match(/(before|after|end)(.)/); return m[1] === 'end' ? Story.CHAPTERS[6].choice[m[2]].say : Story.CHAPTERS[m[2]][m[1]]; };
// The outline of a speech bubble, w by h, with its tail reaching towards (tx, ty) measured from the middle
function outline(kind, w, h, tail) {
  const a = w / 2, b = h / 2, N = 120, pt = []; let seed = 5; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  if (kind === 'told') return `M${-a} ${-b}H${a}V${b}H${-a}Z`;
  const jag = kind === 'shout' || kind === 'roar', n = kind === 'roar' ? 3.4 : 2.7, t = tail && Math.atan2(tail[1] / b, tail[0] / a);
  const edge = q => { const c = Math.cos(q), s = Math.sin(q), r = (Math.abs(c) ** n + Math.abs(s) ** n) ** (-1 / n); return [c * r * a, s * r * b]; };
  for (let i = 0; i < N; i++) { const q = i / N * 2 * Math.PI, e = edge(q); let d = tail ? Math.abs(Math.atan2(Math.sin(q - t), Math.cos(q - t))) : 9; if (d < .15) { if (!pt.tip) { pt.tip = 1; pt.push(tail); } continue; } const k = jag && i % 4 === 0 ? 1 + (6 + rnd() * 9) / Math.hypot(...e) : 1; if (!jag || i % 2 === 0) pt.push([e[0] * k, e[1] * k]); }
  return 'M' + pt.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L') + 'Z';
}
let SC = null; // the pages being read
function scene(key, done) {
  screen = 'scene'; run++; hide(); const lines = linesOf(key), pages = Manga.PAGES[key].map(p => ({ dark: p.dark, q: Manga.layout(p) })), m = key.match(/\d/), ch = Story.CHAPTERS[m ? +m[0] : 6], num = m ? +m[0] + 1 : 7, F = Manga.FIGURES;
  const says = (q, [i, x, y, w, k]) => { const [who, t] = lines[i], kind = who === '-' ? 'told' : who === 'vhar-the-hollow-wyrm' ? 'roar' : k === 'b' ? 'shout' : 'talk'; return `<div class="bub ${kind} ${t.length > 85 ? 'long' : ''}" data-i="${i}" data-x="${x}" data-y="${y}" data-who="${who}" style="--w:${w}"><svg aria-hidden="true"><path/></svg><p>${who === '-' ? '' : `<b class="sr">${esc(nameOf(who))}: </b>`}${esc(t)}</p></div>`; };
  const poly = (c, g) => `polygon(${c.map(([x, y], i) => `calc(${x.toFixed(2)}% ${i === 1 || i === 2 ? '-' : '+'} ${g}px) calc(${y.toFixed(2)}% ${i > 1 ? '-' : '+'} ${g}px)`).join(',')})`;
  app.onclick = null; app.innerHTML = `<div class="manga"><header><p><small>Chapter ${num}</small><b>${esc(ch.name)}</b></p><button class="btn" id="skip">Skip</button><button class="btn go" id="next">Continue</button></header><div class="desk" id="desk"><div class="spread n${pages.length}">${pages.map(p => `<section class="pg ${p.dark ? 'dark' : ''}">${p.q.map(q => `<div class="pn ${q.w * 1 > q.h * Manga.RATIO * 1.2 ? 'wide' : ''}" data-n="${q.n}" style="left:${q.x}%;top:${q.y}%;width:${q.w}%;height:${q.h}%;--ar:${(q.w / q.h / Manga.RATIO).toFixed(3)}"><div class="edge" style="clip-path:${poly(q.shape, 0)}"><img src="${inkOf(q.n)}" alt="" style="clip-path:${poly(q.shape, 2.5)}"></div>${(q.sfx || []).map(([t, x, y, z, r]) => `<i class="sfx" aria-hidden="true" style="left:${x}%;top:${y}%;--z:${z};rotate:${r}deg">${t}</i>`).join('')}${q.say.map(l => says(q, l)).join('')}</div>`).join('')}</section>`).join('')}</div></div><p class="sr" id="words" aria-live="polite"></p></div>`;
  const all = pages.flatMap(p => p.q), el = q => $(`[data-n="${q.n}"]`), desk = $('#desk');
  // a beat is one line of talk, with its panel; a panel with nobody talking arrives with the one before it
  const beats = []; all.forEach(q => { if (!q.say.length) beats[beats.length - 1].also = q; q.say.forEach(l => beats.push({ q, l })); });
  // where a speaker's head is, as a share of the panel
  const head = (q, who) => { const f = q.who.find(w => F[w[0]][4] === who); return f ? [f[1], f[2] + f[3] * .2, f[3]] : null; };
  const fit = () => { // place every bubble, keep it on the page, and point its tail at whoever is talking
    all.forEach(q => { const p = el(q); if (!p) return; const im = $('.edge', p).getBoundingClientRect(); $$('.bub', p).forEach(b => {
      b.style.width = ''; const rg = document.createRange(); rg.selectNodeContents(b.lastChild.lastChild); const cs = getComputedStyle(b), rs = [...rg.getClientRects()], now = b.getBoundingClientRect().width / b.offsetWidth || 1; /* it may be part-way through popping up */ if (rs.length) b.style.width = Math.ceil((Math.max(...rs.map(z => z.right)) - Math.min(...rs.map(z => z.left))) / now + parseFloat(cs.paddingLeft) * 2 + 3) + 'px'; const flow = cs.position === 'relative', w = b.offsetWidth, h = b.offsetHeight, pg = p.parentNode.getBoundingClientRect(); let cx, cy;
      if (flow) { const r = b.getBoundingClientRect(); cx = b.offsetLeft + w / 2; cy = b.offsetTop + h / 2; } else { const px = p.getBoundingClientRect(), m = 7, lo = pg.left - px.left + m + w / 2, hi = pg.right - px.left - m - w / 2, top = pg.top - px.top + m + h / 2, bot = pg.bottom - px.top - m - h / 2; cx = Math.max(lo, Math.min(hi, b.dataset.x / 100 * im.width)); cy = Math.max(top, Math.min(bot, b.dataset.y / 100 * im.height)); b.style.left = cx - w / 2 + 'px'; b.style.top = cy - h / 2 + 'px'; }
      const hd = head(q, b.dataset.who); let tail = null;
      if (hd) { const dx = hd[0] * im.width - cx, dy = hd[1] * im.height - cy, ax = w / 2, by = h / 2, e = 1 / Math.max(Math.abs(dx) / ax, Math.abs(dy) / by), L = Math.hypot(dx, dy), edge = L * e, reach = Math.min(L - hd[2] * im.height * .55, edge + Math.min(34, im.width * .09)); if (e < 1) { const k = Math.max(reach, edge + 12) / L; tail = [dx * k, dy * k]; } }
      const s = $('svg', b); s.setAttribute('viewBox', `${-w / 2} ${-h / 2} ${w} ${h}`); $('path', s).setAttribute('d', outline([...b.classList][1], w - 4, h - 4, tail));
    }); });
  };
  let i = -1; const last = () => i >= beats.length - 1;
  const show1 = () => {
    const { q, l, also } = beats[i], p = el(q), b = $(`.bub[data-i="${l[0]}"]`, p); p.classList.add('in'); b.classList.add('in'); if (also) el(also).classList.add('in', 'late'); fit(); /* on a phone a panel has no size until it is shown */ const [who, t] = lines[l[0]]; $('#words').textContent = (who === '-' ? '' : nameOf(who) + ': ') + t;
    if (last()) $('#next').textContent = key.startsWith('before') ? 'To battle' : 'Carry on';
    const dr = desk.getBoundingClientRect(), r = p.getBoundingClientRect(), e = also ? el(also).getBoundingClientRect() : r, bot = Math.max(e.bottom, r.bottom); if (i && (bot > dr.bottom - 8 || r.top < dr.top)) desk.scrollBy({ top: Math.min(r.top - dr.top - 14, Math.max(bot - dr.bottom + 20, r.top - dr.top - 14)), behavior: calm.matches ? 'auto' : 'smooth' });
  };
  const step = () => { if (last()) end(); else { i++; show1(); } }, end = () => { removeEventListener('resize', fit); SC = null; done(); };
  SC = { step, fit, key, get i() { return i; }, n: beats.length }; addEventListener('resize', fit); fit(); document.fonts && document.fonts.ready.then(() => { if (SC && SC.fit === fit) fit(); }); i = 0; show1();
  desk.onclick = step; $('#next').onclick = step; $('#skip').onclick = end; $('#next').focus({ preventScroll: true });
  const nextKey = key.startsWith('before') ? key.replace('before', 'after') : null; if (nextKey) Manga.PAGES[nextKey].forEach(p => p.p.forEach(q => { new Image().src = inkOf(q.n); })); // have the next pages ready
}
const after = i => { const ch = Story.CHAPTERS[i]; run++; G = null; over.innerHTML = fxl.innerHTML = ''; scene('after' + i, () => ch.choice ? ending(ch) : reward(Story.REWARDS[i], story)); };
// The cards a chapter unlocks, shown once its pages have been read
function reward(ids, next, label = 'Carry on') {
  ahead(ids); const one = ids.length === 1; over.innerHTML = `<div class="box mid unlocked" role="dialog" aria-label="Story cards"><h2>${one ? 'A story card' : ['', '', 'Two', 'Three'][ids.length] + ' story cards'}</h2><p>${one ? 'It is' : 'They are'} yours to keep. No pack has ${one ? 'it' : 'them'}, and neither does any ready-made deck.</p><div class="pair">${ids.map(i => card(CARDS[i])).join('')}</div><div class="row"><button class="btn go big" id="nextc">${label}</button></div></div>`;
  snd('holy'); $('#nextc').onclick = () => { over.innerHTML = ''; next(); }; $('#nextc').focus({ preventScroll: true });
}
const unlock = () => Story.earned(tale()).forEach(i => { found[i] = Packs.cap(i); }); unlock(); // also for anyone who had finished chapters before story cards existed
function ending(ch) {
  const c = ch.choice; story(); over.innerHTML = `<div class="box mid" role="dialog" aria-label="Your choice"><h2>The last ember</h2><p>${esc(c.ask)}</p><div class="row"><button class="btn go big" id="ca">${esc(c.a.label)}</button><button class="btn go big" id="cb">${esc(c.b.label)}</button></div><p class="dim">Each ending has its own card. You can come back for the other.</p></div>`;
  for (const k of ['a', 'b']) $('#c' + k).onclick = () => { over.innerHTML = ''; const t = tale(); t.end = k; t.ends = { ...t.ends, [k]: 1 }; store.set('story', t); unlock(); saveBag(); scene('end' + k, () => { app.innerHTML = ''; reward([...Story.REWARDS[6], Story.ENDINGS[k]], () => { over.innerHTML = `<div class="box mid" role="dialog" aria-label="The end"><h2>The end</h2><p>Every character's secret is now on their page. ${Story.earned(tale()).length < 16 ? 'There is another ending, with a card of its own, if you would like to choose differently.' : 'You have seen both endings and found every story card.'}</p><div class="row"><button class="btn go big" id="cast2">Meet the characters</button><button class="btn" id="leave">Main menu</button></div></div>`; $('#cast2').onclick = () => cast(); $('#leave').onclick = home; }); }); };
}
function cast(id) {
  screen = 'cast'; run++; G = null; over.innerHTML = fxl.innerHTML = ''; hide(); const t = tale(), beat = h => { const i = Story.CHAPTERS.findIndex(c => c.foe.hero === h); return i < 0 ? t.done >= Story.CHAPTERS.length : t.done > i; }; id = id || 'ruska-two-knives'; const L = Story.LEGENDS[id], d = CARDS[id], vs = Story.CHAPTERS.some(c => c.foe.hero === id);
  app.innerHTML = `<div class="page castpage"><header><h2>Characters</h2><button class="btn" id="back">Back</button></header><section class="bio" style="--h:${HOUSES[d.house].c}"><div class="stand"><img src="art/${id}.webp" alt="${esc(nameOf(id))}"></div><div><h1>${esc(nameOf(id))}</h1><p class="role">${esc(L.title)}</p><blockquote>“${esc(L.quote)}”</blockquote><p>${esc(L.bio)}</p><div class="secret ${beat(id) ? '' : 'locked'}"><b>What they won't tell you</b><p>${beat(id) ? esc(L.secret) : vs ? `Beat ${esc(nameOf(id))} in the story to find out.` : 'Finish the story to find out.'}</p></div></div></section><div class="faces">${Story.CAST.filter(k => has(k)).map(k => `<button data-who="${k}" aria-pressed="${k === id}"><img src="art/${k}.webp" alt=""><span>${esc(nameOf(k))}</span></button>`).join('')}</div></div>`;
  app.onclick = e => { const w = e.target.closest('[data-who]'); if (w) { cast(w.dataset.who); scrollTo(0, 0); } else if (e.target.id === 'back') home(); };
}
function menu() {
  over.innerHTML = `<div class="box mid" role="dialog" aria-label="Menu"><h2>Paused</h2><button class="btn go" id="close">Back to the battle</button><div class="seg">${[['Normal speed', 1], ['Fast', .45]].map(([n, v]) => `<button data-sp="${v}" aria-pressed="${opt.speed === v}">${n}</button>`).join('')}</div><button class="btn" id="mute">Sound is ${opt.sound ? 'on' : 'off'}</button><button class="btn" id="quit">Forfeit</button></div>`;
  $('#close').onclick = () => { over.innerHTML = ''; prompt(); next(); }; $$('[data-sp]').forEach(b => { b.onclick = () => { opt.speed = +b.dataset.sp; saveOpt(); menu(); }; }); $('#mute').onclick = () => { opt.sound = !opt.sound; saveOpt(); menu(); };
  $('#quit').onclick = () => { if ($('#quit').dataset.sure && M.draft) { over.innerHTML = ''; G.over = 1; finish(); } else if ($('#quit').dataset.sure) { const rec = store.get('record', { w: 0, l: 0 }); rec.l++; store.set('record', rec); M.story == null ? quick() : home(); } else { $('#quit').dataset.sure = 1; $('#quit').textContent = 'Tap again to forfeit'; } };
}

// ---------- pointer: tap to choose, drag to play, hold or hover to read
let dn = null, hold, hov, dropped = null, later = null; // later: something chosen while a move was still playing out
function show(id, el) {
  const d = CARDS[id]; if (!d || matchMedia('(max-height:340px)').matches) return; const words = [...d.kw.map(k => KEYWORDS[k]), ...Object.entries(TERMS).filter(([t]) => d.text.includes(t) && t !== 'Arrive')];
  const held = screen === 'match' && G && el.dataset.u ? (R.unit(G, +el.dataset.u) || { items: [] }).items : [];
  pv.innerHTML = card(d, screen === 'match' ? (G && el.dataset.c ? G.p[0].hand.find(x => x.u === +el.dataset.c) : null) : mineCard(id)) + (held.length ? `<div class="held">${held.map(i => `<div><img src="art/${i}.webp" alt=""><span><b>${esc(CARDS[i].name)}</b>${CARDS[i].text.split(/(?<=\.) /).map(rich).join(' ')}</span></div>`).join('')}</div>` : '') + `<p class="flav">${held.length ? '' : esc(Story.flavour(d.id))}</p><div class="terms">${words.slice(0, 4).map(([a, b]) => `<div><b>${a}.</b> ${b}</div>`).join('')}</div>`; pv.style.display = 'block';
  const r = el.getBoundingClientRect(), h = pv.offsetHeight, x = r.left + r.width / 2 < innerWidth / 2 ? r.right + 20 : r.left - 282; pv.style.left = Math.max(10, Math.min(innerWidth - 272, x)) + 'px'; pv.style.top = Math.max(12, Math.min(innerHeight - h - 12, r.top + r.height / 2 - h / 2)) + 'px';
}
function hide() { pv.style.display = 'none'; clearTimeout(hov); clearTimeout(hold); }
const readable = e => e.target.closest && e.target.closest('.unit,.hand .card,.supp,.hist i,.ln,.box .card,.slot .card');
addEventListener('pointerover', e => { if (e.pointerType !== 'mouse' || dn) return; const t = readable(e); clearTimeout(hov); if (screen === 'match' && G && !busy && !sel && $('.coals')) { const c = e.target.closest && e.target.closest('.hand .card'); price(c ? costIn(c.dataset.c) : 0); } if (!t || (busy && screen === 'match')) { pv.style.display = 'none'; return; } if (t.closest('.box')) return; hov = setTimeout(() => t.isConnected && !(dn && dn.drag) && show(t.dataset.id, t), 260); });
addEventListener('pointerdown', e => {
  if (screen !== 'match' || over.innerHTML || e.button) return; const c = e.target.closest('.hand .card,.unit,.supp');
  dn = { x: e.clientX, y: e.clientY, el: c, t: e.target, id: e.pointerId, touch: e.pointerType !== 'mouse' }; hide(); if (c) { c.classList.add('press');
    // a creature answers the moment it is touched, not when the finger lifts; cards do too, unless the finger might be scrolling the hand
    if (!busy && !c.classList.contains('tgt') && (!sel || sel.kind === 'unit') && (c.dataset.u || c.dataset.s || !dn.touch)) { const [k, u, A] = listFor(c); if (A.length && !(sel && sel.u === u)) { pick(k, u, c.dataset.id, A); dn.fresh = true; } } }
  if (c) hold = setTimeout(() => { if (dn && !dn.drag) { dn.held = true; show(c.dataset.id, c); } }, 380);
});
const listFor = el => el.dataset.c ? ['hand', +el.dataset.c, acts().filter(a => a.t === 'play' && a.c === +el.dataset.c)] : el.dataset.s ? ['supp', +el.dataset.s, acts().filter(a => a.t === 'use' && a.c === +el.dataset.s)] : ['unit', +el.dataset.u, acts().filter(a => a.t === 'atk' && a.a === +el.dataset.u)];
addEventListener('pointermove', e => {
  if (!dn || e.pointerId !== dn.id) return; const dx = e.clientX - dn.x, dy = e.clientY - dn.y;
  if (!dn.drag && dn.el && Math.hypot(dx, dy) > (dn.el.dataset.c && dn.touch ? 10 : 5)) {
    if (busy) return; // it will begin as soon as the last move is done
    clearTimeout(hold); if (dn.held || (sel && sel.kind === 'omen')) return; if (dn.el.dataset.c && dn.touch && (innerWidth < 820 || innerHeight < 520) && Math.abs(dx) > Math.abs(dy)) { dn = null; return; } // sideways swipe scrolls the hand
    const [k, u, A] = listFor(dn.el); if (!A.length) { dn.el = null; return; } if (!(sel && sel.u === u)) pick(k, u, dn.el.dataset.id, A); dn.drag = k;
    if (k === 'hand') { const g = document.createElement('div'); g.className = 'drag'; g.innerHTML = card(CARDS[dn.el.dataset.id], G.p[0].hand.find(c => c.u === u), 'mini'); document.body.append(g); dn.ghost = g; }
  }
  if (dn && dn.drag) { hide(); if (dn.ghost) { dn.ghost.style.transform = `translate(${e.clientX - 55}px,${e.clientY - 100}px)`; if (need() === 'target') near(e.clientX, e.clientY); } else point(e.clientX, e.clientY); }
});
addEventListener('pointermove', e => { if (!dn && sel && e.pointerType === 'mouse' && screen === 'match' && need() === 'target') point(e.clientX, e.clientY); }); // with a mouse, the arrow follows without holding the button
// The nearest thing that can be chosen, so a near miss still counts
function near(x, y, reach = 44) {
  let best = null, d = reach; $$('.tgt').forEach(t => { const r = (t.classList.contains('hero') ? $('.face', t) : t).getBoundingClientRect(), k = Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom)); if (k < d) { d = k; best = t; } }); $$('.lock').forEach(t => t !== best && t.classList.remove('lock')); if (best) best.classList.add('lock'); return best;
}
// The arrow from whoever is acting to the pointer; it jumps to a target when close
function point(x, y) {
  const s = sel && $(`[data-u="${sel.u}"],[data-c="${sel.u}"],[data-s="${sel.u}"]`); if (!s) return; const t = near(x, y), [a, b] = mid(s.getBoundingClientRect()); if (t) [x, y] = mid((t.classList.contains('hero') ? $('.face', t) : t).getBoundingClientRect());
  const L = Math.hypot(x - a, y - b) || 1, cx = (a + x) / 2 + (y - b) * .12, cy = (b + y) / 2 - (x - a) * .12 - Math.min(34, L * .12), q = Math.atan2(y - cy, x - cx), h = 26, ex = x - Math.cos(q) * h * .8, ey = y - Math.sin(q) * h * .8, w = k => `${x + Math.cos(q + k) * -h} ${y + Math.sin(q + k) * -h}`;
  aim.style.display = 'block'; aim.classList.toggle('on', !!t); $$('.ln0,.ln1', aim).forEach(p => p.setAttribute('d', `M${a} ${b}Q${cx} ${cy} ${ex} ${ey}`)); $('.tip', aim).setAttribute('d', `M${x} ${y}L${w(.5)}L${w(0)}L${w(-.5)}Z`);
}
const drop = () => { $$('.press,.lock').forEach(e => e.classList.remove('press', 'lock')); if (dn && dn.ghost) dn.ghost.remove(); aim.style.display = 'none'; clearTimeout(hold); dn = null; };
addEventListener('pointercancel', () => { if (dn && dn.drag) cancel(); drop(); hide(); });
addEventListener('pointerup', e => {
  if (!dn) return; const d = dn; dropped = d.ghost ? d.ghost.firstChild.getBoundingClientRect() : null; drop(); if (screen !== 'match' || over.innerHTML) return;
  const el = document.elementFromPoint(e.clientX, e.clientY);
  if (d.held) { hide(); return; }
  if (d.drag) { const n = need(); if (!choose(n === 'target' && near(e.clientX, e.clientY) || el) && !(n === 'target' && d.drag === 'hand' && el && el.closest('.lane'))) cancel(); return; }
  if (d.fresh) return; tap(d.t, d.el, e);
});
function tap(t, was, at) {
  if (busy && G && G.turn === 0 && !t.closest('[data-do]')) { // chosen a moment early: remember who, and then at whom
    const c = was, x = c && c.dataset.u && R.unit(G, +c.dataset.u), h = t.closest('.hero'), l = t.closest('.lane');
    if (later && (!c || (c.dataset.u && (!x || x.p === 1 || later.k === 'hand')))) later.to = c ? `.unit[data-u="${c.dataset.u}"]` : h ? `.hero[data-f="${h.dataset.f}"]` : l ? `.lane[data-l="${l.dataset.l}"]` : null;
    else if (c) later = { k: c.dataset.c ? 'hand' : c.dataset.s ? 'supp' : 'unit', u: +(c.dataset.c || c.dataset.u || c.dataset.s), id: c.dataset.id };
    return;
  }
  if (at && sel && need() === 'target' && !t.closest('.tgt,[data-do],.hand,.unit')) { const n = near(at.clientX, at.clientY, 30); if (n) t = n; }
  const b = t.closest('[data-do]'), c = t.closest('.hand .card,.unit,.supp');
  if (b) { if (b.disabled) return; const k = b.dataset.do; if (k === 'end') { if (acts().length) { sel = null; go({ t: 'end' }); } } else if (k === 'ring') { if (acts().some(a => a.t === 'ring')) go({ t: 'ring' }); } else if (k === 'how') how(); else if (k === 'menu') menu(); else if (k === 'cancel') cancel(); else if (k === 'go') choose(b); return; }
  if (sel && choose(t)) return; if (sel && sel.kind === 'omen') return;
  if (c && sel && sel.u === +(c.dataset.c || c.dataset.u || c.dataset.s)) return cancel();
  if (c) { const [k, u, A] = listFor(c); if (!pick(k, u, c.dataset.id, A)) { $('.hint').innerHTML = `<span class="why">${why(k, u, c)}</span>`; if (k === 'hand' && G.turn === 0 && !busy) { const n = costIn(u); price(n); if (n > G.p[0].mana && !calm.matches) { $('.hero.me .ember').animate([0, -7, 6, -4, 2, 0].map(x => ({ transform: `translateX(${x}px)` })), { duration: 320 }); snd('no'); } } } } else if (sel) cancel();
}
function why(k, u, el) { // say why a thing can't be used
  const d = CARDS[el.dataset.id]; if (busy || G.turn !== 0) return `<b>${esc(d.name)}.</b> ${text(d).replace(/<br>/g, '. ')}`;
  if (k === 'hand') return costIn(u) > G.p[0].mana ? `${esc(d.name)} costs ${costIn(u)} ember. You have ${G.p[0].mana}.` : `${esc(d.name)} has nothing to target, or your lanes are full.`;
  const x = R.unit(G, u); if (!x) return `<b>${esc(d.name)}.</b> ${text(d)}`; if (x.p === 1) return `<b>${esc(d.name)}.</b> ${text(d).replace(/<br>/g, '. ') || 'No special rules.'}`;
  return x.frozen ? `${esc(d.name)} is shackled and can't attack this turn.` : x.atk <= 0 ? `${esc(d.name)} has no attack.` : x.acted ? `${esc(d.name)} has already attacked.` : `${esc(d.name)} can attack next turn.`;
}
addEventListener('keydown', e => { if (screen !== 'match') return; if (e.key === 'Escape') { if (sel) cancel(); hide(); } else if ((e.key === 'Enter' || e.key === ' ') && !over.innerHTML && document.activeElement.closest('.match')) { e.preventDefault(); const a = document.activeElement, u = a.dataset.u || a.dataset.c; tap(a); if (u) { const n = $(`[data-u="${u}"],[data-c="${u}"]`); if (n) n.focus(); } } });
addEventListener('contextmenu', e => { if (screen === 'match') { e.preventDefault(); if (sel) cancel(); } });

// ---------- deck builder
let D = null, F = { house: '', cost: '', q: '' }, tab = 'cards';
function builder(id) {
  screen = 'build'; run++; G = null; over.innerHTML = fxl.innerHTML = ''; hide(); const ids = Object.keys(own); id = id || ids[0];
  D = id && own[id] ? { id, name: own[id].name, cards: own[id].cards.slice() } : fresh(); drawBuilder();
}
const fresh = () => ({ id: 'own' + Date.now().toString(36), name: 'My deck', cards: [] });
function save() { own[D.id] = { name: D.name.trim() || 'My deck', cards: D.cards }; D.saved = store.set('decks', own); }
function drawBuilder() {
  app.innerHTML = `<div class="build" data-tab="${tab}"><header><h2>Deck Builder</h2><select id="which" aria-label="Your decks">${Object.entries(own).map(([k, d]) => `<option value="${k}" ${k === D.id ? 'selected' : ''}>${esc(d.name)}</option>`).join('')}${own[D.id] ? '' : `<option selected value="">${esc(D.name)} (new)</option>`}<option value="+">Start a new deck</option>${Object.entries(DECKS).map(([k, d]) => `<option value="copy ${k}">Copy ${d.name}</option>`).join('')}</select><button class="btn up ${growable().length ? 'ready' : ''}" id="forge">Upgrade cards${growable().length ? `<u>${growable().length}</u>` : ''}</button><button class="btn" id="back">Back</button></header>
  <div class="tabs"><div class="seg" style="width:100%"><button data-tab="cards" aria-pressed="${tab === 'cards'}">Cards</button><button data-tab="deck" aria-pressed="${tab === 'deck'}">Your deck</button></div></div>
  <section class="pool"><div class="filters">${Object.entries(HOUSES).map(([k, h]) => `<button class="chip" style="--c:${h.c}" data-house="${k}" aria-pressed="${F.house === k}" title="${h.about}">${h.n}</button>`).join('')}<select id="fcost" aria-label="Cost"><option value="">Any cost</option>${[1, 2, 3, 4, 5, 6, 7].map(n => `<option ${F.cost === String(n) ? 'selected' : ''} value="${n}">${n === 7 ? '7 or more' : n}</option>`).join('')}</select><input id="q" type="search" placeholder="Search cards" aria-label="Search cards" value="${esc(F.q)}"></div><div class="grid"></div></section><aside class="list"></aside></div>`;
  app.onclick = click; $('#which').onchange = e => { const v = e.target.value; if (v === '+') D = fresh(); else if (v.startsWith('copy ')) { const s = DECKS[v.slice(5)]; D = { ...fresh(), name: s.name + ' copy', cards: s.cards.slice() }; save(); } else if (own[v]) D = { id: v, name: own[v].name, cards: own[v].cards.slice() }; drawBuilder(); };
  $('#fcost').onchange = e => { F.cost = e.target.value; pool(); }; $('#q').oninput = e => { F.q = e.target.value; pool(); }; pool(); list();
}
function pool() {
  const q = F.q.trim().toLowerCase(), hit = Object.values(CARDS).filter(c => !c.token && has(c.id) && (!F.house || c.house === F.house || c.house2 === F.house) && (!F.cost || (F.cost === '7' ? c.cost >= 7 : c.cost === +F.cost)) && (!q || (c.name + ' ' + c.text + ' ' + c.type + ' ' + c.kw.map(k => KEYWORDS[k][0]).join(' ')).toLowerCase().includes(q))).sort((a, b) => a.cost - b.cost || a.name.localeCompare(b.name));
  $('.grid').innerHTML = hit.map(c => { const n = D.cards.filter(x => x === c.id).length, m = Math.min(has(c.id), R.limit(c.id)); return `<div class="slot ${n >= m ? 'max' : ''}">${card(c, mineCard(c.id), '', `data-add="${c.id}"`)}<u>${n} of ${m} in deck</u></div>`; }).join('') || '<p>No matches. Try another house, cost or search.</p>';
}
function list(msg) {
  const n = {}; D.cards.forEach(i => { n[i] = (n[i] || 0) + 1; }); const ids = Object.keys(n).sort((a, b) => CARDS[a].cost - CARDS[b].cost || CARDS[a].name.localeCompare(CARDS[b].name)), cv = [1, 2, 3, 4, 5, 6, 7].map(k => D.cards.filter(i => k === 7 ? CARDS[i].cost >= 7 : CARDS[i].cost === k).length), mx = Math.max(1, ...cv), bad = R.deckProblem(D.cards);
  $('.list').innerHTML = `<input id="dname" maxlength="28" aria-label="Deck name" value="${esc(D.name)}"><div class="row" style="justify-content:space-between"><h3 id="count">${D.cards.length} of 50 cards</h3><span>${R.deckHouses(D.cards).map(h => HOUSES[h].n).join(' and ')}</span></div><p id="note" role="status">${esc(msg || bad || 'Saved and ready to play.')}</p>${D.saved === false ? '<p>Couldn’t save the deck in this browser.</p>' : ''}<div class="curve" role="img" aria-label="Cards at each cost">${cv.map((v, i) => `<div>${v || ''}<i style="height:${v / mx * 40}px"></i>${i === 6 ? '7+' : i + 1}</div>`).join('')}</div><div class="row"><button class="btn go" id="use" ${bad ? 'disabled' : ''}>Play this deck</button>${D.cards.length ? '<button class="btn" id="del">Delete</button>' : ''}</div>${ids.length ? ids.map(i => `<button class="ln" style="--d:${HOUSES[CARDS[i].house].d}" data-cut="${i}" data-id="${i}" aria-label="Remove one ${esc(CARDS[i].name)}">${pic(CARDS[i])}<s>${CARDS[i].cost}</s><span>${esc(CARDS[i].name)}</span><u>×${n[i]}</u></button>`).join('') : '<p>Tap a card to add it. Use up to two houses, plus any Wayfarers.</p>'}`;
  $('#dname').onchange = e => { D.name = e.target.value; save(); };
}
function click(e) {
  const t = e.target, a = t.closest('[data-add]'), c = t.closest('[data-cut]'), h = t.closest('[data-house]'), b = t.closest('[data-tab]:not(.build)');
  if (a) { const id = a.dataset.add, n = D.cards.filter(x => x === id).length, houses = R.deckHouses([...D.cards, id]); const msg = houses.length > 2 ? `${CARDS[id].name} needs a third house. A deck can use two.` : n >= R.limit(id) ? `You have every copy of ${CARDS[id].name} allowed.` : n >= has(id) ? `You have ${n === 1 ? 'one copy' : n + ' copies'} of ${CARDS[id].name}. Win packs to find more.` : D.cards.length >= 50 ? 'Your deck is full. Take a card out first.' : ''; if (!msg) { D.cards.push(id); save(); snd('card'); const s = a.closest('.slot'), m = Math.min(has(id), R.limit(id)); $('u', s).textContent = `${n + 1} of ${m} in deck`; s.classList.toggle('max', n + 1 >= m); } list(msg); } else if (c) { D.cards.splice(D.cards.indexOf(c.dataset.cut), 1); save(); hide(); pool(); list(); } else if (h) { F.house = F.house === h.dataset.house ? '' : h.dataset.house; $$('[data-house]').forEach(x => x.setAttribute('aria-pressed', x.dataset.house === F.house)); pool(); } else if (b) { tab = b.dataset.tab; $('.build').dataset.tab = tab; $$('.tabs button').forEach(x => x.setAttribute('aria-pressed', x === b)); } else if (t.closest('#forge')) forge(); else if (t.id === 'back') home(); else if (t.id === 'use') { opt.deck = D.id; saveOpt(); quick(); } else if (t.id === 'del') { if (t.dataset.sure) { delete own[D.id]; store.set('decks', own); builder(); } else { t.dataset.sure = 1; t.textContent = 'Tap again to delete'; } }
}

// ---------- upgrades, reached from the deck builder: spare copies make a card stronger for good
const growable = () => Object.keys(book.spare).filter(id => CARDS[id] && Packs.ready(book, id));
const BOON = (id, l) => Packs.top(id) === 1 ? 'Costs 1 less ember' : '+1 attack and +1 health';
let show1 = 'spare';
function forge() {
  screen = 'forge'; run++; hide(); G = null; over.innerHTML = fxl.innerHTML = ''; const rdy = growable().length, any = Object.values(CARDS).filter(c => !c.token && Packs.owns(book, c.id) && Packs.canGrow(c.id)), hit = any.filter(c => show1 === 'all' || book.spare[c.id] || book.level[c.id]), rank = c => Packs.ready(book, c.id) ? 0 : (book.level[c.id] || 0) >= Packs.top(c.id) ? 2 : 1;
  app.innerHTML = `<div class="page forgepage"><header><h2>Upgrade cards</h2><button class="btn" id="back">Deck Builder</button></header><p class="lede">Spare copies make a card stronger for good, in every deck you use it in. Each upgrade gives a creature or weapon +1 attack and +1 health, up to three times. Spells and supports cost 1 less ember.</p>
  <div class="forgebar"><div class="seg"><button data-show="spare" aria-pressed="${show1 === 'spare'}">Cards with spares</button><button data-show="all" aria-pressed="${show1 === 'all'}">All my cards</button></div><p role="status">${rdy ? `<b>${rdy}</b> ready to upgrade` : 'None ready yet'}</p></div>
  ${hit.length ? `<div class="grid">${hit.sort((a, b) => rank(a) - rank(b) || (book.spare[b.id] || 0) - (book.spare[a.id] || 0) || SORT(a, b)).map(c => { const l = book.level[c.id] || 0, t = l >= Packs.top(c.id), n = book.spare[c.id] || 0, w = t ? 0 : Packs.price(c.id, l); return `<div class="slot ${t ? 'topped' : n >= w ? 'ripe' : ''}">${card(c, mineCard(c.id), '', `data-grow="${c.id}"`)}<div class="meter" aria-hidden="true"><i style="width:${t ? 100 : Math.min(100, n / w * 100)}%"></i></div><u>${t ? 'Fully upgraded' : n >= w ? 'Ready to upgrade' : `${n} of ${w} spares`}</u></div>`; }).join('')}</div>` : `<div class="none"><p>No spare copies yet. Each win gives you two from the deck you played, and packs give you more.</p><button class="btn go big" id="topacks">Go to packs</button></div>`}</div>`;
  app.onclick = e => { const g = e.target.closest('[data-grow]'), q = e.target.closest('[data-show]'); if (g) grow(g.dataset.grow); else if (q) { show1 = q.dataset.show; forge(); } else if (e.target.id === 'back') builder(D && D.id); else if (e.target.id === 'topacks') packs(); };
}
function grow(id) {
  hide(); const d = CARDS[id], l = book.level[id] || 0, max = l >= Packs.top(id), ok = Packs.ready(book, id), n = book.spare[id] || 0, w = max ? 0 : Packs.price(id, l), g = Packs.gain(id, l + 1), next = { ...g, l: l + 1 };
  over.innerHTML = `<div class="box mid growbox" role="dialog" aria-label="Upgrade ${esc(d.name)}"><h2>${max ? 'Fully upgraded' : 'Upgrade this card'}</h2><div class="pair">${card(d, mineCard(id))}${max ? '' : `<span class="arrow" aria-hidden="true"></span>${card(d, next, 'soon')}`}</div><p class="boon">${max ? 'Maxed out. This card can’t go any higher.' : `<b>${BOON(id, l)}</b>, in every deck.`}</p>${max ? '' : `<p>${ok ? `Uses ${w} of your ${n} spare cop${n === 1 ? 'y' : 'ies'}.` : `You have ${n} of the ${w} spare cop${w === 1 ? 'y' : 'ies'} this needs. Win battles with it in your deck, or open packs.`} The copies in your decks stay.</p>`}<div class="row">${max ? '' : `<button class="btn go big" id="doit" ${ok ? '' : 'disabled'}>Upgrade</button>`}<button class="btn" id="nope">${max ? 'Close' : 'Not now'}</button></div></div>`;
  $('#nope').onclick = () => { over.innerHTML = ''; forge(); }; (ok ? $('#doit') : $('#nope')).focus({ preventScroll: true });
  if (ok) $('#doit').onclick = async () => {
    $('#doit').disabled = true; if (!Packs.upgrade(book, id)) return; saveBag(); const a = $('.pair .card'), b = $('.pair .soon'), q = a.getBoundingClientRect(), z = b.getBoundingClientRect(), mx = (z.left + z.width / 2) - (q.left + q.width / 2), my = (z.top + z.height / 2) - (q.top + q.height / 2); snd('mace', { vol: .7, wait: .3, land: true }); snd('holy', { wait: .34, vol: .8 });
    if (!calm.matches && opt.speed >= .2) { const T = 620 * opt.speed; a.style.zIndex = 5; a.animate([{ transform: 'none', filter: 'none' }, { transform: 'translateY(-14px) scale(1.06)', filter: 'brightness(1.5)', offset: .3 }, { transform: `translate(${mx}px,${my}px) scale(1)`, filter: 'brightness(3.4)', opacity: 1, offset: .85 }, { transform: `translate(${mx}px,${my}px)`, filter: 'brightness(4)', opacity: 0 }], { duration: T, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'forwards' }); burst(z.left + z.width / 2, z.top + z.height / 2, ['#fff', '#ffe08a', '#ffb030'], 110, { v: 520, w: z.width, h: z.height, ring: 230, wait: T * .85 / opt.speed }); await new Promise(y => setTimeout(y, T)); if (!b.isConnected) return; b.animate([{ transform: 'scale(1.16)', filter: 'brightness(3)' }, { transform: 'none', filter: 'none' }], { duration: 420 * opt.speed, easing: 'ease-out' }); }
    if (!$('.growbox')) return; a.style.visibility = 'hidden'; $('.growbox').classList.add('done'); $('.growbox h2').textContent = 'Upgraded'; $('.boon').innerHTML = `<b>${esc(d.name)}</b> now has ${esc(BOON(id, l)).replace('Costs', 'a cost of')}.`.replace('now has a cost of 1 less ember', 'now costs 1 less ember'); $$('.growbox > p:not(.boon)').forEach(p => p.remove()); $('.growbox .row').innerHTML = `${Packs.ready(book, id) ? '<button class="btn go big" id="more">Upgrade again</button>' : ''}<button class="btn ${Packs.ready(book, id) ? '' : 'go big'}" id="fine">Done</button>`; $('#fine').onclick = () => { over.innerHTML = ''; forge(); }; if ($('#more')) $('#more').onclick = () => grow(id); $('#fine').focus({ preventScroll: true });
  };
}

// ---------- boot, and picking up a battle after the page updates
window.HM = { draft, quick, how, cardHTML: (d, c) => card(d, c), get run() { return RUN; }, set run(v) { RUN = v; }, saveRun, book, forge, grow, get state() { return G; }, get match() { return M; }, get busy() { return busy; }, start, home, builder, packs, opening, shop, deliver, bought, found, bag, story, cast, scene, reward, get reading() { return SC; }, strike, ahead, kept, redraw: () => { draw(); next(); }, opt };
function gift() { // a one-off apology for a draft run lost to a bug on 21 December 2026
  if (store.get('gift-1221', false)) return; store.set('gift-1221', true); bag.n += 6; bag.k.premium = prem() + 2; saveBag();
  const box = document.createElement('div'); box.className = 'featpop'; box.setAttribute('role', 'status'); box.innerHTML = '<p><b>Sorry about your draft run</b>6 packs and 2 Premium packs have been added to your bag.</p>'; document.body.append(box); setTimeout(() => box.classList.add('go'), 6500); setTimeout(() => box.remove(), 7300);
}
const boot = d => { champ(); if (d && d.G && d.G.v === 1 && d.M) { G = d.G; M = d.M; hist = d.hist || []; enter(); if (M.phase === 'done') result(); } else home(); };
const hot = window.claude && window.claude.hot; if (hot && hot.snapshot) hot.snapshot(() => screen === 'match' && G ? { G: JSON.parse(JSON.stringify(G)), M, hist } : {});
if (hot && hot.ready) hot.ready(boot); else boot(hot && hot.data);
let rs; addEventListener('resize', () => { clearTimeout(rs); rs = setTimeout(() => { if (screen === 'match' && !busy) draw(); }, 120); });
}
