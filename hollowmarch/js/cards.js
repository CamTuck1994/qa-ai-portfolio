// Every card in Hollowmarch. E is the rules engine, s the match, x = {p: owner, me: this creature, lane, t: chosen target}.
(function (root) {
const HOUSES = {
  F: { n: 'Fury', c: '#b5362e', d: '#4a1418', about: 'Charging beasts, heavy blows and raw damage.' },
  L: { n: 'Lore', c: '#2f6fb3', d: '#12294a', about: 'Spells, wards and always another card in hand.' },
  G: { n: 'Grace', c: '#d39a2a', d: '#5a3a0c', about: 'Many small allies, healing and stubborn guards.' },
  U: { n: 'Guile', c: '#3f8f52', d: '#12351f', about: 'Poison, plunder and slipping between lanes.' },
  V: { n: 'Grave', c: '#8050a8', d: '#2c1844', about: 'The dead, the huge and more ember than is fair.' },
  N: { n: 'Wayfarer', c: '#8a8378', d: '#35302b', about: 'Travellers who fight in any deck.' },
};
const KEYWORDS = {
  swift: ['Swift', 'Can attack twice each turn.'],
  thorns: ['Thorns', 'A creature that attacks this takes 2 damage.'],
  vigil: ['Vigil', 'Heals to full health at the end of your turn.'],
  feast: ['Drain +1/+1', 'Drain, and it gets +1/+1 each time it drains health.'],
  guard: ['Guard', 'Enemies in this lane must attack this creature first.'],
  charge: ['Charge', 'Can attack the turn it is played.'],
  ward: ['Ward', 'Ignores the first damage it takes.'],
  drain: ['Drain', 'You gain the damage it deals on your turn as health.'],
  lethal: ['Lethal', 'Destroys any creature it damages.'],
  break: ['Breakthrough', 'Extra damage carries through to the enemy hero.'],
  regen: ['Regenerate', 'Heals fully at the start of your turn.'],
  rally: ['Rally', 'When it attacks, a random creature in your hand gets +1/+1.'],
};
const TERMS = {
  Arrive: 'Happens when you play the card from your hand.',
  'Last breath': 'Happens when the creature dies.',
  Plunder: 'Happens when the creature damages the enemy hero.',
  Slay: 'Happens when the creature destroys another by attacking it.',
  Omen: 'If you draw this from a broken rune, you may play it at once for free.',
  Cover: 'Cannot be attacked until your next turn. Gained by entering the shadow lane.',
  Shackle: 'Cannot attack on its next turn.',
  Silence: 'Loses its text, keywords and bonuses.',
};
const list = [];
const add = (house, name, type, cost, atk, hp, kw, rarity, text, art, fx) => {
  const id = name.toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '');
  list.push(Object.assign({ id, name, house, type, cost, atk, hp, kw: kw ? kw.split(' ') : [], rarity, text, art }, fx || {}));
};
const cr = (h, n, c, a, hp, kw, r, t, art, fx) => add(h, n, 'creature', c, a, hp, kw, r, t, art, fx);
const ac = (h, n, c, r, t, art, fx) => add(h, n, 'action', c, 0, 0, '', r, t, art, fx);
const it = (h, n, c, a, hp, kw, r, t, art, fx) => add(h, n, 'item', c, a, hp, kw, r, t, art, Object.assign({ tgt: 'ally' }, fx));
const su = (h, n, c, r, t, art, fx) => add(h, n, 'support', c, 0, 0, '', r, t, art, fx);

// ---------- Fury
cr('F', 'Cinder Pup', 1, 2, 2, '', 1, '', 'wolf small @ash');
cr('F', 'Torchbearer', 1, 1, 2, '', 1, 'Arrive: Deal 1 damage to an enemy creature.', 'hum leather hair torch @village', { tgt: 'foe', arrive: (E, s, x) => x.t && E.dmg(s, x.t, 1) });
cr('F', 'Redmane Raider', 2, 3, 1, 'charge', 1, '', 'hum fur redhair axe @plain');
cr('F', 'Tuskmaw', 2, 3, 2, '', 1, '', 'boar @forest');
cr('F', 'Forge Hand', 2, 2, 3, '', 2, 'When you give a creature an item, this gets +1/+1.', 'hum leather bald hammer beard @forge', { onItem: (E, s, x) => E.buff(s, x.me, 1, 1) });
cr('F', 'Pitfighter', 3, 4, 3, '', 1, 'Slay: Gain +1/+1.', 'hum bare bald sword scar @arena', { slay: (E, s, x) => E.buff(s, x.me, 1, 1) });
cr('F', 'Ridge Wolf', 3, 3, 4, 'rally', 1, '', 'wolf @mtn');
cr('F', 'Ember Drake', 4, 4, 3, 'break', 2, '', 'dragon small @ash');
cr('F', 'Warpath Chanter', 4, 3, 4, '', 2, 'Arrive: Your other creatures in this lane get +1/+1.', 'hum fur skullcap staff beard @plain', { arrive: (E, s, x) => E.mine(s, x.p, x.lane).forEach(u => u !== x.me && E.buff(s, u, 1, 1)) });
cr('F', 'Bonebreaker Bear', 5, 5, 5, 'break', 2, '', 'bear @forest');
cr('F', 'Scarlet Berserker', 5, 4, 3, 'charge break', 3, 'Plunder: Gain +2/+0.', 'hum bare redhair axe2 scar beard @ash', { plunder: (E, s, x) => E.buff(s, x.me, 2, 0) });
cr('F', 'Hroth, the Mountain\'s Anger', 8, 8, 8, 'break', 4, 'Arrive: Deal 3 damage to every enemy creature in this lane.', 'giant hornhelm hammer beard @mtn', { arrive: (E, s, x) => E.foes(s, x.p, x.lane).forEach(u => E.dmg(s, { u: u.u }, 3)) });
ac('F', 'Crushing Blow', 3, 1, 'Omen. Deal 3 damage.', 'fx impact @mtn', { omen: 1, tgt: 'any', play: (E, s, x) => E.dmg(s, x.t, 3) });
ac('F', 'Bloodrush', 1, 1, 'A creature gets +2/+0 and Charge this game.', 'fx claws @ash', { tgt: 'ally', play: (E, s, x) => { const u = E.unit(s, x.t.u); E.buff(s, u, 2, 0); E.give(s, u, 'charge'); } });
it('F', 'Brute\'s Cleaver', 2, 3, 0, '', 1, '+3/+0', 'item axe @forge');
su('F', 'War Drums', 3, 3, 'At the start of your turn, a random creature of yours gets +1/+1.', 'place drums @camp', { turn: (E, s, x) => { const u = E.rnd(s, E.mine(s, x.p)); u && E.buff(s, u, 1, 1); } });

// ---------- Lore
cr('L', 'Candle Scribe', 1, 1, 1, '', 1, 'Last breath: Draw a card.', 'hum robe hair book @library', { last: (E, s, x) => E.draw(s, x.p, 1) });
cr('L', 'Glass Familiar', 1, 1, 1, 'ward', 1, '', 'owl ice @tower');
cr('L', 'Hedge Conjurer', 2, 2, 2, '', 1, 'Arrive: Shackle an enemy creature.', 'hum robe hood staff @forest', { tgt: 'foe', arrive: (E, s, x) => x.t && E.freeze(s, E.unit(s, x.t.u)) });
cr('L', 'Spellblade', 2, 2, 3, '', 2, 'When you play an action, this gets +1/+0.', 'hum armor longhair sword glow @tower', { onAction: (E, s, x) => E.buff(s, x.me, 1, 0) });
cr('L', 'Rune Keeper', 3, 2, 4, 'guard', 1, '', 'hum robe beard whitehair shield staff @library');
cr('L', 'Storm Caller', 3, 2, 3, '', 2, 'Arrive: Deal 2 damage.', 'hum robe longhair orb @storm', { tgt: 'any', arrive: (E, s, x) => x.t && E.dmg(s, x.t, 2) });
cr('L', 'Frostwing', 4, 3, 3, 'ward', 1, 'Omen.', 'owl ice big @ice', { omen: 1 });
cr('L', 'Mirror Golem', 4, 3, 5, '', 2, 'Arrive: Gain Ward if you have a creature with Ward.', 'golem ice @tower', { arrive: (E, s, x) => E.mine(s, x.p).some(u => u !== x.me && u.kw.ward) && E.give(s, x.me, 'ward') });
cr('L', 'Archive Warden', 5, 4, 5, '', 2, 'Arrive: Draw a card.', 'hum armor hood book whitehair @library', { arrive: (E, s, x) => E.draw(s, x.p, 1) });
cr('L', 'Tempest Serpent', 6, 5, 5, 'ward', 3, 'Arrive: Deal 1 damage to every enemy creature.', 'serpent blue @storm', { arrive: (E, s, x) => E.foes(s, x.p).forEach(u => E.dmg(s, { u: u.u }, 1)) });
cr('L', 'Ysolde of the Ninth Tower', 7, 5, 6, 'ward', 4, 'When you play an action, deal 2 damage to the enemy hero.', 'hum robe longhair crown staff glow whitehair @tower', { onAction: (E, s, x) => E.dmg(s, { f: 1 - x.p }, 2) });
ac('L', 'Spark', 1, 1, 'Deal 1 damage. Draw a card if it destroys a creature.', 'fx spark @tower', { tgt: 'any', play: (E, s, x) => { E.dmg(s, x.t, 1); if (x.t.u && (E.unit(s, x.t.u) || { hp: 0 }).hp <= 0) E.draw(s, x.p, 1); } });
ac('L', 'Forked Lightning', 4, 1, 'Omen. Deal 4 damage.', 'fx lightning @storm', { omen: 1, tgt: 'any', play: (E, s, x) => E.dmg(s, x.t, 4) });
ac('L', 'Open the Archive', 3, 1, 'Draw two cards.', 'item book glow @library', { play: (E, s, x) => E.draw(s, x.p, 2) });
ac('L', 'Firestorm', 6, 3, 'Deal 3 damage to all creatures in a lane.', 'fx fire @ash', { tgt: 'lane', play: (E, s, x) => [...E.mine(s, 0, x.lane), ...E.mine(s, 1, x.lane)].forEach(u => E.dmg(s, { u: u.u }, 3)) });
su('L', 'Moonwell', 4, 3, 'Once a turn: Deal 1 damage. Three uses.', 'place well @forest', { uses: 3, useTgt: 'any', use: (E, s, x) => E.dmg(s, x.t, 1) });

// ---------- Grace
cr('G', 'Lantern Squire', 1, 1, 2, 'guard', 1, '', 'hum leather hair lantern shield @village');
cr('G', 'Field Medic', 1, 1, 1, '', 1, 'Arrive: Gain 3 health.', 'hum robe hood potion @village', { arrive: (E, s, x) => E.heal(s, x.p, 3) });
cr('G', 'Dawn Recruit', 2, 2, 2, '', 1, 'Arrive: Summon a 1/1 Militia in the other lane.', 'hum armor helm spear @plain', { arrive: (E, s, x) => E.sum(s, x.p, 1 - x.lane, 'militia') });
cr('G', 'Hearth Hound', 2, 2, 3, 'guard', 1, 'Omen.', 'wolf gold @village', { omen: 1 });
cr('G', 'Banner Captain', 3, 2, 3, '', 2, 'When you summon another creature, it gets +1/+0.', 'hum armor hair banner @castle', { onAlly: (E, s, x) => E.buff(s, x.unit, 1, 0) });
cr('G', 'Griffin Scout', 3, 3, 3, '', 1, 'Arrive: Gain Cover.', 'griffin small @mtn', { arrive: (E, s, x) => { x.me.cover = true; } });
cr('G', 'Temple Shieldmaid', 4, 2, 6, 'guard', 1, '', 'hum armor longhair shield sword @temple');
cr('G', 'Hymn Leader', 4, 3, 3, '', 2, 'When you gain health, this gets +1/+1.', 'hum robe longhair lute @temple', { onHeal: (E, s, x) => E.buff(s, x.me, 1, 1) });
cr('G', 'Sunsteel Knight', 5, 4, 4, 'guard drain', 2, '', 'hum armor helm sword shield cape @castle');
cr('G', 'White Mare', 5, 4, 5, '', 3, 'Arrive: Your other creatures get +0/+2.', 'stag white @forest', { arrive: (E, s, x) => E.mine(s, x.p).forEach(u => u !== x.me && E.buff(s, u, 0, 2)) });
cr('G', 'High Marshal Aldric', 7, 5, 6, 'guard', 4, 'Arrive: Fill this lane with 1/1 Militia.', 'hum armor crown sword cape beard whitehair @castle', { arrive: (E, s, x) => { while (E.mine(s, x.p, x.lane).length < 4 && E.sum(s, x.p, x.lane, 'militia')); } });
ac('G', 'Call the Militia', 2, 1, 'Summon a 1/1 Militia in each lane.', 'item horn @village', { play: (E, s, x) => { E.sum(s, x.p, 0, 'militia'); E.sum(s, x.p, 1, 'militia'); } });
ac('G', 'Judgement', 4, 1, 'Destroy a creature with 4 or more attack.', 'fx beam @temple', { tgt: 'unit', ok: u => u.atk >= 4, play: (E, s, x) => E.kill(s, E.unit(s, x.t.u)) });
ac('G', 'Kindle Hope', 3, 2, 'Omen. Gain 5 health and draw a card.', 'item candle @temple', { omen: 1, play: (E, s, x) => { E.heal(s, x.p, 5); E.draw(s, x.p, 1); } });
it('G', 'Oathkeeper\'s Shield', 2, 0, 3, 'guard', 1, '+0/+3 and Guard', 'item shield @castle');
su('G', 'Village Chapel', 2, 2, 'At the start of your turn, gain 1 health.', 'place chapel @village', { turn: (E, s, x) => E.heal(s, x.p, 1) });

// ---------- Guile
cr('U', 'Alley Rat', 1, 1, 1, 'lethal', 1, '', 'rat @city');
cr('U', 'Cutpurse', 1, 2, 2, '', 1, 'Plunder: Gain +1/+1.', 'hum leather hood dagger @city', { plunder: (E, s, x) => E.buff(s, x.me, 1, 1) });
cr('U', 'Marsh Adder', 2, 2, 2, 'lethal', 1, '', 'serpent green small @swamp');
cr('U', 'Roofrunner', 2, 2, 2, '', 1, 'Arrive: Move another creature to the other lane.', 'hum leather longhair dagger cape @city', { tgt: 'unit', arrive: (E, s, x) => x.t && E.move(s, E.unit(s, x.t.u)) });
cr('U', 'Thornwood Archer', 3, 2, 2, '', 1, 'Omen. Arrive: Deal 2 damage to an enemy creature.', 'hum leather hood bow @forest', { omen: 1, tgt: 'foe', arrive: (E, s, x) => x.t && E.dmg(s, x.t, 2) });
cr('U', 'Widow of the Web', 3, 1, 4, 'guard lethal', 2, '', 'spider @swamp');
cr('U', 'Highway Queen', 4, 4, 3, '', 2, 'Plunder: Draw a card.', 'hum leather redhair longhair sword cape mask @plain', { plunder: (E, s, x) => E.draw(s, x.p, 1) });
cr('U', 'Shadow Lynx', 4, 4, 4, 'charge', 2, '', 'cat @forest');
cr('U', 'Masked Duelist', 4, 3, 4, '', 1, 'Slay: Draw a card.', 'hum leather hair mask sword @arena', { slay: (E, s, x) => E.draw(s, x.p, 1) });
cr('U', 'Bog Kraken', 6, 5, 6, 'regen', 3, 'Plunder: Gain +2/+2.', 'hydra green @swamp', { plunder: (E, s, x) => E.buff(s, x.me, 2, 2) });
cr('U', 'Nyx, Who Was Never Here', 6, 5, 4, '', 4, 'Cover does not end until this attacks.', 'hum leather hood daggers cape glow @city', { arrive: (E, s, x) => { x.me.cover = true; }, keepCover: 1 });
ac('U', 'Poisoned Cup', 3, 1, 'Destroy a wounded creature.', 'item potion @city', { tgt: 'unit', ok: u => u.hp < u.mhp, play: (E, s, x) => E.kill(s, E.unit(s, x.t.u)) });
ac('U', 'Vanish', 2, 1, 'Return a creature to its owner\'s hand.', 'fx smoke @city', { tgt: 'unit', play: (E, s, x) => E.bounce(s, E.unit(s, x.t.u)) });
ac('U', 'Arrow Rain', 4, 2, 'Omen. Deal 2 damage to every enemy creature in a lane.', 'fx arrows @plain', { omen: 1, tgt: 'lane', play: (E, s, x) => E.foes(s, x.p, x.lane).forEach(u => E.dmg(s, { u: u.u }, 2)) });
it('U', 'Adder\'s Fang', 2, 1, 1, 'lethal', 1, '+1/+1 and Lethal', 'item dagger @swamp');
su('U', 'Smugglers\' Den', 3, 3, 'Once a turn: Move a creature of yours to the other lane. Four uses.', 'place cave @sea', { uses: 4, useTgt: 'ally', use: (E, s, x) => E.move(s, E.unit(s, x.t.u)) });

// ---------- Grave
cr('V', 'Restless Bones', 1, 1, 1, '', 1, 'Last breath: Summon a 1/1 Skeleton.', 'hum bones skull sword @crypt', { last: (E, s, x) => E.sum(s, x.p, x.lane, 'skeleton') });
cr('V', 'Bloodbat Swarm', 2, 2, 1, 'feast', 1, '', 'bats @crypt');
cr('V', 'Grave Digger', 2, 2, 2, '', 2, 'When another creature of yours dies, this gets +1/+0.', 'hum leather hood shovel @graves', { onDeath: (E, s, x) => E.buff(s, x.me, 1, 0) });
cr('V', 'Ember Seer', 3, 2, 3, '', 2, 'Arrive: Gain 1 maximum ember.', 'hum robe hood orb glow @ash', { arrive: (E, s, x) => E.ember(s, x.p, 1) });
cr('V', 'Crypt Sentinel', 3, 2, 5, 'guard', 1, '', 'hum armor skull shield spear @crypt');
cr('V', 'Moss Troll', 4, 3, 4, 'regen', 1, '', 'giant troll bald club @swamp');
cr('V', 'Pale Countess', 4, 3, 3, 'feast', 2, 'Omen.', 'hum robe longhair whitehair crown vampire @castle', { omen: 1 });
cr('V', 'Wailing Wraith', 5, 4, 4, '', 2, 'Arrive: Give an enemy creature -2/-2.', 'wraith @graves', { tgt: 'foe', arrive: (E, s, x) => x.t && E.buff(s, E.unit(s, x.t.u), -2, -2) });
cr('V', 'Barrow King', 6, 5, 6, 'guard', 3, 'Last breath: Summon two 1/1 Skeletons.', 'hum armor skull crown sword cape @crypt', { last: (E, s, x) => { E.sum(s, x.p, x.lane, 'skeleton'); E.sum(s, x.p, x.lane, 'skeleton'); } });
cr('V', 'Hill Giant', 7, 7, 8, '', 1, '', 'giant club beard @mtn');
cr('V', 'Vhar, the Hollow Wyrm', 9, 8, 8, 'drain guard', 4, 'Arrive: Destroy every creature with 2 or less attack.', 'dragon bone big @graves', { arrive: (E, s, x) => [...E.mine(s, 0), ...E.mine(s, 1)].forEach(u => u !== x.me && u.atk <= 2 && E.kill(s, u)) });
ac('V', 'Wither', 2, 1, 'Give a creature -2/-2.', 'fx wither @graves', { tgt: 'unit', play: (E, s, x) => E.buff(s, E.unit(s, x.t.u), -2, -2) });
ac('V', 'Siphon Soul', 4, 1, 'Omen. Deal 3 damage to a creature. Gain 3 health.', 'fx soul @crypt', { omen: 1, tgt: 'unit', play: (E, s, x) => { E.dmg(s, x.t, 3); E.heal(s, x.p, 3); } });
ac('V', 'Raise the Fallen', 5, 3, 'Summon a random creature from your discard pile in a lane.', 'fx hand @graves', { tgt: 'lane', play: (E, s, x) => E.raise(s, x.p, x.lane) });
it('V', 'Bloodletter', 3, 2, 2, 'drain', 2, '+2/+2 and Drain', 'item scythe @crypt');
su('V', 'Ember Shrine', 3, 2, 'When you play this, gain 1 maximum ember. Once a turn: Gain 1 health. Three uses.', 'place altar @ash', { onPlay: (E, s, x) => E.ember(s, x.p, 1), uses: 3, use: (E, s, x) => E.heal(s, x.p, 1) });

// ---------- Wayfarers
cr('N', 'Barley Boar', 2, 2, 2, '', 1, 'Arrive: Gain 1 health.', 'boar gold @plain', { arrive: (E, s, x) => E.heal(s, x.p, 1) });
cr('N', 'Tin Sellsword', 2, 3, 2, '', 1, '', 'hum armor hair sword @village');
cr('N', 'Ferry Witch', 3, 2, 3, '', 2, 'Arrive: Silence a creature.', 'hum robe witchhat lantern @sea', { tgt: 'unit', arrive: (E, s, x) => x.t && E.hush(s, E.unit(s, x.t.u)) });
cr('N', 'Road Warden', 4, 3, 5, '', 1, '', 'hum leather beard spear cape @plain');
cr('N', 'Pack Ogre', 5, 5, 4, 'guard', 1, '', 'giant club bald @mtn');
cr('N', 'Clockwork Colossus', 6, 5, 5, 'ward', 2, '', 'golem brass @forge');
cr('N', 'Old Oak Walker', 7, 5, 9, 'guard', 2, '', 'treant @forest');
it('N', 'Traveller\'s Blade', 1, 1, 1, '', 1, '+1/+1', 'item sword @plain');
ac('N', 'Campfire Tale', 2, 1, 'Draw a card. Gain 1 health.', 'fx campfire @camp', { play: (E, s, x) => { E.draw(s, x.p, 1); E.heal(s, x.p, 1); } });
su('N', 'Merchant Cart', 2, 2, 'Once a turn: Give a creature of yours +1/+0. Two uses.', 'place cart @village', { uses: 2, useTgt: 'ally', use: (E, s, x) => E.buff(s, E.unit(s, x.t.u), 1, 0) });

// ---------- The Crimson Samurai: sworn blades from across the sea (set 2)
const S2 = { set: 2 };
cr('F', 'Wandering Ronin', 2, 3, 2, '', 1, 'Arrive: Gain +1/+1 if this is your only creature in the lane.', 'hum leather sword @plain', { ...S2, arrive: (E, s, x) => E.mine(s, x.p, x.lane).length === 1 && E.buff(s, x.me, 1, 1) });
cr('F', 'Horned Samurai', 3, 3, 3, '', 1, 'Arrive: Gain Charge if you have another creature in this lane.', 'hum armor sword shield @mtn', { ...S2, arrive: (E, s, x) => E.mine(s, x.p, x.lane).length > 1 && E.give(s, x.me, 'charge') });
cr('F', 'Night Blossom', 3, 2, 1, 'charge lethal', 2, '', 'hum leather hood daggers @forest', S2);
cr('F', 'Oni Mask Raider', 4, 4, 2, 'break', 1, '', 'hum leather dagger @ash', S2);
cr('F', 'Naginata Champion', 5, 4, 5, '', 3, 'Slay: Your other creatures in this lane get +1/+1.', 'hum armor spear @castle', { ...S2, slay: (E, s, x) => E.mine(s, x.p, x.lane).forEach(u => u !== x.me && E.buff(s, u, 1, 1)) });
ac('F', 'Quick Draw', 3, 2, 'Deal 2 damage to a creature, or your highest attack if that is more.', 'fx slash @plain', { ...S2, tgt: 'foe', play: (E, s, x) => { const top = E.mine(s, x.p).sort((a, b) => b.atk - a.atk)[0]; E.dmg(s, x.t, Math.max(2, top ? top.atk : 0), top && top.atk > 2 ? top : null); } }); // the creature's own Lethal or Drain counts only when its attack is what hits
it('F', 'Ancestral Katana', 3, 3, 1, 'break', 3, '+3/+1 and Breakthrough', 'item sword @castle', S2);
cr('G', 'Ashigaru', 1, 1, 2, '', 1, 'When you summon another creature, this gets +0/+1.', 'hum armor spear shield @plain', { ...S2, onAlly: (E, s, x) => E.buff(s, x.me, 0, 1) });
cr('G', 'Red Lacquer Samurai', 3, 2, 4, 'guard', 1, 'Last breath: Gain 2 health.', 'hum armor spear shield @castle', { ...S2, last: (E, s, x) => E.heal(s, x.p, 2) });
cr('G', 'War Banner Samurai', 4, 3, 4, '', 2, 'Arrive: Your creatures in the other lane get +1/+0.', 'hum armor banner @plain', { ...S2, arrive: (E, s, x) => E.mine(s, x.p, 1 - x.lane).forEach(u => E.buff(s, u, 1, 0)) });
cr('G', 'Iron Samurai', 4, 3, 5, 'guard', 2, 'When another creature of yours dies, this gets +1/+0.', 'hum armor sword @castle', { ...S2, onDeath: (E, s, x) => E.buff(s, x.me, 1, 0) });
cr('F', 'Crescent Samurai', 2, 3, 1, 'charge', 1, '', 'hum armor sword @mtn', S2);
cr('F', 'Dragon Crest Samurai', 3, 3, 3, '', 2, 'Slay: Draw a card.', 'hum armor helm @storm', { ...S2, slay: (E, s, x) => E.draw(s, x.p, 1) });
cr('G', 'Samurai Captain', 3, 2, 3, '', 2, 'When you summon another creature, it gets +1/+0.', 'hum armor spear banner @plain', { ...S2, onAlly: (E, s, x) => E.buff(s, x.unit, 1, 0) });
cr('G', 'Samurai Warlord', 5, 4, 4, 'guard', 3, 'Arrive: Your other creatures in this lane get Ward.', 'hum armor helm @plain', { ...S2, arrive: (E, s, x) => E.mine(s, x.p, x.lane).forEach(u => u !== x.me && E.give(s, u, 'ward')) });
ac('G', 'Oath of Steel', 4, 3, 'Your creatures in a lane get +1/+1 and Ward.', 'fx banner @castle', { ...S2, tgt: 'lane', play: (E, s, x) => E.mine(s, x.p, x.lane).forEach(u => { E.buff(s, u, 1, 1); E.give(s, u, 'ward'); }) });
su('G', 'Blossom Shrine', 2, 2, 'When a creature of yours dies, gain 2 health.', 'place altar @forest', { ...S2, onDeath: (E, s, x) => E.heal(s, x.p, 2) });

// ---------- Two-house legends
const duo = (h, ...r) => { cr(h[0], ...r); list[list.length - 1].house2 = h[1]; };
duo('FL', 'Kaelin Stormbrand', 5, 4, 4, 'charge', 4, 'When you play an action, deal 1 damage to the enemy hero.', 'hum armor redhair longhair sword glow @storm', { onAction: (E, s, x) => E.dmg(s, { f: 1 - x.p }, 1) });
duo('FG', 'Captain Brannoc', 5, 4, 5, 'rally', 4, 'Arrive: Your creatures in this lane can attack again.', 'hum armor helm banner cape @plain', { arrive: (E, s, x) => E.mine(s, x.p, x.lane).forEach(u => { if (u !== x.me) u.ready = true; }) });
duo('FU', 'Ruska Two-Knives', 4, 4, 3, 'charge', 4, 'Slay: This can attack again.', 'hum leather redhair longhair daggers scar @city', { slay: (E, s, x) => { x.me.ready = true; } });
duo('FV', 'Gorehide Alpha', 6, 6, 5, 'break regen', 4, '', 'wolf dark big @graves');
duo('LG', 'Seraph of the Last Light', 6, 4, 5, 'ward guard', 4, 'Arrive: Gain 4 health.', 'hum armor longhair wings spear glow @temple', { arrive: (E, s, x) => E.heal(s, x.p, 4) });
duo('LU', 'Mother of Mirrors', 5, 3, 4, '', 4, 'Arrive: Draw a card. Plunder: Draw a card.', 'hum robe longhair mask orb @ice', { arrive: (E, s, x) => E.draw(s, x.p, 1), plunder: (E, s, x) => E.draw(s, x.p, 1) });
duo('LV', 'Lich of Saltmere', 6, 4, 6, '', 4, 'When you play an action, summon a 1/1 Skeleton in this lane.', 'hum robe skull crown staff glow @sea', { onAction: (E, s, x) => E.sum(s, x.p, x.lane, 'skeleton') });
duo('GU', 'Silverpaw, Cat of Fortune', 3, 3, 3, '', 4, 'Plunder: Summon a 1/1 Militia in each lane.', 'cat @forest', { plunder: (E, s, x) => { E.sum(s, x.p, 0, 'militia'); E.sum(s, x.p, 1, 'militia'); } });
duo('GV', 'The Merciful Widow', 5, 4, 5, 'drain', 4, 'When you gain health, deal 1 damage to the enemy hero.', 'hum robe hood whitehair scythe @graves', { onHeal: (E, s, x) => E.dmg(s, { f: 1 - x.p }, 1) });
duo('UV', 'Morrow, the Plague Crow', 5, 3, 4, 'lethal', 4, 'Last breath: Deal 2 damage to every enemy creature.', 'raven big @graves', { last: (E, s, x) => E.foes(s, x.p).forEach(u => E.dmg(s, { u: u.u }, 2)) });

duo('FG', 'Hagane, the Oathless Blade', 6, 5, 5, '', 4, 'When another creature of yours dies, this gets +1/+1 and can attack again.', 'hum armor sword @castle', { ...S2, onDeath: (E, s, x) => { E.buff(s, x.me, 1, 1); x.me.ready = true; } });

// ---------- The Wild March: only found in packs, never in a ready-made deck
const S3 = { set: 3 };
cr('F', 'Pike Goblin', 1, 2, 1, '', 1, 'Last breath: Deal 1 damage to the enemy hero.', 'goblin spear', { ...S3, last: (E, s, x) => E.dmg(s, { f: 1 - x.p }, 1) });
cr('F', 'Wolf Rider', 3, 3, 2, 'charge', 1, '', 'goblin wolf', { ...S3 });
cr('F', 'Blaze Ant', 2, 2, 2, '', 1, 'Last breath: Deal 1 damage to every enemy creature in this lane.', 'ant dragon', { ...S3, last: (E, s, x) => E.foes(s, x.p, x.lane).forEach(u => E.dmg(s, { u: u.u }, 1)) });
cr('F', 'Scimitar Reaver', 4, 4, 3, 'rally', 1, '', 'orc sword', { ...S3 });
cr('F', 'Drake Burner', 5, 4, 4, '', 2, 'Arrive: Deal 2 damage.', 'dragon', { ...S3, tgt: 'any', arrive: (E, s, x) => x.t && E.dmg(s, x.t, 2) });
cr('F', 'Siege Slinger', 3, 2, 3, '', 2, 'At the start of your turn, deal 1 damage to the enemy hero.', 'orc bow', { ...S3, turn: (E, s, x) => E.dmg(s, { f: 1 - x.p }, 1) });
cr('F', 'Skull Chieftain', 4, 3, 4, '', 2, 'When another creature of yours dies, deal 1 damage to the enemy hero.', 'orc sword', { ...S3, onDeath: (E, s, x) => E.dmg(s, { f: 1 - x.p }, 1) });
cr('F', 'Drake Blademaster', 5, 4, 5, '', 3, 'Slay: This can attack again.', 'dragon sword', { ...S3, slay: (E, s, x) => { x.me.ready = true; } });
cr('F', 'Walking Furnace', 6, 5, 5, '', 3, 'Arrive: Deal 2 damage to all other creatures in this lane.', 'golem fire', { ...S3, arrive: (E, s, x) => [...E.mine(s, 0, x.lane), ...E.mine(s, 1, x.lane)].forEach(u => u !== x.me && E.dmg(s, { u: u.u }, 2)) });
cr('F', 'Ashkar, the Burning Crown', 7, 6, 6, 'break', 4, 'Arrive: Your other creatures get +2/+0 and Breakthrough.', 'dragon', { ...S3, arrive: (E, s, x) => E.mine(s, x.p).forEach(u => { if (u !== x.me) { E.buff(s, u, 2, 0); E.give(s, u, 'break'); } }) });
cr('L', 'Apprentice Archivist', 2, 2, 3, '', 1, 'When you play an action, this gets +0/+1.', 'hum book', { ...S3, onAction: (E, s, x) => E.buff(s, x.me, 0, 1) });
cr('L', 'Frost Stoat', 1, 1, 2, '', 1, 'Arrive: Shackle an enemy creature with 2 or less attack.', 'cat ice', { ...S3, tgt: 'foe', ok: u => u.atk <= 2, arrive: (E, s, x) => x.t && E.freeze(s, E.unit(s, x.t.u)) });
cr('L', 'Red Magus', 4, 3, 3, '', 1, 'Arrive: Deal 2 damage to an enemy creature.', 'hum staff', { ...S3, tgt: 'foe', arrive: (E, s, x) => x.t && E.dmg(s, x.t, 2) });
cr('L', 'Tide Initiate', 3, 2, 4, 'ward', 1, '', 'mer staff', { ...S3 });
cr('L', 'Jinn of the Dunes', 5, 4, 4, 'ward', 2, 'When you play an action, this gains Ward.', 'jinn orb', { ...S3, onAction: (E, s, x) => E.give(s, x.me, 'ward') });
cr('L', 'Coral Enchantress', 3, 2, 3, '', 2, 'When you play an action, shackle a random enemy creature.', 'mer staff', { ...S3, onAction: (E, s, x) => { const f = E.foes(s, x.p); f.length && E.freeze(s, E.rnd(s, f)); } });
ac('L', 'Read the Stars', 3, 2, 'Deal 2 damage to a random enemy creature. Draw a card.', 'fx spark', { ...S3, play: (E, s, x) => { const f = E.foes(s, x.p); f.length && E.dmg(s, { u: E.rnd(s, f).u }, 2); E.draw(s, x.p, 1); } });
cr('L', 'Grand Magus', 6, 4, 5, '', 3, 'Arrive: Deal 1 damage to every enemy creature. Draw a card.', 'hum staff', { ...S3, arrive: (E, s, x) => { E.foes(s, x.p).forEach(u => E.dmg(s, { u: u.u }, 1)); E.draw(s, x.p, 1); } });
cr('L', 'Yeti of the High Pass', 7, 6, 7, '', 3, 'Arrive: Shackle every enemy creature in this lane.', 'bear giant', { ...S3, arrive: (E, s, x) => E.foes(s, x.p, x.lane).forEach(u => E.freeze(s, u)) });
cr('L', 'The Deep That Dreams', 9, 6, 7, 'ward', 4, 'Arrive: Return every enemy creature in this lane to its owner\'s hand.', 'serpent kraken', { ...S3, arrive: (E, s, x) => E.foes(s, x.p, x.lane).slice().forEach(u => E.bounce(s, u)) });
cr('G', 'Shield Spearman', 2, 1, 4, 'guard', 1, '', 'hum spear', { ...S3 });
cr('G', 'Kite Shield Veteran', 4, 3, 5, 'guard', 1, '', 'hum sword', { ...S3 });
cr('G', 'Chapel Bowman', 3, 2, 3, '', 1, 'Arrive: Deal 1 damage to an enemy creature. Gain 1 health.', 'hum bow', { ...S3, tgt: 'foe', arrive: (E, s, x) => { x.t && E.dmg(s, x.t, 1); E.heal(s, x.p, 1); } });
cr('G', 'Young Fencer', 2, 3, 2, '', 1, 'Arrive: Gain 1 health.', 'hum sword', { ...S3, arrive: (E, s, x) => E.heal(s, x.p, 1) });
cr('G', 'Knight of the Dawn', 5, 4, 5, '', 2, 'Arrive: Give another creature of yours Ward.', 'hum spear stag', { ...S3, tgt: 'ally', arrive: (E, s, x) => x.t && E.give(s, E.unit(s, x.t.u), 'ward') });
cr('G', 'Halberd Sergeant', 4, 3, 4, '', 2, 'Arrive: Your other creatures in this lane get +0/+2.', 'hum spear', { ...S3, arrive: (E, s, x) => E.mine(s, x.p, x.lane).forEach(u => u !== x.me && E.buff(s, u, 0, 2)) });
cr('G', 'Lamplight Priest', 3, 2, 3, '', 2, 'At the start of your turn, gain 1 health.', 'hum staff', { ...S3, turn: (E, s, x) => E.heal(s, x.p, 1) });
cr('G', 'Rider of the White Road', 6, 5, 5, 'drain', 3, 'Arrive: Gain 3 health.', 'hum spear stag', { ...S3, arrive: (E, s, x) => E.heal(s, x.p, 3) });
cr('G', 'Grand Knight of the Vale', 7, 6, 6, 'guard', 3, 'Arrive: Summon two 1/1 Militia in the other lane.', 'hum sword stag', { ...S3, arrive: (E, s, x) => { E.sum(s, x.p, 1 - x.lane, 'militia'); E.sum(s, x.p, 1 - x.lane, 'militia'); } });
cr('G', 'Aurelian, the Gilded King', 8, 6, 8, 'guard', 4, 'At the start of your turn, your other creatures get +1/+1.', 'hum sword', { ...S3, turn: (E, s, x) => E.mine(s, x.p).forEach(u => u !== x.me && E.buff(s, u, 1, 1)) });
cr('U', 'Hooded Cutthroat', 3, 4, 2, '', 1, 'Arrive: Gain Cover.', 'hum club dagger', { ...S3, arrive: (E, s, x) => { x.me.cover = true; } });
cr('U', 'Sand Scorpion', 3, 2, 3, 'lethal', 1, '', 'spider scorpion', { ...S3 });
cr('U', 'River Crocodile', 4, 4, 4, '', 1, 'Slay: Gain 2 health.', 'serpent croc', { ...S3, slay: (E, s, x) => E.heal(s, x.p, 2) });
cr('U', 'Snare Trapper', 2, 2, 2, '', 1, 'Arrive: Give an enemy creature -2/-0.', 'hum bow', { ...S3, tgt: 'foe', arrive: (E, s, x) => x.t && E.buff(s, E.unit(s, x.t.u), -2, 0) });
cr('U', 'Naga Ringcaster', 4, 3, 4, '', 2, 'Plunder: Deal 2 damage to a random enemy creature.', 'serpent bow', { ...S3, plunder: (E, s, x) => { const f = E.foes(s, x.p); f.length && E.dmg(s, { u: E.rnd(s, f).u }, 2); } });
cr('U', 'Silent Knife', 4, 2, 3, 'lethal', 2, 'Arrive: Gain Cover.', 'orc daggers', { ...S3, arrive: (E, s, x) => { x.me.cover = true; } });
ac('U', 'Swap the Bags', 2, 2, 'Move a creature to the other lane. Draw a card.', 'fx smoke', { ...S3, tgt: 'unit', play: (E, s, x) => { E.move(s, E.unit(s, x.t.u)); E.draw(s, x.p, 1); } });
cr('U', 'Spider Matriarch', 5, 3, 5, 'lethal', 3, 'Slay: Gain +1/+1.', 'spider', { ...S3, slay: (E, s, x) => E.buff(s, x.me, 1, 1) });
cr('U', 'Myrmidon of the Coil', 6, 4, 4, 'charge', 3, 'Plunder: Return a random enemy creature to its owner\'s hand.', 'serpent sword', { ...S3, plunder: (E, s, x) => { const f = E.foes(s, x.p); f.length && E.bounce(s, E.rnd(s, f)); } });
cr('U', 'Valerio, Prince of Thieves', 5, 4, 4, '', 4, 'Plunder: Draw two cards.', 'hum sword', { ...S3, plunder: (E, s, x) => E.draw(s, x.p, 2) });
cr('V', 'Bone Archer', 2, 2, 1, '', 1, 'Arrive: Deal 1 damage.', 'bones bow', { ...S3, tgt: 'any', arrive: (E, s, x) => x.t && E.dmg(s, x.t, 1) });
cr('V', 'Walking Corpse', 3, 3, 2, '', 1, 'Last breath: Summon a 1/1 Skeleton.', 'club', { ...S3, last: (E, s, x) => E.sum(s, x.p, x.lane, 'skeleton') });
cr('V', 'Hungry Ghoul', 4, 3, 4, '', 1, 'Slay: Gain 3 health.', 'troll club', { ...S3, slay: (E, s, x) => E.heal(s, x.p, 3) });
cr('V', 'Cinderbat', 1, 1, 1, 'drain', 1, '', 'bats', { ...S3 });
cr('V', 'Bloodsworn Adept', 2, 1, 3, 'feast', 1, '', 'hum robe @crypt', { ...S3 });
cr('G', 'Sister of the Red Vigil', 3, 2, 3, 'feast guard', 2, '', 'hum robe longhair woman @chapel', { ...S3 });
cr('V', 'Hungering Necromancer', 6, 4, 6, 'feast', 3, 'Arrive: Your other creatures with Drain get +1/+1.', 'hum robe staff @crypt', { ...S3, arrive: (E, s, x) => E.mine(s, x.p).filter(u => u !== x.me && (u.kw.drain || u.kw.feast)).forEach(u => E.buff(s, u, 1, 1)) });
cr('V', 'The Thirst Eternal', 7, 5, 5, 'feast break', 4, 'Arrive: Your other creatures gain Drain +1/+1.', 'lich crown @crypt', { ...S3, arrive: (E, s, x) => E.mine(s, x.p).filter(u => u !== x.me).forEach(u => E.give(s, u, 'feast')) });
su('N', 'Banner of the March', 4, 3, 'Every creature you summon gets Charge.', 'place flag @plain', { ...S3, onAlly: (E, s, x) => E.give(s, x.unit, 'charge') });
su('L', 'Hall of Mirrors', 3, 2, 'Every creature you summon gets Ward.', 'place mirror @tower', { ...S3, onAlly: (E, s, x) => E.give(s, x.unit, 'ward') });
su('G', 'Briar Shrine', 3, 2, 'Every creature you summon gets Thorns.', 'place tree @forest', { ...S3, onAlly: (E, s, x) => E.give(s, x.unit, 'thorns') });
su('F', 'Windrunner Camp', 6, 3, 'Every creature you summon gets Swift.', 'place camp @plain', { ...S3, onAlly: (E, s, x) => E.give(s, x.unit, 'swift') });
su('U', "Thieves' Guildhall", 3, 2, 'At the start of your turn, a random creature of yours gets Lethal.', 'place hall @city', { ...S3, turn: (E, s, x) => { const u = E.rnd(s, E.mine(s, x.p).filter(u => !u.kw.lethal)); u && E.give(s, u, 'lethal'); } });
cr('F', 'Twinblade Duelist', 3, 2, 3, 'swift', 2, '', 'hum leather sword @desert', { ...S3 });
cr('G', 'Thornback Warden', 5, 3, 6, 'thorns guard', 2, '', 'wose tree @forest', { ...S3 });
cr('V', 'The Unsleeping Crown', 6, 4, 6, 'vigil guard', 3, 'Arrive: Your other creatures gain Vigil.', 'lich crown @crypt', { ...S3, arrive: (E, s, x) => E.mine(s, x.p).filter(u => u !== x.me).forEach(u => E.give(s, u, 'vigil')) });
cr('F', 'Solflare, the Twice-Risen', 6, 4, 4, 'swift vigil', 4, 'Arrive: Deal 2 damage to every enemy creature in this lane.', 'fairy fire @ash', { ...S3, arrive: (E, s, x) => E.foes(s, x.p, x.lane).forEach(u => E.dmg(s, { u: u.u }, 2)) });
cr('V', 'Skeletal Rider', 4, 4, 3, 'charge', 2, 'Last breath: Summon a 1/1 Skeleton.', 'bones stag', { ...S3, last: (E, s, x) => E.sum(s, x.p, x.lane, 'skeleton') });
cr('V', 'Bone Collector', 3, 2, 3, '', 2, 'When another creature of yours dies, gain 1 health.', 'bones staff', { ...S3, onDeath: (E, s, x) => E.heal(s, x.p, 1) });
cr('V', 'Faceless Nightgaunt', 5, 4, 4, '', 2, 'Arrive: Give every enemy creature in this lane -1/-1.', 'wraith', { ...S3, arrive: (E, s, x) => E.foes(s, x.p, x.lane).forEach(u => E.buff(s, u, -1, -1)) });
cr('V', 'Crimson Deathblade', 5, 6, 3, 'break', 3, 'Slay: Gain +0/+2.', 'bones axe', { ...S3, slay: (E, s, x) => E.buff(s, x.me, 0, 2) });
cr('V', 'Revenant Captain', 6, 5, 5, 'guard', 3, 'When another creature of yours dies, this gets +1/+1.', 'bones axe', { ...S3, onDeath: (E, s, x) => E.buff(s, x.me, 1, 1) });
cr('V', 'Azhra, Who Rules Below', 8, 6, 6, '', 4, 'Arrive: Summon a random creature from your discard pile in each lane.', 'bones staff', { ...S3, arrive: (E, s, x) => { E.raise(s, x.p, 0); E.raise(s, x.p, 1); } });
cr('N', 'Caravan Guard', 3, 2, 5, '', 1, '', 'hum spear', { ...S3 });
cr('N', 'Wild Mustang', 4, 3, 3, 'charge', 1, '', 'stag', { ...S3 });
cr('N', 'Desert Falconer', 3, 2, 3, '', 1, 'Arrive: Deal 1 damage to an enemy creature.', 'hum raven', { ...S3, tgt: 'foe', arrive: (E, s, x) => x.t && E.dmg(s, x.t, 1) });
cr('N', 'Rock Thrower', 5, 4, 4, '', 1, 'Arrive: Deal 1 damage to every enemy creature in the other lane.', 'troll hammer', { ...S3, arrive: (E, s, x) => E.foes(s, x.p, 1 - x.lane).forEach(u => E.dmg(s, { u: u.u }, 1)) });
cr('N', 'Frostback Armadillo', 5, 2, 8, 'guard', 2, '', 'boar', { ...S3 });
cr('N', 'Gryphon Rider', 5, 4, 3, '', 2, 'Arrive: Return an enemy creature with 2 or less attack to its owner\'s hand.', 'griffin', { ...S3, tgt: 'foe', ok: u => u.atk <= 2, arrive: (E, s, x) => x.t && E.bounce(s, E.unit(s, x.t.u)) });
cr('N', 'Deep Road Explorer', 4, 2, 4, '', 2, 'Arrive: Draw a card.', 'dwarf axe', { ...S3, arrive: (E, s, x) => E.draw(s, x.p, 1) });
cr('N', 'Lord Under the Hill', 7, 5, 6, '', 3, 'Arrive: Your other creatures get +1/+1.', 'dwarf axe', { ...S3, arrive: (E, s, x) => E.mine(s, x.p).forEach(u => u !== x.me && E.buff(s, u, 1, 1)) });
cr('N', 'Mud Colossus', 6, 6, 5, 'regen', 3, '', 'golem', { ...S3 });
cr('N', 'The Roc, Who Carries Ships', 8, 7, 6, 'charge', 4, '', 'griffin', { ...S3 });

// ---------- Weapons and armour. set 4: free to use from the start. set 3: found in packs
const S4 = { set: 4 };
it('F', 'Gatebreaker Hammer', 4, 3, 2, 'break', 2, '+3/+2 and Breakthrough', 'item hammer', S4);
it('F', 'Reaver\'s Crescent', 3, 4, 0, '', 1, '+4/+0', 'item axe', S3);
it('F', 'Headsman\'s Halberd', 5, 3, 2, '', 3, '+3/+2. Slay: This can attack again.', 'item axe', { ...S3, slay: (E, s, x) => { x.me.ready = true; } });
it('L', 'Scholar\'s Rapier', 3, 2, 1, '', 2, '+2/+1. Plunder: Draw a card.', 'item sword', { ...S4, plunder: (E, s, x) => E.draw(s, x.p, 1) });
it('L', 'Star Mace', 2, 1, 1, '', 1, '+1/+1. Draw a card.', 'item hammer', { ...S3, attach: (E, s, x) => E.draw(s, x.p, 1) });
it('L', 'Mirror Shield', 3, 0, 3, 'ward', 2, '+0/+3 and Ward', 'item shield', S3);
it('G', 'Tourney Helm', 2, 1, 2, '', 1, '+1/+2. Gain 1 health.', 'item shield', { ...S4, attach: (E, s, x) => E.heal(s, x.p, 1) });
it('G', 'Shield of the Long March', 4, 1, 4, 'guard', 2, '+1/+4 and Guard', 'item shield', S3);
it('G', 'Dawnkeeper', 5, 4, 3, 'drain', 3, '+4/+3 and Drain', 'item sword', S3);
it('U', 'Corsair\'s Crossbow', 3, 1, 1, '', 2, '+1/+1. Deal 2 damage to a random enemy creature.', 'item bow', { ...S4, attach: (E, s, x) => { const f = E.foes(s, x.p); f.length && E.dmg(s, { u: E.rnd(s, f).u }, 2); } });
it('U', 'Lion\'s Tooth', 1, 1, 0, '', 1, '+1/+0. Slay: Draw a card.', 'item dagger', { ...S3, slay: (E, s, x) => E.draw(s, x.p, 1) });
it('U', 'The Vizier\'s Sabre', 4, 3, 1, 'charge', 3, '+3/+1 and Charge', 'item sword', S3);
it('V', 'Barrow Blade', 2, 2, 0, '', 1, '+2/+0. Last breath: Summon a 1/1 Skeleton.', 'item sword', { ...S4, last: (E, s, x) => E.sum(s, x.p, x.lane, 'skeleton') });
it('V', 'Grave Iron', 3, 2, 2, '', 2, '+2/+2. Last breath: Give a random creature of yours +2/+2.', 'item hammer', { ...S3, last: (E, s, x) => { const m = E.mine(s, x.p).filter(u => u !== x.me && u.hp > 0); m.length && E.buff(s, E.rnd(s, m), 2, 2); } });
it('V', 'Wyrmtongue', 5, 4, 3, 'drain lethal', 4, '+4/+3, Drain and Lethal', 'item sword', S3);
it('N', 'Iron Gauntlet', 2, 2, 1, '', 1, '+2/+1', 'item hammer', S4);
it('N', 'Caravan Shield', 3, 1, 2, 'regen', 2, '+1/+2 and Regenerate', 'item shield', S3);
it('N', 'Twin Blades', 3, 1, 1, '', 3, '+1/+1. This can attack at once, even if it already has.', 'item sword', { ...S3, attach: (E, s, x) => { if (!x.me.frozen) x.me.ready = true; } });

// ---------- The Long Dark: cards that only the story unlocks. Drawn in ink, like its pages
const S5 = { set: 5 };
ac('U', 'Loaded Dice', 2, 2, 'Draw a card, then give a random creature in your hand +2/+2.', 'spell', { ...S5, play: (E, s, x) => { E.draw(s, x.p, 1); const c = s.p[x.p].hand.filter(k => CARDS[k.id].type === 'creature'); if (c.length) { const k = E.rnd(s, c); k.a += 2; k.h += 2; } } });
it('N', 'The Heart-Coal', 3, 2, 1, '', 3, '+2/+1. Last breath: Deal 3 damage to the enemy hero.', 'item', { ...S5, last: (E, s, x) => E.dmg(s, { f: 1 - x.p }, 3) });
ac('G', 'Turnip Delivery', 3, 2, 'Summon a 1/1 Militia in each lane. Draw a card.', 'spell', { ...S5, play: (E, s, x) => { E.sum(s, x.p, 0, 'militia'); E.sum(s, x.p, 1, 'militia'); E.draw(s, x.p, 1); } });
su('G', 'The Last Gate', 3, 3, 'When you summon a creature with Guard, give it +1/+2.', 'spell', { ...S5, onAlly: (E, s, x) => { if (x.unit.kw.guard) E.buff(s, x.unit, 1, 2); } });
su('G', "Elin's Vigil", 2, 2, 'When a creature of yours dies, gain 2 health.', 'spell', { ...S5, onDeath: (E, s, x) => E.heal(s, x.p, 2) });
ac('G', 'Hold the Door', 5, 3, 'Give your creatures in a lane +1/+3 and Guard.', 'spell', { ...S5, tgt: 'lane', play: (E, s, x) => E.mine(s, x.p, x.lane).forEach(u => { E.buff(s, u, 1, 3); E.give(s, u, 'guard'); }) });
ac('L', 'Letter Forty-Two', 2, 2, 'Deal 1 damage to a creature. Draw a card.', 'spell', { ...S5, tgt: 'unit', play: (E, s, x) => { E.dmg(s, x.t, 1); E.draw(s, x.p, 1); } });
it('L', "Ysolde's Staff", 4, 2, 2, 'ward', 3, '+2/+2 and Ward. Draw a card.', 'item', { ...S5, attach: (E, s, x) => E.draw(s, x.p, 1) });
ac('V', 'Low Tide Lesson', 4, 3, 'Fill one of your lanes with 1/1 Skeletons.', 'spell', { ...S5, tgt: 'lane', play: (E, s, x) => { while (E.mine(s, x.p, x.lane).length < 4 && E.sum(s, x.p, x.lane, 'skeleton')); } });
ac('L', 'Examination', 3, 2, 'Silence an enemy creature, then deal 2 damage to it.', 'spell', { ...S5, tgt: 'foe', play: (E, s, x) => { E.hush(s, E.unit(s, x.t.u)); E.dmg(s, x.t, 2); } });
ac('U', "Morrow's Warning", 2, 2, 'Shackle an enemy creature. Draw a card.', 'spell', { ...S5, tgt: 'foe', play: (E, s, x) => { E.freeze(s, E.unit(s, x.t.u)); E.draw(s, x.p, 1); } });
cr('V', 'A Murder of Crows', 4, 3, 3, '', 3, 'Arrive: Deal 1 damage to all enemy creatures in this lane.', 'bird', { ...S5, arrive: (E, s, x) => E.foes(s, x.p, x.lane).forEach(u => E.dmg(s, { u: u.u }, 1)) });
cr('G', 'Silverpaw, All In', 5, 4, 4, '', 4, 'Arrive: Give every creature in your hand +1/+1. Draw a card.', 'cat', { ...S5, arrive: (E, s, x) => { E.draw(s, x.p, 1); s.p[x.p].hand.forEach(c => { if (CARDS[c.id].type === 'creature') { c.a++; c.h++; } }); } });
cr('U', 'Ruska, Third Time Lucky', 5, 4, 4, 'charge', 4, 'Slay: Gain Ward. Plunder: Draw a card.', 'hum', { ...S5, slay: (E, s, x) => E.give(s, x.me, 'ward'), plunder: (E, s, x) => E.draw(s, x.p, 1) });
cr('G', 'Vhar, Warm Again', 9, 7, 8, 'guard', 4, 'Arrive: Gain 5 health and give your other creatures +1/+1.', 'dragon', { ...S5, arrive: (E, s, x) => { E.heal(s, x.p, 5); E.mine(s, x.p).forEach(u => u !== x.me && E.buff(s, u, 1, 1)); } });
cr('V', 'Vhar and the Thief', 8, 6, 8, 'drain', 4, 'At the start of your turn, shackle a random enemy creature.', 'dragon', { ...S5, turn: (E, s, x) => { const f = E.foes(s, x.p); if (f.length) E.freeze(s, E.rnd(s, f)); } });

// ---------- Monsters (set 6): wild elemental creatures, found in Monster packs. Families share a nature and grow from small to huge
const S9 = { set: 9 }, S6 = { set: 6 }, one = (E, s, x, n) => { const f = E.foes(s, x.p); f.length && E.dmg(s, { u: E.rnd(s, f).u }, n); };
cr('F', 'Slagling', 1, 1, 3, '', 1, '', 'monster golem fire', S6);
cr('F', 'Cinderclaw', 2, 3, 2, '', 1, 'Last breath: Deal 1 damage to the enemy hero.', 'monster scorpion fire', { ...S6, last: (E, s, x) => E.dmg(s, { f: 1 - x.p }, 1) });
cr('F', 'Magmatail', 4, 5, 3, 'break', 2, '', 'monster scorpion fire', S6);
cr('F', 'Furnace Maw', 5, 4, 5, 'regen', 2, '', 'monster golem fire', S6);
cr('F', 'Calderax', 7, 6, 6, '', 3, 'Arrive: Deal 2 damage to every enemy creature in this lane.', 'monster scorpion fire', { ...S6, arrive: (E, s, x) => E.foes(s, x.p, x.lane).forEach(u => E.dmg(s, { u: u.u }, 2)) });
cr('F', 'Pyrequeen, Mother of Sparks', 7, 5, 6, '', 4, 'At the start of your turn, deal 1 damage to every enemy creature.', 'monster ant fire', { ...S6, turn: (E, s, x) => E.foes(s, x.p).forEach(u => E.dmg(s, { u: u.u }, 1)) });
cr('L', 'Snapfin', 1, 2, 1, '', 1, '', 'monster fish', S6);
cr('L', 'Flurrikin', 2, 1, 3, '', 2, 'Arrive: Shackle an enemy creature.', 'monster ice golem', { ...S6, tgt: 'foe', arrive: (E, s, x) => x.t && E.freeze(s, E.unit(s, x.t.u)) });
cr('L', 'Rillwhale', 3, 2, 4, '', 1, 'Plunder: Draw a card.', 'monster fish', { ...S6, plunder: (E, s, x) => E.draw(s, x.p, 1) });
cr('L', 'Sparkwyrm', 3, 3, 2, '', 1, 'Arrive: Deal 1 damage to a random enemy creature.', 'monster dragon small', { ...S6, arrive: (E, s, x) => one(E, s, x, 1) });
cr('L', 'Maulfin', 4, 4, 3, '', 2, 'Slay: Draw a card.', 'monster fish', { ...S6, slay: (E, s, x) => E.draw(s, x.p, 1) });
cr('L', 'Rimejaw', 6, 5, 5, '', 3, 'Arrive: Shackle every enemy creature in this lane.', 'monster ice golem', { ...S6, arrive: (E, s, x) => E.foes(s, x.p, x.lane).forEach(u => E.freeze(s, u)) });
cr('L', 'Stormcrest, the Living Tempest', 8, 6, 6, '', 4, 'Arrive: Deal 2 damage to every enemy creature.', 'monster dragon big', { ...S6, arrive: (E, s, x) => E.foes(s, x.p).forEach(u => E.dmg(s, { u: u.u }, 2)) });
cr('G', 'Sunfledge', 1, 1, 1, 'ward', 1, '', 'monster bird', S6);
cr('G', 'Shardillo', 2, 1, 4, 'guard', 1, '', 'monster boar', S6);
cr('G', 'Mossprowl', 2, 2, 2, '', 1, 'Arrive: Gain 2 health.', 'monster cat', { ...S6, arrive: (E, s, x) => E.heal(s, x.p, 2) });
cr('G', 'Dawntalon', 4, 3, 4, 'feast', 2, '', 'monster bird', S6);
cr('V', 'Gravewing', 3, 2, 2, 'feast', 1, '', 'monster bat', S6);
cr('U', 'Mirelurk Leech', 4, 3, 4, 'feast', 2, '', 'monster serpent', S6);
cr('U', 'Spinecrab', 2, 1, 3, 'thorns', 1, '', 'monster crab', S6);
cr('G', 'Briarmane', 5, 4, 6, 'guard', 2, '', 'monster cat', S6);
cr('G', 'Titanshell', 6, 4, 7, 'guard', 3, 'Arrive: Your other creatures get +0/+2.', 'monster boar', { ...S6, arrive: (E, s, x) => E.mine(s, x.p).forEach(u => u !== x.me && E.buff(s, u, 0, 2)) });
cr('G', 'Grovemaw', 8, 7, 9, 'guard', 3, 'At the start of your turn, gain 2 health.', 'monster bear', { ...S6, turn: (E, s, x) => E.heal(s, x.p, 2) });
cr('G', 'Aureole, Who Brings the Morning', 7, 5, 6, 'ward', 4, 'Arrive: Give your other creatures Ward.', 'monster stag', { ...S6, arrive: (E, s, x) => E.mine(s, x.p).forEach(u => u !== x.me && E.give(s, u, 'ward')) });
cr('U', 'Mirenymph', 2, 1, 2, '', 2, 'Last breath: Add a Glimmerwing to your hand.', 'monster spider', { ...S6, last: (E, s, x) => E.fetch(s, x.p, 'glimmerwing') });
cr('U', 'Venomleap', 3, 2, 2, 'lethal', 1, 'Arrive: Gain Cover.', 'monster frog', { ...S6, arrive: (E, s, x) => { x.me.cover = true; } });
cr('U', 'Jewelback', 3, 2, 5, '', 1, '', 'monster spider', S6);
cr('U', 'Glimmerwing', 4, 4, 3, '', 2, 'Arrive: Gain Cover. Plunder: Draw a card.', 'monster spider', { ...S6, arrive: (E, s, x) => { x.me.cover = true; }, plunder: (E, s, x) => E.draw(s, x.p, 1) });
cr('U', 'Fathomlash', 6, 5, 4, '', 3, "Arrive: Return an enemy creature to its owner's hand.", 'monster serpent kraken', { ...S6, tgt: 'foe', arrive: (E, s, x) => x.t && E.bounce(s, E.unit(s, x.t.u)) });
cr('U', 'Nettlecrown, Queen of the Reef', 7, 5, 6, '', 4, 'Arrive: Give every enemy creature -2/-0.', 'monster serpent', { ...S6, arrive: (E, s, x) => E.foes(s, x.p).forEach(u => E.buff(s, u, -2, 0)) });
cr('V', 'Shriekling', 1, 2, 1, '', 1, 'Last breath: Gain 1 health.', 'monster bats', { ...S6, last: (E, s, x) => E.heal(s, x.p, 1) });
cr('V', 'Gloomwing', 2, 2, 2, '', 1, 'Last breath: Deal 1 damage to a random enemy creature.', 'monster bird', { ...S6, last: (E, s, x) => one(E, s, x, 1) });
cr('V', 'Duskfoal', 3, 3, 3, '', 1, '', 'monster stag', S6);
cr('V', 'Omenbeak', 5, 4, 4, '', 2, 'Arrive: Give an enemy creature -2/-2.', 'monster bird', { ...S6, tgt: 'foe', arrive: (E, s, x) => x.t && E.buff(s, E.unit(s, x.t.u), -2, -2) });
cr('V', 'Dreadtusk', 6, 6, 5, 'break', 3, 'Slay: Gain +1/+1.', 'monster boar', { ...S6, slay: (E, s, x) => E.buff(s, x.me, 1, 1) });
cr('V', 'Nocturnyx, the Night That Runs', 8, 6, 6, 'charge', 4, 'Slay: This can attack again.', 'monster stag', { ...S6, slay: (E, s, x) => { x.me.ready = true; } });
cr('N', 'Cragmouse', 2, 2, 3, '', 1, '', 'monster rat', S6);
cr('N', 'Thunderhoof', 5, 5, 3, 'charge', 2, '', 'monster stag', S6);
cr('N', 'Prismaw, Mother of Monsters', 9, 7, 8, '', 4, 'When you summon another creature, it gets +2/+2.', 'monster dragon big', { ...S6, onAlly: (E, s, x) => E.buff(s, x.unit, 2, 2) });

// ---------- Spirit samurai (set 7), found in Samurai packs
const S7 = { set: 7 };
cr('F', 'Flame-Soul Samurai', 4, 5, 3, '', 2, 'Last breath: Deal 2 damage to a random enemy creature.', 'hum sword', { ...S7, last: (E, s, x) => one(E, s, x, 2) });
cr('L', 'Frost-Oath Samurai', 5, 3, 6, 'guard', 2, 'Arrive: Shackle a random enemy creature.', 'hum sword', { ...S7, arrive: (E, s, x) => { const f = E.foes(s, x.p); f.length && E.freeze(s, E.rnd(s, f)); } });
cr('L', 'Storm-Drum Samurai', 6, 5, 5, '', 3, 'Arrive: Your other creatures in this lane get +1/+0 and Charge.', 'hum sword', { ...S7, arrive: (E, s, x) => E.mine(s, x.p, x.lane).forEach(u => { if (u !== x.me) { E.buff(s, u, 1, 0); E.give(s, u, 'charge'); } }) });
cr('G', 'Blossom Spirit', 3, 2, 4, '', 2, 'When another creature of yours dies, gain 2 health.', 'hum sword', { ...S7, onDeath: (E, s, x) => E.heal(s, x.p, 2) });
cr('V', 'Shadow of the Ninth Gate', 5, 5, 3, 'lethal', 3, 'Arrive: Gain Cover.', 'hum sword', { ...S7, arrive: (E, s, x) => { x.me.cover = true; } });
cr('F', 'Kagutsuro, the Burning Oath', 8, 7, 6, 'break', 4, 'Slay: Deal 3 damage to the enemy hero.', 'hum sword', { ...S7, slay: (E, s, x) => E.dmg(s, { f: 1 - x.p }, 3) });

// ---------- Elemental weapons (set 8), found in Weapons packs
const S8 = { set: 8 };
it('F', 'Emberfang', 3, 3, 1, '', 2, '+3/+1. Deal 1 damage to a random enemy creature.', 'item sword fire', { ...S8, attach: (E, s, x) => one(E, s, x, 1) });
it('L', "Winter's Needle", 3, 2, 1, '', 2, '+2/+1. Shackle a random enemy creature.', 'item sword ice', { ...S8, attach: (E, s, x) => { const f = E.foes(s, x.p); f.length && E.freeze(s, E.rnd(s, f)); } });
it('F', 'Thunderhead Maul', 6, 5, 3, 'break', 4, '+5/+3 and Breakthrough. Deal 2 damage to every enemy creature in this lane.', 'item hammer', { ...S8, attach: (E, s, x) => E.foes(s, x.p, x.me.lane).forEach(u => E.dmg(s, { u: u.u }, 2)) });
it('U', 'Thornbow', 2, 1, 1, 'lethal', 3, '+1/+1 and Lethal', 'item bow', S8);
it('V', 'Duskreaver', 4, 4, 1, 'feast', 3, '+4/+1 and Drain +1/+1', 'item axe', S8);
it('F', 'Twinfang Sabres', 3, 1, 1, 'swift', 2, '+1/+1 and Swift', 'item sword', S8);
it('G', 'Briarguard Mail', 3, 0, 3, 'thorns', 2, '+0/+3 and Thorns', 'item armor', S8);
it('L', 'Everwatch Helm', 2, 0, 2, 'vigil', 1, '+0/+2 and Vigil', 'item helm', S8);
it('U', 'Tempest Glaive', 5, 3, 2, 'swift break', 3, '+3/+2, Swift and Breakthrough', 'item spear', S8);
it('N', 'Thornbrand', 2, 2, 0, 'thorns', 1, '+2/+0 and Thorns', 'item club', S8);
it('G', 'Prism Ward', 3, 0, 4, 'ward', 2, '+0/+4 and Ward', 'item shield', S8);

// ---------- draft-only legendaries: won by beating the boss of a draft run, never found in packs
cr('F', 'The Red Marshal', 7, 5, 6, 'charge break', 4, 'Arrive: Your other creatures get +1/+0 and Swift.', 'hum armor helm crest @ash', { ...S9, arrive: (E, s, x) => E.mine(s, x.p).filter(u => u !== x.me).forEach(u => { E.buff(s, u, 1, 0); E.give(s, u, 'swift'); }) });
cr('L', 'The Lantern Archivist', 5, 3, 6, 'ward', 4, 'Arrive: Draw 3 cards.', 'hum robe book @tower', { ...S9, arrive: (E, s, x) => E.draw(s, x.p, 3) });
cr('G', 'Mother Halwen, the Thornmother', 6, 3, 7, 'guard thorns vigil', 4, 'Arrive: Your hero heals 6, and your other creatures heal to full.', 'hum robe woman white @chapel', { ...S9, arrive: (E, s, x) => { E.heal(s, x.p, 6); E.mine(s, x.p).forEach(u => { u.hp = Math.max(u.hp, u.mhp); }); } });
cr('U', 'Pell, Prince of Thieves', 4, 3, 3, 'swift lethal', 4, 'Plunder: Draw a card.', 'hum hood cloak @city', { ...S9, plunder: (E, s, x) => E.draw(s, x.p, 1) });
cr('V', 'Mornveil, the Hungering Dark', 7, 5, 5, 'feast ward', 4, 'Arrive: Deal 2 damage to every enemy creature.', 'lich robe skull @crypt', { ...S9, arrive: (E, s, x) => E.foes(s, x.p).forEach(u => E.dmg(s, { u: u.u }, 2)) });
cr('N', 'The Wanderer at the Gate', 4, 4, 4, 'swift ward', 4, 'Arrive: Summon a 1/1 Militia in the other lane.', 'hum armor knight @gate', { ...S9, arrive: (E, s, x) => E.sum(s, x.p, 1 - x.lane, 'militia') });

// ---------- Tokens (made by other cards, not collectable)
cr('G', 'Militia', 1, 1, 1, '', 0, '', 'hum leather helm spear @village', { token: 1 });
cr('V', 'Skeleton', 1, 1, 1, '', 0, '', 'hum bones skull @crypt', { token: 1 });

const CARDS = {};
list.forEach(c => { CARDS[c.id] = c; });
// The samurai re-theme: cards keep their ids (and so saves and decks), but some take the name of the Japanese subject
// their woodblock print shows.
const RENAMED = {"ridge-wolf": "Ridge Kitsune", "gorehide-alpha": "Kitsune Dancer", "cinder-pup": "Fox-Fire Kit", "wolf-rider": "Fox-Fire Rider", "alley-rat": "Benzaiten", "cragmouse": "Seimenjū", "bonebreaker-bear": "Kintarō's Bear", "blaze-ant": "Ember Centipede", "sand-scorpion": "Dune Tiger", "frost-stoat": "Winter Bridge Watcher", "frostback-armadillo": "Frost Tortoise", "shardillo": "Shard Tortoise", "titanshell": "Elder Tortoise", "jewelback": "Jewel Carp", "maulfin": "Maul Carp", "snapfin": "Snapping Carp", "rillwhale": "Great Whale", "fathomlash": "Fathom Dragon", "river-crocodile": "Kameido Carp", "magmatail": "Fire Dragon of the Peak", "slagling": "Onibi Wisp", "furnace-maw": "Furnace Oni", "walking-furnace": "Great Fire Spirit", "glimmerwing": "Glimmer Dragonfly", "gloomwing": "Night Heron", "gravewing": "Grave Hawk", "omenbeak": "Omen Owl", "sunfledge": "Sun Crane", "shriekling": "Shrieking Tengu", "venomleap": "Venomblade Rōnin", "mossprowl": "Moss Tanuki", "grovemaw": "Forest Tengu", "mirenymph": "Blade-Whetter Shōki", "mirelurk-leech": "Mire Serpent", "faceless-nightgaunt": "The Old Badger", "prismaw-mother-of-monsters": "Prismaw, Yōkai Mother", "duskfoal": "Dusk Colt", "flurrikin": "Oiwa of the Lantern", "rimejaw": "Goblin-Queller Shōki", "clockwork-colossus": "Iron Oni", "mirror-golem": "Okiku of the Well", "moss-troll": "Moss Oni", "hill-giant": "Carp Slayer", "pack-ogre": "Pack Oni", "pike-goblin": "Pike Tengu", "yeti-of-the-high-pass": "High Pass Shōki", "skull-chieftain": "Tengu Chieftain", "lich-of-saltmere": "Salt Witch of the Shore", "hungering-necromancer": "Takiyasha the Witch", "pale-countess": "Pale Princess", "grand-magus": "Grand Sage", "red-magus": "Red Sage", "hedge-conjurer": "Inari's Conjurer", "storm-caller": "Carp-Riding Immortal", "rune-keeper": "Sutra Keeper", "candle-scribe": "Snowbound Priest", "apprentice-archivist": "Acolyte Archivist", "ember-seer": "Ember Monk", "bloodsworn-adept": "Blood Monk", "tide-initiate": "Samurai Wife", "hymn-leader": "Tide Priest", "seraph-of-the-last-light": "Kannon of Last Light", "jinn-of-the-dunes": "White Splash", "knight-of-the-dawn": "Votive Ema", "grand-knight-of-the-vale": "General of the Vale", "sunsteel-knight": "Sunsteel Rider", "kite-shield-veteran": "Shield Veteran", "lantern-squire": "Lantern Bearer", "forge-hand": "Swordsmith", "tin-sellsword": "Tin Rōnin", "nettlecrown-queen-of-the-reef": "Otohime of the Reef", "spider-matriarch": "Jorōgumo", "naga-ringcaster": "Serpent Priestess", "myrmidon-of-the-coil": "Serpent Guard", "bog-kraken": "Bog Octopus", "blossom-spirit": "Sakura Spirit", "old-oak-walker": "Old Pine Spirit", "thornback-warden": "Thorn Pine Warden", "griffin-scout": "Hawk Scout", "gryphon-rider": "Hawk Rider", "glass-familiar": "Glass Hawk", "dawntalon": "Dawn Hawk", "highway-queen": "Highway Fox-Wife", "briarmane": "Briar Hound", "temple-shieldmaid": "Goatherd Maiden", "a-murder-of-crows": "Bullfinch Flock", "dreadtusk": "Bull-Headed Shrike", "mud-colossus": "Urashima's Tortoise", "chapel-bowman": "Catalpa Bow Maiden", "rider-of-the-white-road": "Rider from Yokohama", "frostwing": "Dragon Warden", "ferry-witch": "Pillow Book Lady", "field-medic": "Sado Snow Hermit", "archive-warden": "Snake General", "the-lantern-archivist": "Lantern Dancers", "thornwood-archer": "Palace Attendant", "siege-slinger": "Ichinotani Raiders", "redmane-raider": "Benkei of Gojo", "torchbearer": "Lantern Maid", "samurai-captain": "Court Poets", "thunderhoof": "White Horse Rider", "white-mare": "Kiku Spirit", "tuskmaw": "Yoshiwara Courtesan", "pitfighter": "Night Raid Rōnin", "warpath-chanter": "Sazai Hall Keeper", "scarlet-berserker": "Pine Road Pilgrims", "spellblade": "Bridge Rōnin", "tempest-serpent": "Kiyohime", "cutpurse": "Li Kui", "shadow-lynx": "Third Princess", "horned-samurai": "Taira Warship", "oni-mask-raider": "Lady Saishin", "snare-trapper": "Snowbound Retainers", "sister-of-the-red-vigil": "Rain-Road Wanderer", "skeletal-rider": "Mounted Archer", "wild-mustang": "River Ferry", "desert-falconer": "Gilded Hawk", "deep-road-explorer": "Tattooed Brawler", "restless-bones": "Cloud Demons", "barley-boar": "Waterfall Ascetic", "bone-archer": "Proud Courtesan", "walking-corpse": "Mother and Child"};
for (const k in RENAMED) if (CARDS[k]) CARDS[k].name = RENAMED[k];

// Starter decks: "name x3" lists, 50 cards, two houses each
const D = (name, who, houses, hero, about, txt) => ({ name, who, houses: [...houses], hero, about, cards: txt.trim().split(/\s*,\s*/).flatMap(t => { const m = t.match(/^(.*) (\d)$/); return Array(+m[2]).fill(m[1]); }) });
const DECKS = {
  redroad: D('The Red Road', 'Ruska', 'FU', 'ruska-two-knives', 'Fast and ruthless. Win before they settle in.', 'cinder-pup 3, cutpurse 3, alley-rat 2, torchbearer 3, redmane-raider 3, tuskmaw 3, marsh-adder 2, roofrunner 2, pitfighter 2, ridge-wolf 3, thornwood-archer 2, highway-queen 2, shadow-lynx 3, ember-drake 2, scarlet-berserker 2, ruska-two-knives 1, bonebreaker-bear 1, bloodrush 2, crushing-blow 2, brute-s-cleaver 2, adder-s-fang 1, arrow-rain 1, corsair-s-crossbow 2, gatebreaker-hammer 1'),
  crimsonoath: D('The Crimson Samurai', 'Hagane', 'FG', 'hagane-the-oathless-blade', 'Samurai warriors. Strike as one, and make every loss count.', 'ashigaru 3, torchbearer 3, dawn-recruit 2, wandering-ronin 3, crescent-samurai 2, hearth-hound 3, horned-samurai 3, night-blossom 3, red-lacquer-samurai 3, samurai-captain 3, dragon-crest-samurai 2, oni-mask-raider 3, war-banner-samurai 3, iron-samurai 3, naginata-champion 2, samurai-warlord 2, hagane-the-oathless-blade 1, quick-draw 2, oath-of-steel 1, ancestral-katana 2, tourney-helm 1'),
  lasthearth: D('The Last Hearth', 'Aldric', 'LG', 'high-marshal-aldric', 'Hold the line, heal, and let the wards do the work.', 'lantern-squire 3, field-medic 2, glass-familiar 2, candle-scribe 1, dawn-recruit 3, hearth-hound 3, hedge-conjurer 1, spellblade 2, rune-keeper 2, banner-captain 2, storm-caller 2, temple-shieldmaid 3, hymn-leader 2, frostwing 3, sunsteel-knight 2, white-mare 1, archive-warden 2, seraph-of-the-last-light 1, high-marshal-aldric 1, call-the-militia 2, judgement 2, kindle-hope 1, forked-lightning 2, oathkeeper-s-shield 1, village-chapel 1, tourney-helm 2, scholar-s-rapier 1'),
  barrowdeep: D('Barrowdeep', 'Vhar', 'FV', 'vhar-the-hollow-wyrm', 'Survive the early turns, then send giants.', 'restless-bones 3, bloodbat-swarm 2, torchbearer 1, tuskmaw 2, grave-digger 2, ember-seer 3, crypt-sentinel 3, ridge-wolf 2, pitfighter 2, moss-troll 3, pale-countess 2, ember-drake 2, wailing-wraith 2, bonebreaker-bear 2, barrow-king 2, gorehide-alpha 1, hill-giant 2, hroth-the-mountain-s-anger 1, vhar-the-hollow-wyrm 1, wither 2, siphon-soul 2, crushing-blow 2, ember-shrine 2, bloodletter 1, barrow-blade 2, iron-gauntlet 1'),
  ninthtower: D('The Ninth Tower', 'Ysolde', 'LV', 'ysolde-of-the-ninth-tower', 'Spells first, questions later, then a lich.', 'candle-scribe 3, glass-familiar 1, restless-bones 2, hedge-conjurer 3, spellblade 3, bloodbat-swarm 2, storm-caller 3, rune-keeper 2, ember-seer 2, crypt-sentinel 2, frostwing 2, pale-countess 2, mirror-golem 1, archive-warden 2, wailing-wraith 2, lich-of-saltmere 1, tempest-serpent 1, ysolde-of-the-ninth-tower 1, spark 2, wither 2, open-the-archive 2, forked-lightning 3, siphon-soul 2, firestorm 1, moonwell 1, scholar-s-rapier 2'),
  foxfire: D('Foxfire Company', 'Silverpaw', 'GU', 'silverpaw-cat-of-fortune', 'Small, sneaky and suddenly everywhere.', 'lantern-squire 2, field-medic 1, cutpurse 3, alley-rat 2, dawn-recruit 3, hearth-hound 2, marsh-adder 2, roofrunner 2, silverpaw-cat-of-fortune 1, banner-captain 3, griffin-scout 3, thornwood-archer 3, widow-of-the-web 2, highway-queen 2, shadow-lynx 2, masked-duelist 2, temple-shieldmaid 1, sunsteel-knight 1, white-mare 1, nyx-who-was-never-here 1, high-marshal-aldric 1, call-the-militia 3, judgement 2, vanish 1, adder-s-fang 1, corsair-s-crossbow 2, tourney-helm 1'),
};
// ---------- relics: blessings that last for one draft run. Battle relics work through the same hooks as supports
const RELICS = {
  'ember-shard': { name: 'Ember Shard', text: 'Start every battle with 1 extra max ember.', battle: (E, s, x) => { s.p[x.p].max += 1; } },
  'war-banner': { name: 'War Banner', text: 'The first creature you summon each turn gets +1/+1.', onAlly: (E, s, x) => { const h = s.p[x.p]; if (h.banner !== s.n) { h.banner = s.n; E.buff(s, x.unit, 1, 1); } } },
  bloodstone: { name: 'Bloodstone', text: 'At the start of your turn, your hero heals 2.', turn: (E, s, x) => E.heal(s, x.p, 2) },
  'iron-crown': { name: 'Iron Crown', text: 'Creatures you summon get +0/+2.', onAlly: (E, s, x) => E.buff(s, x.unit, 0, 2) },
  'lucky-coin': { name: 'Lucky Coin', text: 'Draw an extra card at the start of every battle.', battle: (E, s, x) => E.draw(s, x.p, 1) },
  warhorn: { name: 'Warhorn', text: 'Every battle starts with a 1/1 Militia in each of your lanes.', battle: (E, s, x) => { E.sum(s, x.p, 0, 'militia'); E.sum(s, x.p, 1, 'militia'); } },
  'spiked-collar': { name: 'Spiked Collar', text: 'Creatures you summon with Guard also get Thorns.', onAlly: (E, s, x) => { if (x.unit.kw.guard) E.give(s, x.unit, 'thorns'); } },
  swiftboots: { name: 'Swiftboots', text: 'The first creature you summon in each battle gets Swift.', onAlly: (E, s, x) => { const h = s.p[x.p]; if (!h.boots) { h.boots = 1; E.give(s, x.unit, 'swift'); } } },
  'storm-totem': { name: 'Storm Totem', text: 'At the start of your turn, deal 1 damage to a random enemy creature.', turn: (E, s, x) => { const f = E.foes(s, x.p); if (f.length) E.dmg(s, { u: E.rnd(s, f).u }, 1); } },
  'grave-lantern': { name: 'Grave Lantern', text: 'When one of your creatures dies, your hero heals 2.', onDeath: (E, s, x) => E.heal(s, x.p, 2) },
  'phoenix-feather': { name: 'Phoenix Feather', text: 'Once per run, losing a battle does not end the run: you carry on with 10 health, and the feather burns away.' },
  'healers-kit': { name: "Healer's Kit", text: 'Heal 6 more after every win.' },
  'giants-heart': { name: "Giant's Heart", text: '+10 maximum health, and heal 10 now.' },
  'scholars-lens': { name: "Scholar's Lens", text: 'Card offers show four cards instead of three.' },
  'merchants-ledger': { name: "Merchant's Ledger", text: 'Treasure and elite battles give one extra card pick.' },
  'gilded-purse': { name: 'Gilded Purse', text: 'If you win at least three battles, the run earns two extra packs.' },
};

const api = { CARDS, HOUSES, KEYWORDS, TERMS, DECKS, RELICS, DECK_SIZE: 50 };
if (typeof module !== 'undefined') module.exports = api; else Object.assign(root, api);
})(typeof window !== 'undefined' ? window : globalThis);
