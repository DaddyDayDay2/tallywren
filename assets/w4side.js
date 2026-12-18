// Extra W-4 withholding (Step 4(c)) to cover tax on side-gig profit. Uses TallyTax.
(function (root) {
  var T = typeof module !== 'undefined' && module.exports ? require('./tax.js') : root.TallyTax;
  // o: { year, status, wages, spouseWages, profit, paychecks }
  function estimate(o) {
    var base = { year: o.year, status: o.status, wages: o.wages, spouseWages: o.spouseWages, today: o.year + '-01-01' };
    var a = T.estimate(Object.assign({}, base, { profit: 0 }));
    var b = T.estimate(Object.assign({}, base, { profit: o.profit }));
    var extra = Math.max(0, b.total - a.total);
    var n = Math.max(1, Math.round(+o.paychecks || 1));
    return { extra: extra, seTax: b.seTax, incomeTax: b.incomeTax - a.incomeTax, addl: b.addlMedicare - a.addlMedicare,
      perCheck: Math.ceil(extra / n), paychecks: n, rate: o.profit > 0 ? extra / o.profit : 0 };
  }
  var api = { estimate: estimate };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.TallyW4Side = api;
})(this);
