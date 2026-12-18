/* Tallywren "how much to set aside" engine. Uses TallyTax (tax.js). Pure, no network, no storage.
   Extra federal tax caused by the side income = tax(with profit) - tax(without profit).
   Assumes W-2 withholding already covers the tax on the wages themselves. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./tax.js'));
  else root.TallySetAside = factory(root.TallyTax);
})(typeof self !== 'undefined' ? self : this, function (T) {
  function base(i, profit) {
    return T.estimate({ year: i.year, status: i.status, profit: profit, wages: i.wages, spouseWages: i.spouseWages,
      otherIncome: 0, adjustments: 0, itemized: 0, credits: 0, withholding: 0, paid: 0, priorTax: null, today: '2000-01-01' });
  }
  /* input: year, status, profit, wages, spouseWages, statePct (0-15) */
  function setAside(i) {
    var profit = Math.max(0, Number(i.profit) || 0);
    var state = Math.min(15, Math.max(0, Number(i.statePct) || 0)) / 100;
    var w = base(i, profit), wo = base(i, 0), nx = base(i, profit + 1000);
    var fedExtra = Math.max(0, w.total - wo.total);
    var seTax = w.seTax, addl = Math.max(0, w.addlMedicare - wo.addlMedicare);
    var income = Math.max(0, fedExtra - seTax - addl);
    var stateTax = profit * state;
    var total = fedExtra + stateTax;
    var pct = profit > 0 ? total / profit : 0;
    var nextPct = (Math.max(0, nx.total - wo.total) - fedExtra) / 1000 + state;
    return { profit: profit, seTax: seTax, incomeTax: income, addlMedicare: addl, federal: fedExtra, state: stateTax,
      total: total, pct: pct, nextPct: nextPct, perMonth: total / 12, perQuarter: total / 4 };
  }
  return { setAside: setAside };
});
