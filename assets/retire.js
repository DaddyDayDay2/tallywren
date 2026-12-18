/* Tallywren solo 401(k) vs SEP-IRA maximum contribution estimate for a sole proprietor
   with no employees (2026 and 2027 IRS limits). Uses seTax() from tax.js. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./tax.js'));
  else root.TallyRetire = factory(root.TallyTax);
})(typeof self !== 'undefined' ? self : this, function (T) {
  var L = {
    2026: { deferral: 24500, catchUp: 8000, catchUp6063: 11250, total: 72000, comp: 360000 },
    2027: { deferral: 25500, catchUp: 8500, catchUp6063: 11750, total: 75000, comp: 375000 } // IRS Notice 2026-66
  };
  function pos(n) { n = Number(n); return isFinite(n) && n > 0 ? n : 0; }

  /* input: year (2026|2027), profit, wages (W-2 wages elsewhere, for the SS wage base), otherDeferrals (401(k)/403(b)
     deferrals at another job this year), age (at Dec 31) */
  function calc(input) {
    var year = L[input.year] ? +input.year : 2026, l = L[year], profit = pos(input.profit), age = pos(input.age);
    var se = T.seTax(profit, pos(input.wages), year), half = Math.round(se.tax * 50) / 100; // cents, like a tax return
    var comp = Math.max(0, profit - half);
    var employer = Math.min(Math.min(comp, l.comp) * 0.2, l.total);
    var other = pos(input.otherDeferrals);
    var catchMax = age >= 60 && age <= 63 ? l.catchUp6063 : age >= 50 ? l.catchUp : 0;
    var deferral = Math.min(Math.max(0, l.deferral - other), comp);
    var employer401 = Math.min(employer, l.total - deferral, comp - deferral);
    var catchUp = Math.min(Math.max(0, catchMax - Math.max(0, other - l.deferral)), comp - deferral - employer401);
    var solo = deferral + employer401 + catchUp;
    return {
      seTax: se.tax, halfSE: half, comp: comp, sep: employer, deferral: deferral,
      employer401: employer401, catchUp: catchUp, catchMax: catchMax, solo: solo,
      extra: solo - employer, limits: l, year: year
    };
  }
  return { LIMITS: L, calc: calc };
});
