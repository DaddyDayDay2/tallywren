// Cake / cupcake / cookie pricing math. Margin pricing: price = cost / (1 - margin).
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.TallyCake = factory();
}(this, function () {
  var r2 = function (n) { return Math.round((n + Number.EPSILON) * 100) / 100; };
  var up = function (n) { return Math.ceil(n * 100 - 1e-7) / 100; };  // prices round up to the cent
  var pos = function (n) { n = Number(n); return isFinite(n) && n > 0 ? n : 0; };
  function price(i) {
    var ingredients = pos(i.ingredients), supplies = pos(i.supplies);
    var labor = pos(i.hours) * pos(i.rate);
    var overhead = (ingredients + supplies) * Math.min(pos(i.overheadPct), 500) / 100;
    var cost = ingredients + supplies + labor + overhead;
    var margin = Math.min(pos(i.marginPct), 90) / 100;   // cap: 90% margin = 10x cost
    var total = up(cost / (1 - margin));
    var count = pos(i.count);
    return {
      labor: r2(labor), overhead: r2(overhead), cost: r2(cost), price: r2(total),
      profit: r2(total - cost), perUnit: count ? up(total / count) : 0,
      costPerUnit: count ? r2(cost / count) : 0, marginUsed: margin, markupPct: cost ? r2((total / cost - 1) * 100) : 0
    };
  }
  return { price: price };
}));
