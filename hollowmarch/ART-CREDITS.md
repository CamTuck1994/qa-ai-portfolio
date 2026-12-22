# Art credits

The figures and landscapes in `art/` are adapted from **The Battle for Wesnoth** (https://www.wesnoth.org, source https://github.com/wesnoth/wesnoth), made by its artists. They are shared under the **GNU General Public License, version 2 or any later version**; the licence is in `art/LICENSE.txt`. The adapted pictures in `art/` are shared under the same terms.

**What was changed (December 2026):** enlarged with Real-ESRGAN, cropped, recoloured, relit, combined with landscapes and given weather and light effects. `tools/` holds the code that does it, and the list below shows the source of each picture.

**Armour and swords:** the samurai, the gilded king and the swords they carry are adapted from photographs in **The Metropolitan Museum of Art's Open Access collection** (https://www.metmuseum.org), which it gives to the public domain (CC0). Object numbers are in the list below. They were cut out, given a light brush texture, relit and combined with landscapes. `tools/japan.py` draws the blades, polearms, banners, gates and blossom.

**Monsters, spirit samurai and elemental weapons:** the same Wesnoth animals and Met armour and arms, gently recoloured and combined by `tools/monsters.py` with wings, horns, flames, fins, branches and leaves cut from other Wesnoth paintings (the drakes, the dread bat, the roc, the fire guardian, the sea serpent, the water serpent, the dragonfly, the deep tentacle and the two tree folk). The crystals were painted for this game. The creatures' designs, names and rules are original to this game.

**Manga pages and story cards:** `ink-*` and the cards the story unlocks are the same Wesnoth paintings, redrawn as ink lines and dot tones by `tools/manga.py`.

**Lettering:** Comic Neue by Craig Rozynski, under the SIL Open Font License, in the speech bubbles. Alegreya by Juan Pablo del Peral (Huerta Tipográfica), under the SIL Open Font License, on headings and buttons. Almendra by Ana Sanfelippo, under the SIL Open Font License (`tools/type/OFL.txt`), in the painted title and pack art.

The frames and number badges (`frame-*`, `badge-*`), the title, buttons, panels and card back were made for this game.

Selling the game, or changing how it is shared, needs a check of the licence first.

## Artists named by Wesnoth

Artwork: Emilien Rotival (LordBob), Francisco Muñoz (fmunoz), Hogne Håskjold (frame/freim), J.W. Bjerk (Eleazar), James Woo (Pickslide), Kathrin Polikeit (Kitty), Lari Nieminen (zookeeper), Neoriceisgood, Pekka Aikio (pekka), Phil Barber (thespaceinvader), Richard Kettering (Jetrel), Timo Honkasalo (Sgt. Groovy), Alex Jarocha-Ernst (Jormungandr), Christophe Anjard (Christophe33), Erkki Lonkainen (Eternal), Jason Lutes, Johann de Venecia (Johann), Leonhard, Marcus Rosén (sleepwalker), Mark Goodenough (Ranger M), Maximiliano Buis (Redeth), Michael Gil de Muro (grp21), MJ (czyzby), Moritz Göbelbecker (mog), Niall Burton (Leonard03), Peter Geinitz (Shadow/Wayfarer), Robert Bolin (Zebulon), Andrew James Patterson (Kamahawk), antwerpz, Diego Brea (Cobretti), EEL (EELuminatus), Eli Dupree (Elvish Pillager), Eric Holdos (Rev. V!), Gareth Miller (Gafgarion), Gerald Clears (Smok'em Jags), James Barton (Sangel), Jami, Jerzy Brzozowski (Mefisto), Jesse Holland (Kestenvarn), Johanna Manninen (lohari), John Muccigrosso (Eponymous Archon), Kuno Raffin (lurker), Michael Mielewczik (Mille), Mikko Kraft (Deserter), Musketaquid, Slainte, Simon Forsyth (Alarantalara), Stephen Metcalf (Neoskel), Stephen Stone (Disto), Svetac, Tristan Millner (tatmf), Zhukov, Aaron Redfern (A-Red), Adrian Sheehy (Major), Alexander Brown (Cloud), Anton Ecker (Kaldred), battlestar, Ben Wenzel (artisticdude), Blarumyrran, Bora Orcal (bera), Cernunnos, Charles Dang (vultraz), Chris Wilson (Valkier), Christian Sirviö (Girgistian), Clinton Bell, Dan Gerhards (beetlenaut), Daniel Borgmann (dborg), Daniel Foerster (pydsigner/pyndragon), Kwandulin, doofus-01, Elena Astanina (ayona), Eric Butler (Erk), Evan Crook (Flametrooper), Garrett Wessner (Stilgar), Gideon Chia (Deonjo), Guangcong Luo (Zarel), Highhole, Homunculus, Iris Morelle (Irydacea/shadowm), Irrevenant, Irwin Ismail (Swordy), Jason Frailey (Valdroni), Jimmy Olsson (Azlan), Joakim Persson (JAP), John Mercer (Stern), John-Robert Funck (XJaPaN), Jonatan Alamà (tin), Justin Nichols (JustinOperable), Kim Holm (DUHH), Lukasz Wawrowski (inferno8), Lordlewis, Luke Bunday (Amorphous), Mattias Westlund (West), Nicholas Kerpan (Thrawn), Pixelmind, Randall Walls (slightcrazed), rhyging5, RusHHouR, Samuel Wilson (megane), Santiago Iborra (Quellion), Simeon Dear (Trilby), Zoomo, Zaggy1024, Eisfrei, Happy Wose, Wolfy, mystic x the unknown, Sonny T Yamada (SkyOne), Vincent Langner (Vyncyn), ZygoUgo, ghype, Tony Moseley (Helmet).

Portraits: Justin Nichols (JustinOperable), Kim Holm (DUHH), Santiago Iborra (Quellion).

## Source of each picture

| Picture | Wesnoth files |
| --- | --- |
| `cinder-pup` | `data/core/images/portraits/wolves/wolf-red` and `data/core/images/story/landscape-lava` |
| `torchbearer` | `data/campaigns/The_Hammer_of_Thursagan/images/portraits/grenadier` and `data/core/images/story/landscape-battlefield_nohumans` |
| `redmane-raider` | `data/campaigns/Secrets_of_the_Ancients/images/portraits/shynal-outlaw` and `data/core/images/story/landscape-plain` |
| `tuskmaw` | `data/core/images/portraits/monsters/woodland_boar` and `data/core/images/story/landscape-hills-01` |
| `forge-hand` | `data/core/images/portraits/dwarves/fighter-2` and `data/core/images/story/blacksmith` |
| `pitfighter` | `data/core/images/portraits/humans/thug` and `data/core/images/story/landscape-battlefield_nohumans` |
| `ridge-wolf` | `data/core/images/portraits/wolves/wolf-great` and `data/core/images/story/landscape-mountains-01` |
| `ember-drake` | `data/core/images/portraits/drakes/inferno` and `data/core/images/story/landscape-lava` |
| `warpath-chanter` | `data/campaigns/Son_Of_The_Black_Eye/images/portraits/old_orcish_shaman` and `data/core/images/story/landscape-battlefield_nohumans` |
| `bonebreaker-bear` | `data/core/images/portraits/monsters/bear` and `data/campaigns/The_South_Guard/images/story/black-forest2` |
| `scarlet-berserker` | `data/core/images/portraits/dwarves/ulfserker` and `data/core/images/story/landscape-battlefield_nohumans` |
| `hroth-the-mountain-s-anger` | `data/core/images/portraits/trolls/troll-hero` and `data/core/images/story/landscape-mountains-01` |
| `crushing-blow` | `data/campaigns/The_Hammer_of_Thursagan/images/portraits/karrag` and `data/core/images/story/landscape-mountains-05` |
| `bloodsworn-adept` | `data/core/images/portraits/humans/dark-adept` and `data/core/images/story/swamp-02` |
| `sister-of-the-red-vigil` | `data/campaigns/Descent_Into_Darkness/images/portraits/dela` and `data/campaigns/The_Rise_Of_Wesnoth/images/story/trow_intro_07` |
| `hungering-necromancer` | `data/core/images/portraits/humans/necromancer` and `data/core/images/story/grim-altar` |
| `the-thirst-eternal` | `data/campaigns/Descent_Into_Darkness/images/portraits/malin_lich` and `data/campaigns/Descent_Into_Darkness/images/story/end` |
| `gravewing` | `data/core/images/portraits/undead/zombie-bat` and `data/campaigns/Descent_Into_Darkness/images/story/end` |
| `mirelurk-leech` | `data/core/images/portraits/undead/zombie-serpent` and `data/core/images/story/swamp-01` |
| `banner-of-the-march` | `data/campaigns/Under_the_Burning_Suns/images/portraits/quenoth/tauroch_flagbearer` and `data/core/images/story/landscape-plain` |
| `hall-of-mirrors` | `data/campaigns/The_Deceivers_Gambit/images/portraits/elende-mirror` and `data/campaigns/The_Rise_Of_Wesnoth/images/story/trow_intro_07` |
| `briar-shrine` | `data/core/images/story/grim-altar` |
| `windrunner-camp` | `data/campaigns/Under_the_Burning_Suns/images/portraits/quenoth/outrider` and `data/core/images/story/landscape-battlefield_nohumans` |
| `thieves-guildhall` | `data/campaigns/Eastern_Invasion/images/portraits/disguise` and `data/core/images/story/swamp-02` |
| `twinblade-duelist` | `data/campaigns/Under_the_Burning_Suns/images/portraits/garak` and `data/core/images/story/landscape-battlefield_nohumans` |
| `thornback-warden` | `data/core/images/portraits/woses/ancient-wose` and `data/campaigns/The_South_Guard/images/story/black-forest2` |
| `the-unsleeping-crown` | `data/campaigns/Eastern_Invasion/images/portraits/mal-ravanal` and `data/campaigns/Descent_Into_Darkness/images/story/end` |
| `spinecrab` | `data/campaigns/The_Deceivers_Gambit/images/portraits/crab` and `data/campaigns/The_Rise_Of_Wesnoth/images/story/trow_intro_05` |
| `solflare-the-twice-risen` | `data/campaigns/Under_the_Burning_Suns/images/portraits/quenoth/sun_sylph` and `data/core/images/story/landscape-lava` |
| `twinfang-sabres` | `data/campaigns/Son_Of_The_Black_Eye/images/portraits/shan_taum` and `data/core/images/story/landscape-battlefield_nohumans` |
| `briarguard-mail` | `data/campaigns/The_Hammer_of_Thursagan/images/portraits/dulcatulos` and `data/campaigns/The_South_Guard/images/story/black-forest2` |
| `everwatch-helm` | `data/campaigns/Descent_Into_Darkness/images/portraits/drogan` and `data/campaigns/The_South_Guard/images/story/winter1` |
| `tempest-glaive` | `data/core/images/portraits/humans/pikeman` and `data/campaigns/The_Rise_Of_Wesnoth/images/story/trow_intro_05` |
| `thornbrand` | `data/core/images/portraits/humans/bandit` and `data/core/images/story/swamp-02` |
| `the-red-marshal` | `data/core/images/portraits/humans/marshal-2` and `data/core/images/story/landscape-lava` |
| `the-lantern-archivist` | `data/campaigns/Northern_Rebirth/images/portraits/Camerin` and `data/campaigns/The_Rise_Of_Wesnoth/images/story/trow_intro_07` |
| `mother-halwen-the-thornmother` | `data/campaigns/Northern_Rebirth/images/portraits/Sister_Thera` and `data/campaigns/The_South_Guard/images/story/black-forest2` |
| `pell-prince-of-thieves` | `data/campaigns/Under_the_Burning_Suns/images/portraits/commander` and `data/core/images/story/swamp-02` |
| `mornveil-the-hungering-dark` | `data/campaigns/Northern_Rebirth/images/portraits/Malifor` and `data/campaigns/Descent_Into_Darkness/images/story/end` |
| `the-wanderer-at-the-gate` | `data/core/images/portraits/humans/grand-knight-2` and `data/campaigns/The_South_Guard/images/story/winter1` |
| `bloodrush` | `data/core/images/portraits/undead/zombie-wolf` and `data/campaigns/The_Rise_Of_Wesnoth/images/story/trow_story_06-Temple_in_the_Deep` |
| `brute-s-cleaver` | `data/campaigns/Northern_Rebirth/images/portraits/Hamel` and `data/core/images/story/blacksmith` |
| `war-drums` | `data/core/images/portraits/orcs/sovereign` and `data/campaigns/The_Rise_Of_Wesnoth/images/story/trow_story_02-The_Fall` |
| `kaelin-stormbrand` | `data/campaigns/Under_the_Burning_Suns/images/portraits/elyssa` and `data/campaigns/The_Rise_Of_Wesnoth/images/story/trow_intro_05` |
| `captain-brannoc` | `data/core/images/portraits/humans/general` and `data/campaigns/The_South_Guard/images/story/winter1` |
| `ruska-two-knives` | `data/core/images/portraits/humans/assassin+female` and `data/campaigns/The_South_Guard/images/story/black-forest2` |
| `gorehide-alpha` | `data/core/images/portraits/wolves/wolf-dark` and `data/campaigns/The_South_Guard/images/story/awinter1` |
| `candle-scribe` | `data/core/images/portraits/humans/mage` and `data/campaigns/The_Rise_Of_Wesnoth/images/story/trow_intro_07` |
| `glass-familiar` | `data/core/images/portraits/monsters/falcon` and `data/core/images/story/landscape-mountains-05` |
| `hedge-conjurer` | `data/campaigns/The_Deceivers_Gambit/images/portraits/younger_delfador` and `data/core/images/story/swamp-02` |
| `spellblade` | `data/campaigns/Liberty/images/portraits/helicrom` and `data/campaigns/The_South_Guard/images/story/black-forest` |
| `rune-keeper` | `data/core/images/portraits/dwarves/runemaster` and `data/campaigns/Sceptre_of_Fire/images/story/cave-rails-beam` |
| `storm-caller` | `data/core/images/portraits/merfolk/priestess` and `data/campaigns/The_Rise_Of_Wesnoth/images/story/trow_intro_05` |
| `frostwing` | `data/core/images/portraits/monsters/wyvern` and `data/campaigns/The_South_Guard/images/story/winter4` |
| `mirror-golem` | `data/core/images/portraits/trolls/whelp` and `data/core/images/story/landscape-mountains-05` |
| `archive-warden` | `data/campaigns/Eastern_Invasion/images/portraits/dacyn` and `data/campaigns/The_Rise_Of_Wesnoth/images/story/trow_intro_07` |
| `tempest-serpent` | `data/core/images/portraits/monsters/sea-serpent` and `data/campaigns/The_Rise_Of_Wesnoth/images/story/trow_intro_05` |
| `ysolde-of-the-ninth-tower` | `data/core/images/portraits/humans/necromancer+female` and `data/campaigns/Descent_Into_Darkness/images/story/end` |
| `spark` | `data/core/images/portraits/humans/dark-adept+female` and `data/campaigns/The_South_Guard/images/story/black-forest` |
| `forked-lightning` | `data/campaigns/Heir_To_The_Throne/images/portraits/delfador-mad` and `data/campaigns/The_Rise_Of_Wesnoth/images/story/trow_intro_05` |
| `open-the-archive` | `data/campaigns/Heir_To_The_Throne/images/portraits/alchemist` and `data/campaigns/The_Rise_Of_Wesnoth/images/story/trow_intro_07` |
| `firestorm` | `data/core/images/portraits/monsters/fire_guardian` and `data/campaigns/The_Rise_Of_Wesnoth/images/story/trow_intro_02` |
| `moonwell` | `data/core/images/story/swamp-01` |
| `seraph-of-the-last-light` | `data/campaigns/The_Rise_Of_Wesnoth/images/portraits/dionli` and `data/campaigns/The_Rise_Of_Wesnoth/images/story/trow_story_15-A_New_Land` |
| `mother-of-mirrors` | `data/campaigns/Under_the_Burning_Suns/images/portraits/eloh` and `data/campaigns/The_South_Guard/images/story/black-forest` |
| `lich-of-saltmere` | `data/core/images/portraits/undead/lich` and `data/campaigns/Descent_Into_Darkness/images/story/end` |
| `lantern-squire` | `data/campaigns/The_Deceivers_Gambit/images/portraits/eldred` and `data/core/images/story/landscape-castle` |
| `field-medic` | `data/core/images/portraits/humans/mage-white+female` and `data/core/images/story/landscape-hills-01` |
| `dawn-recruit` | `data/core/images/portraits/humans/spearman` and `data/core/images/story/landscape-plain` |
| `hearth-hound` | `data/core/images/portraits/wolves/wolf-chewing` and `data/core/images/story/landscape-castle` |
| `banner-captain` | `data/core/images/portraits/elves/captain` and `data/core/images/story/landscape-hills-01` |
| `griffin-scout` | `data/core/images/portraits/monsters/gryphon` and `data/core/images/story/landscape-mountains-04` |
| `temple-shieldmaid` | `data/core/images/portraits/humans/royal-guard` and `data/core/images/story/landscape-castle` |
| `hymn-leader` | `data/core/images/portraits/humans/mage-light+female` and `data/campaigns/The_Rise_Of_Wesnoth/images/story/trow_story_15-A_New_Land` |
| `sunsteel-knight` | `data/campaigns/Eastern_Invasion/images/portraits/terraent` and `data/core/images/story/landscape-battlefield_nohumans` |
| `white-mare` | `data/core/images/portraits/monsters/white-horse` and `data/core/images/story/swamp-03` |
| `high-marshal-aldric` | `data/core/images/portraits/humans/marshal` and `data/core/images/story/landscape-battlefield_nohumans` |
| `call-the-militia` | `data/campaigns/Northern_Rebirth/images/portraits/Elenia` and `data/core/images/story/landscape-hills-01` |
| `judgement` | `data/campaigns/The_Deceivers_Gambit/images/portraits/methor` and `data/campaigns/The_Rise_Of_Wesnoth/images/story/trow_story_15-A_New_Land` |
| `kindle-hope` | `data/core/images/portraits/humans/mage-silver+female` and `data/campaigns/The_South_Guard/images/story/black-forest2` |
| `oathkeeper-s-shield` | `data/core/images/portraits/humans/royal-warrior` and `data/core/images/story/landscape-castle` |
| `village-chapel` | `data/core/images/story/landscape-castle` |
| `the-merciful-widow` | `data/campaigns/Heir_To_The_Throne/images/portraits/asheviere-defeated` and `data/core/images/story/landscape-battlefield_nohumans` |
| `silverpaw-cat-of-fortune` | `data/core/images/portraits/monsters/redtail-cat` and `data/campaigns/The_South_Guard/images/story/black-forest2` |
| `alley-rat` | `data/core/images/portraits/monsters/giant-rat` and `data/core/images/story/swamp-03` |
| `cutpurse` | `data/core/images/portraits/humans/thief` and `data/core/images/story/landscape-castle` |
| `marsh-adder` | `data/core/images/portraits/monsters/water-serpent` and `data/core/images/story/swamp-02` |
| `roofrunner` | `data/core/images/portraits/transport/crew-pirate_galleon` and `data/campaigns/The_Rise_Of_Wesnoth/images/story/trow_intro_01` |
| `thornwood-archer` | `data/core/images/portraits/elves/ranger+female` and `data/core/images/story/swamp-01` |
| `widow-of-the-web` | `data/core/images/portraits/monsters/jumping-spider` and `data/core/images/story/bones` |
| `highway-queen` | `data/core/images/portraits/humans/thief+female` and `data/core/images/story/landscape-plain` |
| `shadow-lynx` | `data/core/images/portraits/monsters/jumpcat` and `data/campaigns/The_South_Guard/images/story/black-forest2` |
| `masked-duelist` | `data/campaigns/Son_Of_The_Black_Eye/images/portraits/jetto` and `data/campaigns/The_Rise_Of_Wesnoth/images/story/trow_story_06-Temple_in_the_Deep` |
| `bog-kraken` | `data/core/images/portraits/monsters/kraken` and `data/core/images/story/swamp-02` |
| `nyx-who-was-never-here` | `data/campaigns/Under_the_Burning_Suns/images/portraits/cloaked` and `data/campaigns/The_South_Guard/images/story/black-forest` |
| `poisoned-cup` | `data/core/images/portraits/dunefolk/herbalist` and `data/campaigns/The_Rise_Of_Wesnoth/images/story/trow_intro_07` |
| `vanish` | `data/core/images/portraits/undead/shadow` and `data/campaigns/The_South_Guard/images/story/black-forest` |
| `arrow-rain` | `data/core/images/portraits/humans/longbowman` and `data/campaigns/The_Rise_Of_Wesnoth/images/story/trow_story_04-Fall_of_Eldaric` |
| `adder-s-fang` | `data/core/images/portraits/humans/thief` and `data/core/images/story/swamp-02` |
| `smugglers-den` | `data/core/images/story/swamp-03` |
| `morrow-the-plague-crow` | `data/core/images/portraits/monsters/herald` and `data/core/images/story/swamp-01` |
| `restless-bones` | `data/core/images/portraits/undead/skeleton` and `data/campaigns/Descent_Into_Darkness/images/story/end` |
| `bloodbat-swarm` | `data/core/images/portraits/monsters/bat-dread` and `data/core/images/story/bones` |
| `grave-digger` | `data/core/images/portraits/humans/outlaw` and `data/campaigns/Two_Brothers/images/story/Two_Brothers_M4P1_the_end` |
| `ember-seer` | `data/campaigns/Under_the_Burning_Suns/images/portraits/quenoth/sun_singer` and `data/core/images/story/landscape-lava` |
| `crypt-sentinel` | `data/core/images/portraits/undead/death-knight` and `data/campaigns/Descent_Into_Darkness/images/story/end` |
| `moss-troll` | `data/core/images/portraits/trolls/troll-warrior` and `data/core/images/story/swamp-01` |
| `pale-countess` | `data/campaigns/The_Rise_Of_Wesnoth/images/portraits/vampire_lady` and `data/campaigns/The_Rise_Of_Wesnoth/images/story/trow_intro_07` |
| `wailing-wraith` | `data/core/images/portraits/undead/ghost` and `data/campaigns/The_South_Guard/images/story/black-forest` |
| `barrow-king` | `data/core/images/portraits/undead/draug` and `data/core/images/story/bones` |
| `hill-giant` | `data/core/images/portraits/monsters/ogre` and `data/core/images/story/landscape-hills-01` |
| `vhar-the-hollow-wyrm` | `data/core/images/portraits/monsters/fire-dragon` and `data/core/images/story/landscape-mountains-05` |
| `wither` | `data/core/images/portraits/undead/zombie-wose` and `data/campaigns/Two_Brothers/images/story/Two_Brothers_M1P2` |
| `siphon-soul` | `data/core/images/portraits/undead/wraith` and `data/campaigns/Descent_Into_Darkness/images/story/end` |
| `raise-the-fallen` | `data/core/images/portraits/undead/soulless` and `data/core/images/story/bones` |
| `bloodletter` | `data/core/images/portraits/undead/spectre` and `data/campaigns/The_Rise_Of_Wesnoth/images/story/trow_story_06-Temple_in_the_Deep` |
| `ember-shrine` | `data/campaigns/The_Rise_Of_Wesnoth/images/story/trow_story_06-Temple_in_the_Deep` |
| `barley-boar` | `data/core/images/portraits/monsters/piglet` and `data/core/images/story/landscape-plain` |
| `tin-sellsword` | `data/campaigns/Liberty/images/portraits/maddock` and `data/core/images/story/landscape-castle` |
| `ferry-witch` | `data/campaigns/Descent_Into_Darkness/images/portraits/karae` and `data/campaigns/The_Rise_Of_Wesnoth/images/story/trow_intro_05` |
| `road-warden` | `data/core/images/portraits/humans/ranger` and `data/core/images/story/landscape-hills-01` |
| `pack-ogre` | `data/core/images/portraits/monsters/young-ogre` and `data/core/images/story/landscape-mountains-03` |
| `clockwork-colossus` | `data/core/images/portraits/humans/iron-mauler` and `data/core/images/story/blacksmith` |
| `old-oak-walker` | `data/core/images/portraits/woses/wose` and `data/core/images/story/grim-altar` |
| `traveller-s-blade` | `data/core/images/story/wesmere` |
| `campfire-tale` | `data/campaigns/The_South_Guard/images/story/winter4` |
| `merchant-cart` | `data/core/images/portraits/transport/crew-galleon` and `data/campaigns/The_Rise_Of_Wesnoth/images/story/trow_intro_01` |
| `militia` | `data/core/images/portraits/humans/peasant` and `data/core/images/story/landscape-plain` |
| `skeleton` | `data/core/images/portraits/undead/banebow` and `data/core/images/story/bones` |
| `wandering-ronin` | The Met, object 24975 and `data/campaigns/The_Rise_Of_Wesnoth/images/story/trow_story_15-A_New_Land` |
| `horned-samurai` | The Met, object 894750 and `data/core/images/story/landscape-mountains-01` |
| `night-blossom` | The Met, object 894753 and `data/campaigns/The_South_Guard/images/story/black-forest` |
| `oni-mask-raider` | The Met, object 894743 and `data/campaigns/The_Rise_Of_Wesnoth/images/story/trow_story_02-The_Fall` |
| `naginata-champion` | The Met, object 35721 and `data/core/images/story/landscape-castle` |
| `quick-draw` | `data/campaigns/The_Rise_Of_Wesnoth/images/story/trow_story_15-A_New_Land` |
| `ancestral-katana` | The Met, object 22101 and `data/core/images/story/landscape-castle` |
| `ashigaru` | The Met, object 656116 and `data/core/images/story/landscape-plain` |
| `red-lacquer-samurai` | The Met, object 894751 and `data/campaigns/The_South_Guard/images/story/winter1` |
| `war-banner-samurai` | The Met, object 22020 and `data/core/images/story/landscape-battlefield_nohumans` |
| `iron-samurai` | The Met, object 639928 and `data/core/images/story/landscape-castle` |
| `crescent-samurai` | The Met, object 775331 and `data/core/images/story/landscape-mountains-03` |
| `dragon-crest-samurai` | The Met, object 775445 and `data/campaigns/The_Rise_Of_Wesnoth/images/story/trow_intro_05` |
| `samurai-captain` | The Met, object 676819 and `data/campaigns/The_Rise_Of_Wesnoth/images/story/trow_story_15-A_New_Land` |
| `samurai-warlord` | The Met, object 25587 and `data/core/images/story/landscape-battlefield_nohumans` |
| `oath-of-steel` | The Met, object 775331 and `data/core/images/story/landscape-castle` |
| `blossom-shrine` | `data/campaigns/The_Rise_Of_Wesnoth/images/story/trow_story_15-A_New_Land` |
| `hagane-the-oathless-blade` | The Met, object 22606 and `data/core/images/story/landscape-mountains-01` |
| `pike-goblin` | `data/core/images/portraits/goblins/impaler` and `data/core/images/story/landscape-battlefield_nohumans` |
| `wolf-rider` | `data/core/images/portraits/goblins/wolf-rider` and `data/core/images/story/landscape-plain` |
| `blaze-ant` | `data/core/images/portraits/monsters/ant-firebane` and `data/core/images/story/landscape-lava` |
| `scimitar-reaver` | `data/core/images/portraits/orcs/warrior` and `data/core/images/story/landscape-battlefield_nohumans` |
| `drake-burner` | `data/core/images/portraits/drakes/burner` and `data/core/images/story/landscape-lava` |
| `siege-slinger` | `data/core/images/portraits/orcs/slurbow` and `data/campaigns/The_Rise_Of_Wesnoth/images/story/trow_story_02-The_Fall` |
| `skull-chieftain` | `data/core/images/portraits/orcs/ruler` and `data/campaigns/The_Rise_Of_Wesnoth/images/story/trow_story_02-The_Fall` |
| `drake-blademaster` | `data/core/images/portraits/drakes/blademaster` and `data/campaigns/The_Rise_Of_Wesnoth/images/story/trow_intro_05` |
| `walking-furnace` | `data/core/images/portraits/monsters/fire_wraith_A` and `data/core/images/story/landscape-lava` |
| `ashkar-the-burning-crown` | `data/core/images/portraits/drakes/flameheart` and `data/core/images/story/landscape-lava` |
| `apprentice-archivist` | `data/core/images/portraits/humans/mage+female` and `data/core/images/story/landscape-castle` |
| `frost-stoat` | `data/core/images/portraits/monsters/stoat` and `data/campaigns/The_South_Guard/images/story/winter4` |
| `red-magus` | `data/core/images/portraits/humans/mage-red` and `data/core/images/story/landscape-castle` |
| `tide-initiate` | `data/core/images/portraits/merfolk/initiate` and `data/core/images/story/landscape-coast` |
| `jinn-of-the-dunes` | `data/core/images/portraits/monsters/jinn` and `data/core/images/story/landscape-plain` |
| `coral-enchantress` | `data/core/images/portraits/merfolk/enchantress` and `data/core/images/story/landscape-coast` |
| `read-the-stars` | `data/core/images/portraits/humans/mage-silver` and `data/campaigns/Descent_Into_Darkness/images/story/end` |
| `grand-magus` | `data/core/images/portraits/humans/mage-arch` and `data/campaigns/Descent_Into_Darkness/images/story/end` |
| `yeti-of-the-high-pass` | `data/core/images/portraits/monsters/yeti` and `data/campaigns/The_South_Guard/images/story/awinter1` |
| `the-deep-that-dreams` | `data/core/images/portraits/monsters/cuttlefish` and `data/core/images/story/landscape-coast` |
| `shield-spearman` | `data/core/images/portraits/humans/spearman-2` and `data/core/images/story/landscape-plain` |
| `kite-shield-veteran` | `data/core/images/portraits/humans/swordsman` and `data/campaigns/The_South_Guard/images/story/winter1` |
| `chapel-bowman` | `data/core/images/portraits/humans/master-bowman` and `data/core/images/story/landscape-hills-01` |
| `young-fencer` | `data/core/images/portraits/humans/fencer` and `data/campaigns/The_Rise_Of_Wesnoth/images/story/trow_story_15-A_New_Land` |
| `knight-of-the-dawn` | `data/core/images/portraits/humans/knight` and `data/campaigns/The_Rise_Of_Wesnoth/images/story/trow_story_15-A_New_Land` |
| `halberd-sergeant` | `data/core/images/portraits/humans/halberdier` and `data/core/images/story/landscape-castle` |
| `lamplight-priest` | `data/core/images/portraits/humans/mage-light` and `data/core/images/story/landscape-castle` |
| `rider-of-the-white-road` | `data/core/images/portraits/humans/paladin` and `data/campaigns/The_Rise_Of_Wesnoth/images/story/trow_story_15-A_New_Land` |
| `grand-knight-of-the-vale` | `data/core/images/portraits/humans/grand-knight` and `data/core/images/story/landscape-battlefield_nohumans` |
| `aurelian-the-gilded-king` | The Met, object 23936 and `data/core/images/story/landscape-castle` |
| `hooded-cutthroat` | `data/core/images/portraits/humans/outlaw+female` and `data/campaigns/The_South_Guard/images/story/black-forest` |
| `sand-scorpion` | `data/core/images/portraits/monsters/scorpion-elder` and `data/core/images/story/landscape-plain` |
| `river-crocodile` | `data/core/images/portraits/monsters/crocodile` and `data/core/images/story/swamp-01` |
| `snare-trapper` | `data/core/images/portraits/humans/trapper` and `data/campaigns/The_South_Guard/images/story/black-forest2` |
| `naga-ringcaster` | `data/core/images/portraits/nagas/naga-ringcaster` and `data/core/images/story/swamp-02` |
| `silent-knife` | `data/core/images/portraits/orcs/assassin` and `data/campaigns/The_South_Guard/images/story/black-forest` |
| `swap-the-bags` | `data/core/images/portraits/humans/footpad+female` and `data/core/images/story/swamp-03` |
| `spider-matriarch` | `data/core/images/portraits/monsters/giant-spider` and `data/campaigns/Sceptre_of_Fire/images/story/cave-rails-beam` |
| `myrmidon-of-the-coil` | `data/core/images/portraits/nagas/myrmidon` and `data/core/images/story/swamp-01` |
| `valerio-prince-of-thieves` | `data/core/images/portraits/humans/duelist` and `data/campaigns/The_Rise_Of_Wesnoth/images/story/trow_story_15-A_New_Land` |
| `bone-archer` | `data/core/images/portraits/undead/archer` and `data/core/images/story/landscape-mountains-05` |
| `walking-corpse` | `data/core/images/portraits/undead/walking-corpse` and `data/core/images/story/landscape-mountains-04` |
| `hungry-ghoul` | `data/core/images/portraits/undead/ghoul` and `data/core/images/story/swamp-02` |
| `cinderbat` | `data/core/images/portraits/monsters/bat-red` and `data/campaigns/Descent_Into_Darkness/images/story/end` |
| `skeletal-rider` | `data/core/images/portraits/undead/skeletal_rider` and `data/core/images/story/landscape-mountains-05` |
| `bone-collector` | `data/core/images/portraits/undead/brown-lich` and `data/campaigns/Descent_Into_Darkness/images/story/end` |
| `faceless-nightgaunt` | `data/core/images/portraits/undead/nightgaunt` and `data/core/images/story/landscape-mountains-05` |
| `crimson-deathblade` | `data/core/images/portraits/undead/deathblade` and `data/campaigns/The_Rise_Of_Wesnoth/images/story/trow_story_02-The_Fall` |
| `revenant-captain` | `data/core/images/portraits/undead/revenant` and `data/core/images/story/landscape-mountains-04` |
| `azhra-who-rules-below` | `data/core/images/portraits/undead/ancient-lich` and `data/campaigns/Descent_Into_Darkness/images/story/end` |
| `caravan-guard` | `data/core/images/portraits/dunefolk/rover` and `data/core/images/story/landscape-plain` |
| `wild-mustang` | `data/core/images/portraits/monsters/horse` and `data/core/images/story/landscape-hills-01` |
| `desert-falconer` | `data/core/images/portraits/dunefolk/falconer` and `data/core/images/story/landscape-plain` |
| `rock-thrower` | `data/core/images/portraits/trolls/troll-rocklobber` and `data/core/images/story/landscape-mountains-01` |
| `frostback-armadillo` | `data/core/images/portraits/monsters/big-icemonax` and `data/campaigns/The_South_Guard/images/story/winter4` |
| `gryphon-rider` | `data/core/images/portraits/dwarves/gryphon-rider` and `data/core/images/story/landscape-mountains-02` |
| `deep-road-explorer` | `data/core/images/portraits/dwarves/explorer` and `data/campaigns/Sceptre_of_Fire/images/story/cave-rails-beam` |
| `lord-under-the-hill` | `data/core/images/portraits/dwarves/lord` and `data/core/images/story/blacksmith` |
| `mud-colossus` | `data/core/images/portraits/monsters/giant-mudcrawler` and `data/core/images/story/swamp-03` |
| `the-roc-who-carries-ships` | `data/core/images/portraits/monsters/roc` and `data/core/images/story/landscape-mountains-01` |
| `gatebreaker-hammer` | The Met, object 25073 and `data/core/images/story/blacksmith` |
| `reaver-s-crescent` | The Met, object 35947 and `data/core/images/story/landscape-lava` |
| `headsman-s-halberd` | The Met, object 34321 and `data/campaigns/The_Rise_Of_Wesnoth/images/story/trow_story_02-The_Fall` |
| `scholar-s-rapier` | The Met, object 24860 and `data/core/images/story/landscape-castle` |
| `star-mace` | The Met, object 24565 and `data/campaigns/Descent_Into_Darkness/images/story/end` |
| `mirror-shield` | The Met, object 34123 and `data/campaigns/Descent_Into_Darkness/images/story/end` |
| `tourney-helm` | The Met, object 24667 and `data/campaigns/The_South_Guard/images/story/winter1` |
| `shield-of-the-long-march` | The Met, object 24693 and `data/core/images/story/landscape-battlefield_nohumans` |
| `dawnkeeper` | The Met, object 23367 and `data/campaigns/The_Rise_Of_Wesnoth/images/story/trow_story_15-A_New_Land` |
| `corsair-s-crossbow` | The Met, object 23336 and `data/core/images/story/landscape-coast` |
| `lion-s-tooth` | The Met, object 26564 and `data/core/images/story/swamp-02` |
| `the-vizier-s-sabre` | The Met, object 22871 and `data/campaigns/The_South_Guard/images/story/black-forest` |
| `barrow-blade` | The Met, object 24832 and `data/core/images/story/landscape-mountains-05` |
| `grave-iron` | The Met, object 22375 and `data/core/images/story/landscape-mountains-04` |
| `wyrmtongue` | The Met, object 24953 and `data/campaigns/Descent_Into_Darkness/images/story/end` |
| `iron-gauntlet` | The Met, object 24645 and `data/core/images/story/blacksmith` |
| `caravan-shield` | The Met, object 24296 and `data/core/images/story/landscape-plain` |
| `twin-blades` | `data/campaigns/The_Rise_Of_Wesnoth/images/story/trow_story_15-A_New_Land` |
| `scene-plain` | `data/core/images/story/landscape-plain` |
| `scene-forest` | `data/campaigns/The_South_Guard/images/story/black-forest2` |
| `scene-sea` | `data/campaigns/The_Rise_Of_Wesnoth/images/story/trow_story_15-A_New_Land` |
| `scene-snow` | `data/campaigns/The_South_Guard/images/story/winter4` |
| `scene-gate` | `data/campaigns/The_South_Guard/images/story/winter1` |
| `scene-hall` | `data/core/images/story/landscape-castle` |
| `scene-tower` | `data/campaigns/Descent_Into_Darkness/images/story/end` |
| `scene-salt` | `data/core/images/story/landscape-coast` |
| `scene-wood` | `data/campaigns/The_South_Guard/images/story/black-forest` |
| `scene-barrow` | `data/core/images/story/landscape-mountains-05` |
| `pack-ogre` | `data/core/images/portraits/monsters/young-ogre` and `data/core/images/story/landscape-mountains-03` |
| `home`, `home-tall` | The Met, objects 22606, 894750 and 23936, `data/core/images/portraits/monsters/fire-dragon` and `data/campaigns/The_Rise_Of_Wesnoth/images/story/trow_story_03-A_Harrowing_Escape` |
| `pack` | `data/core/images/portraits/monsters/roc` and `data/core/images/story/landscape-mountains-01` |
| `ink-b00` | `data/core/images/portraits/humans/assassin+female`, `data/campaigns/The_South_Guard/images/story/winter4` |
| `ink-b01` | `data/core/images/portraits/humans/assassin+female`, `data/campaigns/The_South_Guard/images/story/awinter1` |
| `ink-b02` | `data/core/images/portraits/monsters/redtail-cat` |
| `ink-b03` | `data/core/images/portraits/humans/assassin+female` |
| `ink-b04` | `data/core/images/portraits/monsters/redtail-cat`, `data/campaigns/The_South_Guard/images/story/winter4` |
| `ink-b05` | `data/core/images/portraits/humans/assassin+female` |
| `ink-b06` | `data/core/images/portraits/monsters/redtail-cat` |
| `ink-a00` | `data/core/images/portraits/monsters/redtail-cat` |
| `ink-a01` | `data/core/images/portraits/humans/assassin+female`, `data/campaigns/The_South_Guard/images/story/awinter1` |
| `ink-a02` | `data/core/images/portraits/monsters/redtail-cat` |
| `ink-a03` | `data/core/images/portraits/monsters/fire-dragon`, `data/core/images/story/landscape-mountains-05` |
| `ink-b10` | `data/core/images/portraits/humans/peasant`, `data/core/images/portraits/humans/royal-guard`, `data/core/images/portraits/humans/mage+female`, `data/core/images/portraits/humans/assassin+female`, `data/campaigns/The_South_Guard/images/story/winter1` |
| `ink-b11` | `data/core/images/portraits/humans/general`, `data/core/images/story/landscape-castle` |
| `ink-b12` | `data/core/images/portraits/humans/assassin+female` |
| `ink-b13` | `data/core/images/portraits/humans/general` |
| `ink-b14` | `data/core/images/portraits/humans/assassin+female` |
| `ink-b15` | `data/core/images/portraits/humans/general` |
| `ink-a10` | `data/core/images/portraits/humans/general`, `data/campaigns/The_South_Guard/images/story/winter1` |
| `ink-a11` | `data/core/images/portraits/humans/assassin+female` |
| `ink-a12` | `data/core/images/portraits/humans/general`, `data/core/images/story/landscape-castle` |
| `ink-b20` | `data/core/images/portraits/humans/marshal`, `data/campaigns/Descent_Into_Darkness/images/story/end` |
| `ink-b21` | `data/core/images/portraits/humans/marshal` |
| `ink-b22` | `data/core/images/portraits/humans/assassin+female` |
| `ink-b23` | `data/core/images/portraits/humans/marshal` |
| `ink-b26` | `data/core/images/portraits/humans/assassin+female` |
| `ink-b24` | `data/core/images/portraits/humans/assassin+female` |
| `ink-b25` | `data/core/images/portraits/humans/marshal`, `data/core/images/story/landscape-battlefield_nohumans` |
| `ink-a20` | `data/core/images/portraits/humans/marshal` |
| `ink-a21` | `data/core/images/portraits/humans/assassin+female` |
| `ink-a22` | `data/core/images/portraits/humans/marshal`, `data/core/images/story/landscape-castle` |
| `ink-a23` | `data/core/images/portraits/humans/marshal`, `data/campaigns/Descent_Into_Darkness/images/story/end` |
| `ink-b30` | `data/core/images/portraits/humans/assassin+female`, `data/campaigns/Descent_Into_Darkness/images/story/end` |
| `ink-b31` | `data/core/images/portraits/humans/necromancer+female` |
| `ink-b32` | `data/core/images/portraits/humans/assassin+female`, `data/campaigns/Descent_Into_Darkness/images/story/end` |
| `ink-b33` | `data/core/images/portraits/humans/necromancer+female` |
| `ink-b34` | `data/core/images/portraits/monsters/redtail-cat` |
| `ink-b36` | `data/core/images/portraits/humans/assassin+female` |
| `ink-b35` | `data/core/images/portraits/humans/necromancer+female` |
| `ink-a30` | `data/core/images/portraits/humans/necromancer+female` |
| `ink-a31` | `data/core/images/portraits/humans/assassin+female` |
| `ink-a32` | `data/core/images/portraits/humans/necromancer+female`, `data/campaigns/The_South_Guard/images/story/winter4` |
| `ink-a33` | `data/core/images/portraits/humans/necromancer+female`, `data/campaigns/Descent_Into_Darkness/images/story/end` |
| `ink-b40` | `data/core/images/portraits/undead/skeleton`, `data/core/images/story/landscape-coast` |
| `ink-b41` | `data/core/images/portraits/undead/lich` |
| `ink-b42` | `data/core/images/portraits/humans/assassin+female`, `data/core/images/story/landscape-coast` |
| `ink-b43` | `data/core/images/portraits/undead/lich` |
| `ink-b44` | `data/core/images/portraits/undead/lich` |
| `ink-a40` | `data/core/images/portraits/undead/lich` |
| `ink-a44` | `data/core/images/portraits/humans/assassin+female` |
| `ink-a41` | `data/core/images/portraits/undead/lich`, `data/core/images/story/landscape-coast` |
| `ink-a42` | `data/core/images/portraits/humans/assassin+female`, `data/core/images/portraits/undead/lich`, `data/core/images/story/landscape-coast` |
| `ink-b50` | `data/core/images/portraits/monsters/herald`, `data/campaigns/The_South_Guard/images/story/black-forest2` |
| `ink-b51` | `data/core/images/portraits/monsters/herald` |
| `ink-b52` | `data/core/images/portraits/monsters/redtail-cat`, `data/campaigns/The_South_Guard/images/story/awinter1` |
| `ink-b53` | `data/core/images/portraits/humans/assassin+female` |
| `ink-b57` | `data/core/images/portraits/monsters/herald` |
| `ink-b54` | `data/core/images/portraits/monsters/herald`, `data/campaigns/The_South_Guard/images/story/black-forest` |
| `ink-b55` | `data/core/images/portraits/humans/assassin+female` |
| `ink-b56` | `data/core/images/portraits/monsters/herald` |
| `ink-a50` | `data/core/images/portraits/monsters/herald` |
| `ink-a51` | `data/core/images/portraits/monsters/redtail-cat`, `data/campaigns/The_South_Guard/images/story/awinter1` |
| `ink-a52` | `data/core/images/portraits/humans/assassin+female` |
| `ink-a53` | `data/core/images/portraits/monsters/redtail-cat` |
| `ink-a54` | `data/core/images/portraits/monsters/herald`, `data/campaigns/The_South_Guard/images/story/black-forest2` |
| `ink-b60` | `data/core/images/portraits/humans/assassin+female`, `data/core/images/story/landscape-mountains-05` |
| `ink-b61` | `data/core/images/portraits/monsters/fire-dragon` |
| `ink-b62` | `data/core/images/portraits/humans/assassin+female` |
| `ink-b63` | `data/core/images/portraits/monsters/fire-dragon` |
| `ink-b64` | `data/core/images/portraits/humans/assassin+female` |
| `ink-b65` | `data/core/images/portraits/monsters/fire-dragon` |
| `ink-b67` | Made for this game |
| `ink-b66` | `data/core/images/portraits/monsters/fire-dragon` |
| `ink-a60` | `data/core/images/portraits/monsters/fire-dragon`, `data/core/images/story/landscape-mountains-05` |
| `ink-a61` | `data/core/images/portraits/monsters/fire-dragon` |
| `ink-ea0` | Made for this game |
| `ink-ea1` | `data/core/images/portraits/monsters/fire-dragon` |
| `ink-ea2` | `data/core/images/story/landscape-hills-01` |
| `ink-ea3` | `data/core/images/portraits/humans/assassin+female`, `data/campaigns/The_South_Guard/images/story/winter4` |
| `ink-ea4` | `data/core/images/portraits/monsters/redtail-cat`, `data/campaigns/The_South_Guard/images/story/winter4` |
| `ink-eb0` | `data/core/images/portraits/monsters/fire-dragon`, `data/core/images/portraits/humans/assassin+female`, `data/core/images/story/landscape-mountains-05` |
| `ink-eb1` | `data/core/images/portraits/monsters/fire-dragon` |
| `ink-eb2` | `data/core/images/portraits/humans/assassin+female` |
| `ink-eb3` | `data/core/images/portraits/monsters/redtail-cat`, `data/campaigns/The_South_Guard/images/story/winter4` |
| `the-heart-coal` | Made for this game |
| `loaded-dice` | Made for this game |
| `turnip-delivery` | `data/core/images/portraits/humans/mage+female`, `data/core/images/portraits/humans/peasant`, `data/campaigns/The_South_Guard/images/story/winter1` |
| `the-last-gate` | `data/core/images/portraits/humans/royal-guard`, `data/core/images/portraits/humans/general`, `data/core/images/story/landscape-castle` |
| `elin-s-vigil` | `data/campaigns/Heir_To_The_Throne/images/portraits/asheviere-defeated`, `data/core/images/story/landscape-battlefield_nohumans` |
| `hold-the-door` | `data/core/images/portraits/humans/royal-guard`, `data/core/images/portraits/humans/marshal` |
| `letter-forty-two` | `data/core/images/portraits/humans/necromancer+female` |
| `ysolde-s-staff` | `data/core/images/portraits/humans/necromancer+female` |
| `low-tide-lesson` | `data/core/images/portraits/undead/skeleton`, `data/core/images/story/landscape-coast` |
| `examination` | `data/core/images/portraits/undead/lich` |
| `morrow-s-warning` | `data/core/images/portraits/monsters/herald` |
| `a-murder-of-crows` | `data/core/images/portraits/monsters/herald`, `data/campaigns/The_South_Guard/images/story/black-forest2` |
| `silverpaw-all-in` | `data/core/images/portraits/monsters/redtail-cat` |
| `ruska-third-time-lucky` | `data/core/images/portraits/humans/assassin+female`, `data/campaigns/The_South_Guard/images/story/awinter1` |
| `vhar-warm-again` | `data/core/images/portraits/monsters/fire-dragon` |
| `vhar-and-the-thief` | `data/core/images/portraits/monsters/fire-dragon`, `data/core/images/portraits/humans/assassin+female`, `data/core/images/story/landscape-mountains-05` |
| `plate-*` (buttons) | The gilded leaf is from The Met, object 34123. The rim and studs were made for this game |
| `ember-on`, `ember-off`, `ember-bowl` | Made for this game |

## Sounds

The recordings in `snd/` are adapted from **The Battle for Wesnoth** and shared under the same GNU General Public License, version 2 or any later version. They were trimmed, levelled and saved as MP3 in December 2026 by `tools/sounds.py`, which shows which recording became which sound. A few small sounds (picking up and laying down cards) were made for this game in the same file. Opening a pack uses a lock opening and a torch for the seal, the torch again for each card turning, coins for a rare card, a twilight spell for an epic card, and a falling gate with a war horn for a legendary card.

| Recording | Made by | Licence |
| --- | --- | --- |
| ../../campaigns/Eastern_Invasion/sounds/gate-fall | Wesnoth contributors (not named) | GNU GPL v2+ |
| ../../campaigns/Eastern_Invasion/sounds/magic-twilight | Wesnoth contributors, with dalas | GNU GPL v2+ |
| ../../campaigns/The_Hammer_of_Thursagan/sounds/unlock | Wesnoth contributors (not named) | GNU GPL v2+ |
| ambient/wardrums | Lari Nieminen(zookeeper) | GNU GPL v2+ |
| axe | Lari Nieminen(zookeeper) | GNU GPL v2+ |
| bat-hit-1 | Lari Nieminen(zookeeper) | GNU GPL v2+ |
| bat-hit-3 | Lari Nieminen(zookeeper) | GNU GPL v2+ |
| bite | Lari Nieminen(zookeeper) | GNU GPL v2+ |
| bow | Lari Nieminen(zookeeper) | GNU GPL v2+ |
| bow-puny | Lari Nieminen(zookeeper) | GNU GPL v2+ |
| claws | Lari Nieminen(zookeeper) | GNU GPL v2+ |
| club | Leonardo Magno Sampaio(leorock116) | GNU GPL v2+ |
| crossbow | Lari Nieminen(zookeeper) | GNU GPL v2+ |
| drake-die | Lari Nieminen(zookeeper) | GNU GPL v2+ |
| drake-hit-1 | Lari Nieminen(zookeeper) | GNU GPL v2+ |
| drake-hit-2 | Lari Nieminen(zookeeper) | GNU GPL v2+ |
| drake-hit-3 | Lari Nieminen(zookeeper) | GNU GPL v2+ |
| dwarf-die-1 | Lari Nieminen(zookeeper) | GNU GPL v2+ |
| dwarf-hit-1 | Lari Nieminen(zookeeper) | GNU GPL v2+ |
| dwarf-hit-2 | Lari Nieminen(zookeeper) | GNU GPL v2+ |
| fist | Lari Nieminen(zookeeper) | GNU GPL v2+ |
| flail | Lari Nieminen(zookeeper) | GNU GPL v2+ |
| flame-big | Lari Nieminen(zookeeper) | GNU GPL v2+ |
| goblin-die-1 | Lari Nieminen(zookeeper) | GNU GPL v2+ |
| goblin-hit-1 | Lari Nieminen(zookeeper) | GNU GPL v2+ |
| gold | Lari Nieminen(zookeeper) | GNU GPL v2+ |
| gryphon-die-1 | Lari Nieminen(zookeeper) | GNU GPL v2+ |
| gryphon-hit-1 | Lari Nieminen(zookeeper) | GNU GPL v2+ |
| gryphon-shriek-1 | Lari Nieminen(zookeeper) | GNU GPL v2+ |
| horn-signals/horn-1 | Lari Nieminen(zookeeper) | GNU GPL v2+ |
| horn-signals/horn-3 | Lari Nieminen(zookeeper) | GNU GPL v2+ |
| horse-die | Lari Nieminen(zookeeper) | GNU GPL v2+ |
| horse-hit-1 | Lari Nieminen(zookeeper) | GNU GPL v2+ |
| human-die-1 | Lari Nieminen(zookeeper) | GNU GPL v2+ |
| human-die-2 | Lari Nieminen(zookeeper) | GNU GPL v2+ |
| human-female-die-1 | Lari Nieminen(zookeeper) | GNU GPL v2+ |
| human-female-die-2 | Lari Nieminen(zookeeper) | GNU GPL v2+ |
| human-female-hit-1 | Lari Nieminen(zookeeper) | GNU GPL v2+ |
| human-female-hit-2 | Lari Nieminen(zookeeper) | GNU GPL v2+ |
| human-hit-1 | Lari Nieminen(zookeeper) | GNU GPL v2+ |
| human-hit-2 | Lari Nieminen(zookeeper) | GNU GPL v2+ |
| human-hit-4 | Lari Nieminen(zookeeper) | GNU GPL v2+ |
| human-old-die-1 | Lari Nieminen(zookeeper) | GNU GPL v2+ |
| human-old-hit-1 | Lari Nieminen(zookeeper) | GNU GPL v2+ |
| human-old-hit-2 | Lari Nieminen(zookeeper) | GNU GPL v2+ |
| knife | Lari Nieminen(zookeeper) | GNU GPL v2+ |
| lich-die | Lari Nieminen(zookeeper) | GNU GPL v2+ |
| lich-hit-1 | Lari Nieminen(zookeeper) | GNU GPL v2+ |
| lightning | Lari Nieminen(zookeeper) | GNU GPL v2+ |
| mace | Leonardo Magno Sampaio(leorock116) | GNU GPL v2+ |
| magic-dark | Lari Nieminen(zookeeper) | GNU GPL v2+ |
| magic-dark-big | Lari Nieminen(zookeeper) | GNU GPL v2+ |
| magic-faeriefire | Lari Nieminen(zookeeper) | GNU GPL v2+ |
| magic-holy-1 | Richard Kettering(Jetrel) | GNU GPL v2+ |
| magic-missile-1 | Lari Nieminen(zookeeper) | GNU GPL v2+ |
| magic-missile-2 | Lari Nieminen(zookeeper) | GNU GPL v2+ |
| magic-thorns-1 | Lari Nieminen(zookeeper) | GNU GPL v2+ |
| mermaid-die | J.W. Bjerk(Eleazar) | GNU GPL v2+ |
| mermaid-hit | J.W. Bjerk(Eleazar) | GNU GPL v2+ |
| naga-die | Lari Nieminen(zookeeper) | GNU GPL v2+ |
| naga-hit-1 | Lari Nieminen(zookeeper) | GNU GPL v2+ |
| ogre-die-1 | Corey Woodworth(woodwizzle) | GNU GPL v2+ |
| ogre-hit-1 | Corey Woodworth(woodwizzle) | GNU GPL v2+ |
| ogre-hit-2 | Corey Woodworth(woodwizzle) | GNU GPL v2+ |
| orc-die-1 | Lari Nieminen(zookeeper) | GNU GPL v2+ |
| orc-hit-1 | Lari Nieminen(zookeeper) | GNU GPL v2+ |
| orc-hit-2 | Lari Nieminen(zookeeper) | GNU GPL v2+ |
| petrified | Lari Nieminen(zookeeper) | GNU GPL v2+ |
| potion | Lari Nieminen(zookeeper) | GNU GPL v2+ |
| skeleton-die-1 | (chessmaty) | GNU GPL v2+ |
| skeleton-hit-1 | (chessmaty) | GNU GPL v2+ |
| skeleton-hit-2 | (chessmaty) | GNU GPL v2+ |
| sling-big | Lari Nieminen(zookeeper) | GNU GPL v2+ |
| spear | Lari Nieminen(zookeeper) | GNU GPL v2+ |
| sword-1 | Lari Nieminen(zookeeper) | GNU GPL v2+ |
| torch | Lari Nieminen(zookeeper) | GNU GPL v2+ |
| troll-die-1 | Lari Nieminen(zookeeper) | GNU GPL v2+ |
| troll-hit-1 | Lari Nieminen(zookeeper) | GNU GPL v2+ |
| troll-hit-2 | Lari Nieminen(zookeeper) | GNU GPL v2+ |
| tusker-die | Phil Barber(thespaceinvader) | GNU GPL v2+ |
| tusker-hit | Phil Barber(thespaceinvader) | GNU GPL v2+ |
| wolf-die-1 | Lari Nieminen(zookeeper) | GNU GPL v2+ |
| wolf-growl-1 | Lari Nieminen(zookeeper) | GNU GPL v2+ |
| wolf-hit-1 | Lari Nieminen(zookeeper) | GNU GPL v2+ |
| wolf-hit-2 | Lari Nieminen(zookeeper) | GNU GPL v2+ |
| wose-die | Lari Nieminen(zookeeper) | GNU GPL v2+ |
| wose-hit | Lari Nieminen(zookeeper) | GNU GPL v2+ |
| yeti-die | Lari Nieminen(zookeeper) | GNU GPL v2+ |
| yeti-hit | Lari Nieminen(zookeeper) | GNU GPL v2+ |
| zombie-hit-1 | Lari Nieminen(zookeeper) | GNU GPL v2+ |
| zombie-hit-3 | Lari Nieminen(zookeeper) | GNU GPL v2+ |
| zombie-hit-5 | Lari Nieminen(zookeeper) | GNU GPL v2+ |
