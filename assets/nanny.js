/* Tallywren household employer ("nanny tax") estimate. Pure functions, no network, no storage.
   Sources: IRS Publication 926 for 2026 and for 2027. Estimate only, not tax advice. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.TallyNanny = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  var YEARS = {
    2026: { threshold: 3000, ssBase: 184500, futaQuarter: 1000, futaBase: 7000, w2Due: 'February 1, 2027', schedHDue: 'April 15, 2027', quarters: '2025 or 2026' },
    2027: { threshold: 3100, ssBase: 192300, futaQuarter: 1000, futaBase: 7000, w2Due: 'January 31, 2028', schedHDue: 'April 18, 2028', quarters: '2026 or 2027' }
  };
  var SS = 0.062, MED = 0.0145, FUTA_NET = 0.006;

  function pos(n) { n = Number(n); return isFinite(n) && n > 0 ? n : 0; }
  function r2(n) { return Math.round(n * 100) / 100; }

  /* input: year, wages (cash wages paid to this worker in the year),
     relation: 'none' | 'spouse' | 'child' (your child under 21) | 'parent',
     under18: true if the worker was under 18 at any time in the year and household work
              isn't their principal occupation (students count as not principal),
     quarter1000: true if you paid $1,000+ cash wages to all household employees in any
              calendar quarter of this year or last year,
     payShare: true if you pay the employee's share instead of withholding it */
  function estimate(input) {
    var y = YEARS[input.year || 2026];
    var wages = pos(input.wages), rel = input.relation || 'none';
    var ficaExemptWhy = null;
    if (rel === 'spouse') ficaExemptWhy = 'spouse';
    else if (rel === 'child') ficaExemptWhy = 'child';
    else if (rel === 'parent') ficaExemptWhy = 'parent';
    else if (input.under18) ficaExemptWhy = 'under18';
    else if (wages < y.threshold) ficaExemptWhy = 'under';

    var fica = !ficaExemptWhy;
    var ssShare = fica ? Math.min(wages, y.ssBase) * SS : 0;
    var medShare = fica ? wages * MED : 0;
    var oneShare = ssShare + medShare;

    var futaExempt = rel === 'spouse' || rel === 'child' || rel === 'parent';
    var futa = !futaExempt && !!input.quarter1000 ? Math.min(wages, y.futaBase) * FUTA_NET : 0;
    var futaApplies = !futaExempt && !!input.quarter1000 && wages > 0;

    var employerShare = oneShare;
    var employeeWithheld = input.payShare ? 0 : oneShare;
    var youPayForShare = input.payShare ? oneShare : 0;

    return {
      year: input.year || 2026, quarters: y.quarters, threshold: y.threshold, w2Due: y.w2Due, schedHDue: y.schedHDue,
      wages: r2(wages), fica: fica, ficaExemptWhy: ficaExemptWhy,
      employerShare: r2(employerShare), employeeShare: r2(oneShare),
      employeeWithheld: r2(employeeWithheld), youPayForShare: r2(youPayForShare),
      futaApplies: futaApplies, futa: r2(futa),
      scheduleH: fica || futaApplies, w2: fica,
      totalCost: r2(wages + employerShare + youPayForShare + futa),
      taxToIrs: r2(employerShare + oneShare + futa),
      netPay: r2(wages - employeeWithheld)
    };
  }

  return { YEARS: YEARS, estimate: estimate };
});
