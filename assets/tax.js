/* Tallywren federal estimated-tax engine. Pure functions, no network, no storage.
   Sources: 2026 = Rev. Proc. 2025-32; 2027 = Rev. Proc. 2026-35; wage bases = SSA. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.TallyTax = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  var RATES = [0.10, 0.12, 0.22, 0.24, 0.32, 0.35, 0.37];
  var YEARS = {
    2026: {
      brackets: { // upper limit of each bracket except the last
        single: [12400, 50400, 105700, 201775, 256225, 640600],
        mfj: [24800, 100800, 211400, 403550, 512450, 768700],
        mfs: [12400, 50400, 105700, 201775, 256225, 384350],
        hoh: [17700, 67450, 105700, 201750, 256200, 640600]
      },
      standard: { single: 16100, mfj: 32200, mfs: 16100, hoh: 24150 },
      ssBase: 184500,
      qbi: { single: [201750, 276750], mfj: [403500, 553500], mfs: [201775, 276775], hoh: [201750, 276750] },
      qbiMin: { income: 1000, deduction: 400 },
      due: ['2026-04-15', '2026-06-15', '2026-09-15', '2027-01-15']
    },
    2027: {
      brackets: {
        single: [12800, 52025, 109125, 208325, 264550, 661375],
        mfj: [25600, 104050, 218250, 416650, 529100, 793650],
        mfs: [12800, 52025, 109125, 208325, 264550, 396825],
        hoh: [18250, 69650, 109100, 208300, 264550, 661350]
      },
      standard: { single: 16600, mfj: 33200, mfs: 16600, hoh: 24925 },
      ssBase: 192300,
      qbi: { single: [208300, 283300], mfj: [416600, 566600], mfs: [208325, 283325], hoh: [208300, 283300] },
      qbiMin: { income: 1030, deduction: 415 },
      // Jan 15, 2028 is a Saturday and Jan 17 is a federal holiday, so the last date rolls to Jan 18.
      due: ['2027-04-15', '2027-06-15', '2027-09-15', '2028-01-18']
    }
  };
  var ADDL_MEDICARE = { single: 200000, mfj: 250000, mfs: 125000, hoh: 200000 };

  function pos(n) { n = Number(n); return isFinite(n) && n > 0 ? n : 0; }

  function incomeTax(taxable, year, status) {
    var limits = YEARS[year].brackets[status], tax = 0, floor = 0;
    for (var i = 0; i < RATES.length; i++) {
      var top = i < limits.length ? limits[i] : Infinity;
      if (taxable > floor) tax += (Math.min(taxable, top) - floor) * RATES[i];
      floor = top;
    }
    return tax;
  }

  function seTax(profit, ownWages, year) {
    var base = profit * 0.9235;
    if (base < 400) return { base: 0, tax: 0 };
    var ss = Math.min(base, Math.max(0, YEARS[year].ssBase - ownWages)) * 0.124;
    return { base: base, tax: ss + base * 0.029 };
  }

  /* QBI deduction for a sole proprietor with no employees. Above the threshold the
     deduction phases out to the statutory minimum across the phase-in range. */
  function qbiDeduction(qbi, taxableBefore, year, status) {
    var y = YEARS[year], lo = y.qbi[status][0], hi = y.qbi[status][1];
    if (qbi <= 0 || taxableBefore <= 0) return 0;
    var keep = taxableBefore <= lo ? 1 : taxableBefore >= hi ? 0 : (hi - taxableBefore) / (hi - lo);
    var d = Math.min(qbi * 0.2 * keep, taxableBefore * 0.2);
    if (qbi >= y.qbiMin.income) d = Math.max(d, y.qbiMin.deduction);
    return Math.min(d, taxableBefore);
  }

  /* input: year, status, profit, wages, spouseWages, otherIncome, adjustments, itemized,
     credits, withholding, paid, priorTax (null = unknown), priorHighIncome, today (YYYY-MM-DD) */
  function estimate(input) {
    var year = input.year, status = input.status, y = YEARS[year];
    var profit = pos(input.profit), wages = pos(input.wages);
    var spouse = status === 'mfj' ? pos(input.spouseWages) : 0;
    var se = seTax(profit, wages, year);
    var half = se.tax / 2;
    var adj = pos(input.adjustments);
    var agi = Math.max(0, profit + wages + spouse + pos(input.otherIncome) - half - adj);
    var itemized = pos(input.itemized);
    var deduction = itemized || y.standard[status];
    var before = Math.max(0, agi - deduction);
    var qbi = qbiDeduction(Math.max(0, profit - half - adj), before, year, status);
    var taxable = Math.max(0, before - qbi);
    var income = Math.max(0, incomeTax(taxable, year, status) - pos(input.credits));
    var addl = 0.009 * Math.max(0, wages + spouse + se.base - ADDL_MEDICARE[status]);
    var total = income + se.tax + addl;

    var withheld = pos(input.withholding), paid = pos(input.paid);
    var current90 = total * 0.9;
    var hasPrior = input.priorTax !== null && input.priorTax !== undefined && input.priorTax !== '';
    var prior = hasPrior ? pos(input.priorTax) * (input.priorHighIncome ? 1.1 : 1) : null;
    var target = prior === null ? current90 : Math.min(current90, prior);
    var basis = prior !== null && prior < current90 ? 'prior' : 'current';
    var exempt = total - withheld < 1000 ? 'under1000'
      : prior === 0 ? 'noPriorTax'
      : withheld >= target ? 'withholding' : null;
    var required = exempt ? 0 : target - withheld; // whole-year estimated payments for safe harbor

    var next = y.due.findIndex(function (d) { return d >= input.today; });
    var share = next === -1 ? 1 : (next + 1) / 4;
    var behind = next !== 0 && paid + 0.5 < required * (next === -1 ? 1 : next / 4);
    return {
      seTax: se.tax, incomeTax: income, addlMedicare: addl, total: total,
      agi: agi, deduction: deduction, qbi: qbi, taxable: taxable,
      current90: current90, prior: prior, basis: basis, exempt: exempt, required: required,
      nextIndex: next, nextDue: next === -1 ? null : y.due[next],
      payNow: Math.max(0, required * share - paid),
      payNowFull: Math.max(0, (total - withheld) * share - paid),
      balance: total - withheld - paid, behind: behind
    };
  }
  return { YEARS: YEARS, incomeTax: incomeTax, seTax: seTax, qbiDeduction: qbiDeduction, estimate: estimate };
});
