// The sounds of battle: which recording goes with which weapon, creature and spell. Made by tools/sounds.py; the recordings are in snd/.
(function (root) {
const CARDS = (typeof module !== 'undefined' ? require('./cards.js') : root).CARDS;
// For each sound, the moment in it (in seconds) when the blow lands, so it can be lined up with the picture
const HIT = {"sword": 0.07, "axe": 0.07, "knife": 0.05, "spear": 0.08, "claws": 0.2, "bite": 0.27, "mace": 0.13, "club": 0.04, "fist": 0.02, "bow": 0.47, "crossbow": 0.05, "bolt1": 0.11, "bolt2": 0.1, "dark": 0.49, "darkbig": 0.29, "flame": 0.1, "thorns": 0.12, "flail": 0.27, "thunder": 0.43, "holy": 0.22, "faerie": 0.49, "potion": 0.38, "stone": 0.33, "horn": 1.52, "victory": 1.23, "gold": 0.11, "arrows": 0.2, "drum": 0.03, "drums": 0.03, "thud": 0.24, "slam": 0.23, "equip": 0.17, "lost": 0.07, "man-hurt1": 0.05, "man-hurt2": 0.12, "man-hurt3": 0.09, "man-die1": 0.29, "man-die2": 0.08, "woman-hurt1": 0.07, "woman-hurt2": 0.06, "woman-die1": 0.21, "woman-die2": 0.06, "old-hurt1": 0.06, "old-hurt2": 0.05, "old-die1": 0.33, "orc-hurt1": 0.05, "orc-hurt2": 0.07, "orc-die1": 0.11, "goblin-hurt1": 0.03, "goblin-die1": 0.07, "troll-hurt1": 0.05, "troll-hurt2": 0.13, "troll-die1": 0.1, "ogre-hurt1": 0.13, "ogre-hurt2": 0.16, "ogre-die1": 0.06, "dwarf-hurt1": 0.06, "dwarf-hurt2": 0.08, "dwarf-die1": 0.08, "bones-hurt1": 0.1, "bones-hurt2": 0.17, "bones-die1": 0.02, "ghost-hurt1": 0.52, "ghost-die1": 0.84, "dead-hurt1": 0.56, "dead-hurt2": 0.36, "dead-die1": 0.05, "wolf-hurt1": 0.06, "wolf-hurt2": 0.2, "wolf-die1": 0.02, "drake-hurt1": 0.32, "drake-hurt2": 0.41, "drake-die1": 0.42, "gryphon-hurt1": 0.28, "gryphon-die1": 1.07, "horse-hurt1": 0.32, "horse-die1": 0.52, "bat-hurt1": 0.02, "bat-die1": 0.1, "boar-hurt1": 0.12, "boar-die1": 0.86, "naga-hurt1": 0.18, "naga-die1": 0.23, "wood-hurt1": 0.2, "wood-die1": 0.36, "yeti-hurt1": 0.14, "yeti-die1": 0.95, "mer-hurt1": 0.03, "mer-die1": 0.03, "wolf-cry1": 0.27, "gryphon-cry1": 0.13, "drake-cry1": 0.99, "pick": 0.01, "card": 0.06, "click": 0.05, "no": 0.03, "break": 0.12};
const tags = id => CARDS[id].art.split('@')[0].split(' '), any = (id, w) => { const t = tags(id); return w.split(' ').some(x => t.includes(x)); };
// Weapons, by what the creature is painted with; then by how it fights
const ARMS = [['axe axe2', 'axe'], ['scythe', 'axe'], ['hammer golem', 'mace'], ['club giant troll', 'club'], ['treant', 'thorns'], ['dagger daggers', 'knife'], ['spear', 'spear'], ['bow', 'bow']];
const WAYS = { fire: 'flame', arrow: 'bow', bolt: 'bolt1', soul: 'dark', smash: 'mace', twin: 'knife', thrust: 'spear', slash: 'sword', claw: 'claws', bite: 'bite' };
const weapon = (id, way) => ['fire', 'arrow', 'bolt', 'soul', 'claw', 'bite'].includes(way) ? WAYS[way] : (ARMS.find(([w]) => any(id, w)) || [0, WAYS[way]])[1];
// Voices
const WOMEN = 'ferry-witch the-merciful-widow seraph-of-the-last-light pale-countess nyx-who-was-never-here mother-of-mirrors kaelin-stormbrand ember-seer thornwood-archer ruska-two-knives ruska-third-time-lucky apprentice-archivist hymn-leader field-medic ysolde-of-the-ninth-tower hooded-cutthroat highway-queen spellblade'.split(' ');
const ELDERS = 'archive-warden hedge-conjurer grand-magus candle-scribe high-marshal-aldric aurelian-the-gilded-king'.split(' '), OWN = { 'storm-caller': 'mer', 'rune-keeper': 'dwarf', 'forge-hand': 'dwarf', 'scarlet-berserker': 'dwarf', 'gryphon-rider': 'gryphon', 'walking-corpse': 'dead', 'hungry-ghoul': 'dead', 'mirror-golem': 'troll', 'warpath-chanter': 'orc', 'azhra-who-rules-below': 'ghost', 'lich-of-saltmere': 'ghost' };
const KIN = [['scorpion fish frog', 'naga'], ['skull bones', 'bones'], ['goblin', 'goblin'], ['orc', 'orc'], ['dwarf', 'dwarf'], ['troll', 'troll'], ['treant', 'wood'], ['bear', 'yeti'], ['giant', 'ogre'], ['golem', 'troll'], ['dragon', 'drake'], ['griffin owl raven bird', 'gryphon'], ['bats rat', 'bat'], ['boar', 'boar'], ['wolf cat', 'wolf'], ['serpent hydra spider ant', 'naga'], ['wraith jinn', 'ghost'], ['mer', 'mer']];
const voice = id => OWN[id] || (WOMEN.includes(id) ? 'woman' : ELDERS.includes(id) ? 'old' : (KIN.find(([w]) => any(id, w)) || (any(id, 'hum') || !any(id, 'stag') ? [0, 'man'] : [0, 'horse']))[1]);
const ones = (v, k) => Object.keys(HIT).filter(n => n.startsWith(`${v}-${k}`));
// Spells and places, by what is painted on them
const CAST = [['fire campfire', 'flame'], ['lightning', 'thunder'], ['arrows', 'arrows'], ['claws', 'claws'], ['impact', 'slam'], ['spark', 'bolt2'], ['soul wither hand altar', 'darkbig'], ['smoke cave', 'dark'], ['beam candle chapel', 'holy'], ['potion well', 'potion'], ['horn', 'horn'], ['slash', 'sword'], ['banner', 'drum'], ['drums', 'drums'], ['cart', 'gold']];
const OWNCAST = { 'loaded-dice': 'card', 'turnip-delivery': 'drum', 'hold-the-door': 'horn', 'letter-forty-two': 'bolt2', 'low-tide-lesson': 'dark', examination: 'bolt1', 'morrow-s-warning': 'gryphon-cry1', 'the-last-gate': 'drum', 'blossom-shrine': 'holy' };
const cast = id => OWNCAST[id] || (CAST.find(([w]) => any(id, w)) || [0, 'faerie'])[1];

// ---------- playing them
let ac, bus, on = () => true, buf = {}, last = {}, log = [];
const bytes = async n => { if (root.SND) { const s = atob(root.SND[n]), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return b.buffer; } return (await fetch(`snd/${n}.mp3`)).arrayBuffer(); };
function wake() { // browsers only allow sound after the first tap
  try {
    if (!ac) { ac = new (root.AudioContext || root.webkitAudioContext)(); bus = ac.createGain(); bus.gain.value = .62; const c = ac.createDynamicsCompressor(); c.threshold.value = -14; c.ratio.value = 5; bus.connect(c).connect(ac.destination); fill(); }
    if (ac.state !== 'running') ac.resume();
  } catch (e) { ac = null; }
}
async function fill() { for (const n of ['pick', 'card', 'seal', 'flip', 'gold', 'epic', 'legend', 'click', 'no', 'thud', 'sword', 'drum', ...Object.keys(HIT)]) if (!(n in buf)) { buf[n] = null; try { const b = await bytes(n); buf[n] = await new Promise((y, x) => ac.decodeAudioData(b, y, x)); } catch (e) { /* this one stays silent */ } } }
// wait: seconds from now until the blow should land (land) or the sound should begin
function play(n, { vol = 1, wait = 0, land = false, rate = 1, vary = .04 } = {}) {
  if (!on()) return; log.push(n); if (log.length > 60) log.shift(); if (!ac || !buf[n]) return; const t = ac.currentTime, k = rate * (1 + (Math.random() - .5) * 2 * vary), lead = land ? wait - HIT[n] / k : wait, at = t + Math.max(0, lead); if (Math.abs(at - (last[n] || -1)) < .05) return; last[n] = at;
  const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf[n]; s.playbackRate.value = k; g.gain.value = vol; s.connect(g).connect(bus); s.start(at, lead < 0 ? Math.min(-lead * k, HIT[n]) : 0);
}
const pickOne = a => a[Math.floor(Math.random() * a.length)], big = id => CARDS[id].cost >= 7 ? .82 : 1;
const Sounds = {
  HIT, weapon, voice, cast, wake, play, log, when: f => { on = f; },
  strike: (id, way, wait) => play(weapon(id, way), { wait, land: true, rate: big(id), vol: 1.1 }),
  hurt: (id, wait = 0) => play(pickOne(ones(voice(id), 'hurt')), { wait, rate: big(id) * (any(id, 'cat') ? 1.35 : 1), vol: .8 }),
  die: (id, wait = 0) => play(pickOne(ones(voice(id), 'die')), { wait, rate: big(id) * (any(id, 'cat') ? 1.35 : 1), vol: .85 }),
  land: (id, wait) => { const huge = CARDS[id].cost >= 6; play(huge ? 'slam' : 'thud', { wait, land: true, vol: huge ? 1 : .8 }); const v = ones(voice(id), 'cry')[0]; if (v && (huge || CARDS[id].rarity > 2)) play(v, { wait: wait + .06, vol: .8 }); },
  spell: id => play(cast(id), { vol: .95 }), blow: (wait = 0) => play('fist', { wait, vol: .9 }), face: () => play('flail', { land: true, vol: .8 }),
};
if (typeof module !== 'undefined') module.exports = Sounds; else root.Sounds = Sounds;
})(typeof window !== 'undefined' ? window : globalThis);
