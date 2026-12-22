// What the shop sells, and how a purchase is paid for.
// Prices are in pence. The ids are the product names to create in App Store Connect when the game becomes an app.
(function (root) {
const ROW = (kind, slug, sizes) => sizes.map(([packs, price]) => ({ id: `hollowmarch.${slug}.${packs}`, kind, packs, price })), STD = [[1, 99], [5, 399], [12, 799]];
const GOODS = [...ROW('monster', 'monsters', STD), ...ROW('wild', 'packs', STD), ...ROW('samurai', 'samurai', STD), ...ROW('weapon', 'armoury', STD), ...ROW('premium', 'premium', [[1, 249], [5, 999]])];
// The iPhone app will provide root.HollowmarchPay.buy(id), backed by Apple In-App Purchase, which answers { receipt } once
// Apple has taken the payment. Until then the shop is a test: it hands the packs over and no money can move.
const till = () => root.HollowmarchPay;
const live = () => !!(till() && till().buy);
let n = 0;
async function buy(g) { if (live()) { const r = await till().buy(g.id); return r && r.receipt ? r : null; } return { receipt: 'test-' + Date.now().toString(36) + '-' + (++n) }; }
const api = { GOODS, live, buy };
if (typeof module !== 'undefined') module.exports = api; else root.Shop = api;
})(typeof window !== 'undefined' ? window : globalThis);
