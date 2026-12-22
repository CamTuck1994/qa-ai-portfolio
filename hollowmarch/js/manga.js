// The story as manga pages. The words are in story.js; this file says which panel each line sits in, and how tools/manga.py should draw it.
// A page is rows of panels. Each row ends at a slanted line [left, right] (percent of the page), and is cut by slanted lines [top, bottom].
// A panel: n name, say lines [line, across, down, width, shape] in percent of the panel, bg scenery, who [[figure, across, down, head size, options]], fx, heart [across, down, size].
// Shapes: b a shout, t a thought. sfx: [word, across, down, size, tilt].
(function (root) {
const PAGES = {
  // 1. A very small theft
  before0: [
    { rows: [[[41, 36]], [[100, 100], [55, 47]]], p: [
      { n: 'b00', say: [[0, 27, 22, 46]], bg: ['winter4', .5, .5, 1.1], who: [['R', .7, .4, .25]], fx: 'snow drift', drift: .88, heart: [.665, .76, .05] },
      { n: 'b01', say: [[1, 52, 14, 86]], bg: ['awinter1', .4, .4, 1.5, 'pale'], who: [['R', .47, .46, .3]], fx: 'snow', heart: [.66, .83, .1] },
      { n: 'b02', say: [[2, 50, 84, 86]], bg: ['black'], who: [['S', .5, .36, .5]], fx: 'focus' },
    ] },
    { rows: [[[34, 39], [56, 48]], [[70, 65]], [[100, 100]]], p: [
      { n: 'b03', say: [[3, 50, 18, 84]], bg: ['white'], who: [['R', .42, .62, .6]], fx: 'rays' },
      { n: 'b04', say: [[4, 50, 82, 90]], bg: ['winter4', .3, .5, 1.3, 'pale'], who: [['S', .46, .33, .5]], fx: 'snow' },
      { n: 'b05', say: [[5, 74, 24, 36]], bg: ['tone'], who: [['R', .3, .5, .9]], fx: 'speed', heart: [.8, .7, .15] },
      { n: 'b06', say: [[6, 73, 46, 46]], bg: ['white'], who: [['S', .26, .44, .7, 'flip']], fx: 'burst' },
    ] },
  ],
  after0: [
    { rows: [[[34, 39]], [[66, 62], [46, 54]], [[100, 100]]], p: [
      { n: 'a00', say: [[0, 73, 40, 48, 'b']], bg: ['white'], who: [['S', .25, .42, .62]], fx: 'burst' },
      { n: 'a01', say: [[1, 50, 18, 84]], bg: ['awinter1', .7, .4, 1.6, 'pale'], who: [['R', .46, .62, .5]], fx: 'snow' },
      { n: 'a02', say: [[2, 50, 84, 84]], bg: ['tone'], who: [['S', .5, .36, .52, 'flip']], fx: '' },
      { n: 'a03', say: [[3, 27, 24, 46]], bg: ['mountains-05', .5, .3, 1.1, 'pale'], who: [['V', .68, .32, .36, 'flip sil']], fx: 'snow' },
    ] },
  ],
  // 2. Please form a queue
  before1: [
    { rows: [[[46, 42]], [[100, 100], [46, 54]]], p: [
      { n: 'b10', say: [[0, 28, 15, 48]], bg: ['winter1', .45, .4, 1.1], who: [['m', .1, .62, .13], ['k', .9, .6, .13], ['m', .36, .63, .13, 'flip'], ['h', .24, .64, .13], ['R', .62, .58, .14], ['m', .76, .63, .13]], fx: 'snow drift', drift: .93 },
      { n: 'b11', say: [[1, 50, 84, 88]], bg: ['castle', .5, .3, 1.4, 'pale'], who: [['B', .52, .36, .34, 'flip']], fx: 'snow' },
      { n: 'b12', say: [[2, 50, 16, 86]], bg: ['white'], who: [['R', .46, .5, .34]], fx: 'snow' },
    ] },
    { rows: [[[36, 31], [58, 52]], [[100, 100]]], p: [
      { n: 'b13', say: [[3, 48, 82, 76]], bg: ['tone'], who: [['B', .5, .42, .62, 'flip']], fx: '' },
      { n: 'b14', say: [[4, 50, 20, 88]], bg: ['white'], who: [['R', .48, .68, .5]], fx: 'rays' },
      { n: 'b15', say: [[5, 31, 14, 52, 'b']], bg: ['white'], who: [['B', .56, .36, .3, 'flip']], fx: 'burst', sfx: [['CLANG', 24, 78, 9, -12]] },
    ] },
  ],
  after1: [
    { rows: [[[38, 34]], [[100, 100], [48, 56]]], p: [
      { n: 'a10', say: [[0, 27, 30, 46]], bg: ['winter1', .5, .4, 1.2, 'pale'], who: [['B', .7, .4, .42, 'flip']], fx: 'snow' },
      { n: 'a11', say: [[1, 50, 14, 86]], bg: ['tone'], who: [['R', .48, .46, .34]], fx: 'snow' },
      { n: 'a12', say: [[2, 50, 80, 86]], bg: ['castle', .5, .3, 1.5, 'night'], who: [['B', .5, .34, .32]], fx: 'snow' },
    ] },
  ],
  // 3. The man in the chair
  before2: [
    { rows: [[[44, 40]], [[100, 100], [52, 44]]], p: [
      { n: 'b20', say: [[0, 30, 20, 54]], bg: ['end', 0, .25, 1.9, 'night'], who: [['A', .74, .42, .26, 'flip']], fx: 'beams', heart: [.2, .78, .07] },
      { n: 'b21', say: [[1, 50, 84, 88]], bg: ['black'], who: [['A', .5, .37, .4, 'flip']], fx: '' },
      { n: 'b22', say: [[2, 54, 17, 72]], bg: ['white'], who: [['R', .46, .5, .4]], fx: 'focus' },
    ] },
    { rows: [[[33, 37], [60, 54]], [[66, 62]], [[100, 100]]], p: [
      { n: 'b23', say: [[3, 46, 82, 80]], bg: ['tone'], who: [['A', .52, .38, .62, 'flip']], fx: '' },
      { n: 'b26', say: [], bg: ['black'], who: [['R', .5, .62, 1.0]], fx: '' },
      { n: 'b24', say: [[4, 72, 34, 50]], bg: ['white'], who: [['R', .24, .46, .62]], fx: 'rays', heart: [.48, .66, .13] },
      { n: 'b25', say: [[5, 29, 32, 50]], bg: ['battlefield_nohumans', .5, .4, 1.1, 'night'], who: [['A', .7, .36, .5, 'flip']], fx: 'speed' },
    ] },
  ],
  after2: [
    { rows: [[[35, 31], [60, 54]], [[68, 72]], [[100, 100]]], p: [
      { n: 'a20', say: [[0, 46, 81, 82]], bg: ['tone'], who: [['A', .5, .38, .56, 'flip']], fx: '' },
      { n: 'a21', say: [[1, 52, 18, 50]], bg: ['black'], who: [['R', .46, .6, .62]], fx: '' },
      { n: 'a22', say: [[2, 30, 36, 52]], bg: ['castle', .5, .3, 1.2, 'pale'], who: [['A', .73, .36, .42, 'flip']], fx: 'snow' },
      { n: 'a23', say: [[3, 72, 24, 46]], bg: ['end', 0, .25, 1.9, 'night'], who: [['A', .28, .42, .6]], fx: 'beams' },
    ] },
  ],
  // 4. It was in the letter
  before3: [
    { rows: [[[42, 46], [40, 46]], [[100, 100]]], p: [
      { n: 'b30', say: [[0, 46, 20, 82]], bg: ['end', .22, .6, 1.25, ''], who: [['R', .36, .62, .2]], fx: 'beams' },
      { n: 'b31', say: [[1, 50, 83, 84, 'b']], bg: ['white'], who: [['Y', .44, .36, .4, 'flip']], fx: 'burst' },
      { n: 'b32', say: [[2, 74, 18, 40]], bg: ['end', .3, .3, 1.6, 'night'], who: [['R', .28, .4, .34]], fx: '' },
    ] },
    { rows: [[[45, 41]], [[68, 72], [56, 50]], [[100, 100]]], p: [
      { n: 'b33', say: [[3, 28, 24, 48]], bg: ['tone'], who: [['Y', .7, .38, .5, 'flip']], fx: 'motes' },
      { n: 'b34', say: [[4, 46, 82, 80]], bg: ['white'], who: [['S', .5, .38, .6]], fx: '' },
      { n: 'b36', say: [], bg: ['white'], who: [['R', .48, .62, 1.0]], fx: 'sweat' },
      { n: 'b35', say: [[5, 73, 40, 48]], bg: ['black'], who: [['Y', .3, .45, .56]], fx: 'focus' },
    ] },
  ],
  after3: [
    { rows: [[[34, 30], [54, 48]], [[62, 66]], [[100, 100]]], p: [
      { n: 'a30', say: [[0, 48, 83, 86]], bg: ['white'], who: [['Y', .46, .38, .5, 'flip']], fx: 'rays' },
      { n: 'a31', say: [[1, 50, 19, 88]], bg: ['tone'], who: [['R', .48, .6, .5]], fx: '' },
      { n: 'a32', say: [[2, 74, 22, 42]], bg: ['winter4', .5, .4, 1.1, 'pale'], who: [['Y', .3, .4, .4]], fx: 'snow' },
      { n: 'a33', say: [[3, 72, 34, 50]], bg: ['end', 1, .2, 1.9, 'night'], who: [['Y', .26, .4, .5]], fx: 'motes' },
    ] },
  ],
  // 5. Low tide at Saltmere
  before4: [
    { rows: [[[46, 41]], [[100, 100], [46, 54]]], p: [
      { n: 'b40', say: [[0, 30, 15, 52]], bg: ['coast', .4, .5, 1.1, 'pale'], who: [['K', .14, .6, .16], ['K', .38, .62, .16, 'flip'], ['K', .62, .6, .16], ['K', .86, .62, .16, 'flip']], fx: 'drift', drift: .95 },
      { n: 'b41', say: [[1, 50, 83, 86, 'b']], bg: ['white'], who: [['O', .48, .46, .24]], fx: 'burst' },
      { n: 'b42', say: [[2, 50, 17, 88]], bg: ['coast', .7, .4, 1.5, 'pale'], who: [['R', .47, .52, .32]], fx: '' },
    ] },
    { rows: [[[44, 49]], [[100, 100]]], p: [
      { n: 'b43', say: [[3, 28, 30, 48]], bg: ['tone'], who: [['O', .7, .42, .4]], fx: '' },
      { n: 'b44', say: [[4, 74, 17, 46, 'b']], bg: ['black'], who: [['O', .36, .46, .34]], fx: 'focus beams' },
    ] },
  ],
  after4: [
    { rows: [[[33, 37], [56, 50]], [[66, 62]], [[100, 100]]], p: [
      { n: 'a40', say: [[0, 50, 83, 88]], bg: ['white'], who: [['O', .46, .42, .34]], fx: 'rays' },
      { n: 'a44', say: [], bg: ['black'], who: [['R', .46, .5, .62]], fx: '' },
      { n: 'a41', say: [[1, 29, 34, 50]], bg: ['coast', .4, .4, 1.2, 'night'], who: [['O', .72, .48, .42]], fx: 'motes' },
      { n: 'a42', say: [[2, 30, 18, 44], [3, 73, 78, 48]], bg: ['coast', .5, .5, 1, 'pale'], who: [['R', .2, .56, .34], ['O', .72, .36, .28]], fx: '' },
    ] },
  ],
  // 6. What Morrow saw
  before5: [
    { dark: 1, rows: [[[44, 48]], [[100, 100], [58, 50]]], p: [
      { n: 'b50', say: [[0, 28, 20, 44]], bg: ['black-forest2', .5, .5, 1.1, 'lift'], who: [['M', .74, .4, .12, 'sil']], fx: 'snow' },
      { n: 'b51', say: [[1, 50, 84, 88]], bg: ['white'], who: [['M', .66, .32, .24]], fx: 'focus' },
      { n: 'b52', say: [[2, 52, 18, 86]], bg: ['awinter1', .5, .4, 1.5, 'night'], who: [['S', .5, .52, .46]], fx: 'snow' },
    ] },
    { dark: 1, rows: [[[32, 28], [48, 54]], [[68, 63]], [[100, 100], [42, 48]]], p: [
      { n: 'b53', say: [[3, 50, 19, 88]], bg: ['tone'], who: [['R', .46, .64, .55]], fx: '' },
      { n: 'b57', say: [], bg: ['black'], who: [['M', .42, .5, .62]], fx: '' },
      { n: 'b54', say: [[4, 31, 33, 54]], bg: ['black-forest', .5, .5, 1.1, 'lift'], who: [['M', .84, .42, .3]], fx: 'snow' },
      { n: 'b55', say: [[5, 50, 18, 88, 'b']], bg: ['white'], who: [['R', .46, .62, .5]], fx: 'burst' },
      { n: 'b56', say: [[6, 46, 84, 86]], bg: ['black'], who: [['M', .68, .34, .34]], fx: 'focus' },
    ] },
  ],
  after5: [
    { dark: 1, rows: [[[33, 29]], [[66, 70], [52, 46]], [[100, 100], [40, 46]]], p: [
      { n: 'a50', say: [[0, 26, 40, 44, 'b']], bg: ['white'], who: [['M', .74, .42, .4]], fx: 'burst' },
      { n: 'a51', say: [[1, 50, 83, 88]], bg: ['awinter1', .5, .4, 1.5, 'pale'], who: [['S', .5, .36, .42]], fx: 'snow' },
      { n: 'a52', say: [[2, 50, 17, 86]], bg: ['black'], who: [['R', .46, .5, .42]], fx: 'snow' },
      { n: 'a53', say: [[3, 50, 80, 88]], bg: ['white'], who: [['S', .5, .32, .52, 'flip']], fx: 'rays' },
      { n: 'a54', say: [[4, 30, 24, 50]], bg: ['black-forest2', .5, .5, 1.1, 'lift'], who: [['M', .76, .46, .26]], fx: 'snow' },
    ] },
  ],
  // 7. Barrowdeep
  before6: [
    { dark: 1, rows: [[[34, 30]], [[100, 100]]], p: [
      { n: 'b60', say: [[0, 27, 26, 46]], bg: ['mountains-05', .5, .5, 1.1, 'night'], who: [['R', .8, .5, .2]], fx: 'snow drift', drift: .95, heart: [.775, .84, .05] },
      { n: 'b61', say: [[1, 33, 88, 60]], bg: ['black'], who: [['V', .6, .3, .26]], fx: 'focus snow', sfx: [['GRAAAH', 27, 15, 12, -14]] },
    ] },
    { dark: 1, rows: [[[26, 30], [38, 44]], [[60, 56]], [[78, 81], [60, 54]], [[100, 100]]], p: [
      { n: 'b62', say: [[2, 50, 20, 80]], bg: ['white'], who: [['R', .46, .64, .6]], fx: 'speed' },
      { n: 'b63', say: [[3, 28, 84, 60]], bg: ['black'], who: [['V', .5, .32, .4, 'flip']], fx: '' },
      { n: 'b64', say: [[4, 73, 34, 48]], bg: ['tone'], who: [['R', .28, .42, .6]], fx: 'snow', heart: [.5, .68, .13] },
      { n: 'b65', say: [[5, 60, 84, 62]], bg: ['black'], who: [['V', .34, .75, 1.6]], fx: '' },
      { n: 'b67', say: [], bg: ['white'], who: [], fx: 'snow', heart: [.5, .52, .32] },
      { n: 'b66', say: [[6, 30, 48, 52]], bg: ['white'], who: [['V', .76, .4, .62, 'flip']], fx: 'burst' },
    ] },
  ],
  after6: [
    { dark: 1, rows: [[[58, 52]], [[100, 100]]], p: [
      { n: 'a60', say: [[0, 30, 17, 54]], bg: ['mountains-05', .5, .5, 1.1, 'night'], who: [['V', .64, .44, .3, 'flip']], fx: 'snow' },
      { n: 'a61', say: [[1, 73, 24, 34]], bg: ['black'], who: [['V', .34, .6, 1.2]], fx: '' },
    ] },
  ],
  enda: [
    { rows: [[[32, 36], [56, 50]], [[68, 64]], [[100, 100], [46, 54]]], p: [
      { n: 'ea0', say: [[0, 50, 20, 90]], bg: ['black'], who: [], fx: 'focus', heart: [.5, .66, .26] },
      { n: 'ea1', say: [[1, 40, 87, 76]], bg: ['white'], who: [['V', .5, .3, .4, 'flip']], fx: 'rays', heart: [.73, .62, .1] },
      { n: 'ea2', say: [[2, 34, 26, 62]], bg: ['hills-01', .5, .5, 1.05, ''], who: [], fx: 'beams', heart: [.12, .72, .05, .3, .8, .045, .5, .7, .05, .71, .82, .045, .9, .68, .05] },
      { n: 'ea3', say: [[3, 50, 17, 76]], bg: ['winter4', .3, .5, 1.4, 'pale'], who: [['R', .46, .52, .44]], fx: 'snow' },
      { n: 'ea4', say: [[4, 50, 82, 88]], bg: ['winter4', .7, .5, 1.4, 'pale'], who: [['S', .5, .36, .46, 'flip']], fx: 'snow' },
    ] },
  ],
  endb: [
    { rows: [[[44, 48]], [[70, 66], [46, 54]], [[100, 100]]], p: [
      { n: 'eb0', say: [[0, 31, 22, 56]], bg: ['mountains-05', .5, .4, 1.1, 'night'], who: [['V', .68, .33, .29, 'flip'], ['R', .3, .62, .2]], fx: 'snow drift', drift: .93, heart: [.45, .8, .07] },
      { n: 'eb1', say: [[1, 46, 82, 84]], bg: ['black'], who: [['V', .48, .42, .5, 'flip']], fx: '' },
      { n: 'eb2', say: [[2, 50, 20, 88]], bg: ['white'], who: [['R', .46, .64, .5]], fx: 'snow', heart: [.82, .76, .13] },
      { n: 'eb3', say: [[3, 31, 28, 56]], bg: ['winter4', .5, .5, 1.1, ''], who: [['S', .84, .5, .3, 'flip']], fx: 'snow', heart: [.2, .74, .035] },
    ] },
  ],
};
// The corners of every panel on a page, in percent, with a gap left between them
function layout(page, gx = 1.5, gy = 1.1) {
  const out = []; let top = [0, 0], i = 0; const at = (l, x) => l[0] + (l[1] - l[0]) * x / 100;
  page.rows.forEach(([bot, ...cuts], r) => {
    const edges = [[0, 0], ...cuts, [100, 100]], last = r === page.rows.length - 1;
    for (let k = 0; k + 1 < edges.length; k++) {
      const L = edges[k], Q = edges[k + 1], l = k ? gx / 2 : 0, q = k + 2 < edges.length ? gx / 2 : 0, u = r ? gy / 2 : 0, d = last ? 0 : gy / 2;
      const pt = (e, w, dx, dy) => { const x = e[w] + dx; return [x, at(w ? bot : top, x) + dy]; };
      const c = [pt(L, 0, l, u), pt(Q, 0, -q, u), pt(Q, 1, -q, -d), pt(L, 1, l, -d)], xs = c.map(v => v[0]), ys = c.map(v => v[1]), x = Math.min(...xs), y = Math.min(...ys), w = Math.max(...xs) - x, h = Math.max(...ys) - y;
      out.push({ ...page.p[i++], x, y, w, h, shape: c.map(([a, b]) => [(a - x) / w * 100, (b - y) / h * 100]) });
    }
    top = bot;
  });
  return out;
}
// Who a letter stands for, and where the head is in their painting: across, down, height
const FIGURES = {
  R: ['p_humans_assassin+female', .46, .18, .28, 'ruska-two-knives'], S: ['p_monsters_redtail-cat', .42, .2, .34, 'silverpaw-cat-of-fortune'], B: ['p_humans_general', .54, .25, .3, 'captain-brannoc'], A: ['p_humans_marshal', .55, .25, .32, 'high-marshal-aldric'],
  Y: ['p_humans_necromancer+female', .42, .18, .3, 'ysolde-of-the-ninth-tower'], O: ['p_undead_lich', .37, .41, .24, 'lich-of-saltmere'], M: ['p_monsters_herald', .83, .41, .24, 'morrow-the-plague-crow'], V: ['p_monsters_fire-dragon', .7, .17, .3, 'vhar-the-hollow-wyrm'],
  m: ['p_humans_peasant', .45, .25, .3], K: ['p_undead_skeleton', .57, .27, .24], k: ['p_humans_royal-guard', .48, .2, .26], h: ['p_humans_mage+female', .5, .2, .3], E: ['c_Heir_To_The_Throne_images_portraits_asheviere-defeated', .47, .17, .26], T: ['p_humans_necromancer+female', .8, .16, .32],
};
// The same ink for the cards the story unlocks, as square pictures. cut: the figure that leaps out when the card attacks
const CARDART = {
  'the-heart-coal': { bg: ['black'], who: [], fx: 'focus', heart: [.5, .42, .27] },
  'loaded-dice': { bg: ['white'], who: [], fx: 'burst dice' },
  'turnip-delivery': { bg: ['winter1', .45, .4, 1.2, 'pale'], who: [['h', .22, .46, .2], ['m', .78, .46, .22, 'flip'], ['m', .48, .36, .28]], fx: 'snow' },
  'the-last-gate': { bg: ['castle', .55, .25, 1.5, 'night'], who: [['k', .2, .42, .2], ['k', .82, .42, .2, 'flip'], ['B', .52, .3, .28]], fx: 'snow beams' },
  'elin-s-vigil': { bg: ['battlefield_nohumans', .5, .3, 1.2, 'pale'], who: [['E', .48, .28, .3]], fx: 'snow' },
  'hold-the-door': { bg: ['white'], who: [['k', .16, .42, .22], ['k', .86, .42, .22, 'flip'], ['A', .52, .3, .31]], fx: 'burst' },
  'letter-forty-two': { bg: ['tone'], who: [['Y', .34, .28, .34]], fx: 'rays letter' },
  'ysolde-s-staff': { bg: ['black'], who: [['T', .5, .36, .62]], fx: 'focus motes' },
  'low-tide-lesson': { bg: ['coast', .5, .4, 1.2, 'pale'], who: [['K', .18, .4, .21], ['K', .84, .4, .21, 'flip'], ['K', .5, .33, .28]], fx: '' },
  examination: { bg: ['white'], who: [['O', .48, .42, .3]], fx: 'burst' },
  'morrow-s-warning': { bg: ['black'], who: [['M', .5, .36, .58]], fx: 'snow' },
  'a-murder-of-crows': { bg: ['black-forest2', .5, .5, 1.2, 'lift'], who: [['M', .34, .16, .1], ['M', .9, .24, .13, 'flip'], ['M', .3, .6, .16, 'flip'], ['M', .72, .42, .23]], fx: 'snow', cut: 'M' },
  'silverpaw-all-in': { bg: ['white'], who: [['S', .42, .3, .4]], fx: 'burst', heart: [.8, .3, .08], cut: 'S' },
  'ruska-third-time-lucky': { bg: ['awinter1', .5, .4, 1.5, 'night'], who: [['R', .4, .28, .34]], fx: 'snow', heart: [.74, .6, .11], cut: 'R' },
  'vhar-warm-again': { bg: ['white'], who: [['V', .52, .24, .3, 'flip']], fx: 'rays', heart: [.66, .62, .13], cut: 'V' },
  'vhar-and-the-thief': { bg: ['mountains-05', .5, .4, 1.2, 'night'], who: [['V', .46, .2, .24, 'flip'], ['R', .24, .5, .17]], fx: 'snow drift', drift: .93, heart: [.38, .68, .09], cut: 'V' },
};
const api = { CARDART, PAGES, FIGURES, layout, RATIO: 1.4 };
if (typeof module !== 'undefined') module.exports = api; else root.Manga = api;
})(typeof window !== 'undefined' ? window : globalThis);
