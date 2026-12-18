/* Tallywren self-employment tax (Schedule SE + Form 8959 SE part). Uses TallyTax for year data. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./tax.js'));
  else root.TallySE = factory(root.TallyTax);
})(typeof self !== 'undefined' ? self : this, function (T) {
  var ADDL = { single: 200000, mfj: 250000, mfs: 125000, hoh: 200000 };
  function pos(n) { n = Number(n); return isFinite(n) && n > 0 ? n : 0; }

  /* input: year, status, profit (net SE profit), wages (your own W-2 wages, for the wage-base cap) */
  function calc(input) {
    var y = T.YEARS[input.year], profit = pos(input.profit), wages = pos(input.wages);
    var base = profit * 0.9235;
    if (base < 400) base = 0;
    var room = Math.max(0, y.ssBase - wages);
    var ssBase = Math.min(base, room);
    var ss = ssBase * 0.124, medicare = base * 0.029;
    var se = ss + medicare;
    // Form 8959: the SE threshold is reduced (not below zero) by Medicare wages.
    var addl = 0.009 * Math.max(0, base - Math.max(0, ADDL[input.status || 'single'] - wages));
    return { base: base, ssBase: ssBase, capped: base > room, ss: ss, medicare: medicare, seTax: se,
      half: se / 2, addl: addl, total: se + addl, rate: profit > 0 ? (se + addl) / profit : 0 };
  }
  return { calc: calc, ADDL: ADDL };
});
