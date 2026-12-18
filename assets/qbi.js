/* Tallywren QBI (Section 199A) deduction estimate for a sole proprietor with no employees.
   Uses the brackets, thresholds and $400 minimum in tax.js. Pure functions, no network. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./tax.js'));
  else root.TallyQBI = factory(root.TallyTax);
})(typeof self !== 'undefined' ? self : this, function (T) {
  function pos(n) { n = Number(n); return isFinite(n) && n > 0 ? n : 0; }

  /* input: year, status, profit, health (SE health insurance), retirement (SEP/solo 401k),
     wages, spouseWages, otherIncome, otherAdjustments, itemized */
  function calc(input) {
    var year = input.year || 2026, status = input.status || 'single', y = T.YEARS[year];
    var profit = Number(input.profit) || 0, wages = pos(input.wages);
    var spouse = status === 'mfj' ? pos(input.spouseWages) : 0;
    var se = T.seTax(Math.max(0, profit), wages, year), half = se.tax / 2;
    var health = pos(input.health), retirement = pos(input.retirement);
    var qbi = profit - half - health - retirement;
    var agi = Math.max(0, Math.max(0, profit) + wages + spouse + pos(input.otherIncome)
      - half - health - retirement - pos(input.otherAdjustments));
    var itemized = pos(input.itemized), deduction = Math.max(itemized, y.standard[status]);
    var before = Math.max(0, agi - deduction);
    var lo = y.qbi[status][0], hi = y.qbi[status][1];
    var deductionQBI = T.qbiDeduction(Math.max(0, qbi), before, year, status);
    var plain = Math.max(0, qbi) * 0.2, capTI = before * 0.2;
    var limit = qbi <= 0 ? 'noQBI'
      : before <= 0 ? 'noTaxable'
      : qbi >= y.qbiMin.income && deductionQBI <= y.qbiMin.deduction + 0.005 && Math.min(plain, capTI) < y.qbiMin.deduction ? 'minimum'
      : before > lo ? (before >= hi ? 'aboveRange' : 'phaseIn')
      : capTI < plain ? 'taxableCap' : 'full';
    var taxSaved = T.incomeTax(before, year, status) - T.incomeTax(before - deductionQBI, year, status);
    return {
      year: year, seTax: se.tax, halfSE: half, qbi: qbi, agi: agi, deduction: deduction,
      before: before, plain: plain, capTI: capTI, threshold: lo, top: hi,
      qbiDeduction: deductionQBI, taxable: before - deductionQBI, taxSaved: taxSaved, limit: limit,
      minimum: y.qbiMin
    };
  }
  return { calc: calc };
});
