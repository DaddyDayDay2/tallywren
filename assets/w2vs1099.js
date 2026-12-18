/* Tallywren 1099 vs W-2 comparison. Pure functions on top of TallyTax (tax.js).
   Assumes this job is the household's only income, standard deduction, no credits. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./tax.js'));
  else root.TallyW2 = factory(root.TallyTax);
})(typeof self !== 'undefined' ? self : this, function (T) {
  function pos(n) { n = Number(n); return isFinite(n) && n > 0 ? n : 0; }

  /* Employee side: federal income tax + employee FICA (6.2% SS to the wage base, 1.45% Medicare,
     0.9% Additional Medicare above the threshold — the estimate() call already includes that). */
  function w2(input) {
    var wages = pos(input.salary);
    var e = T.estimate({ year: input.year, status: input.status, wages: wages, profit: 0, priorTax: null, today: '0000-00-00' });
    var ss = Math.min(wages, T.YEARS[input.year].ssBase) * 0.062;
    var medicare = wages * 0.0145 + e.addlMedicare;
    var taxes = e.incomeTax + ss + medicare;
    var takeHome = wages - taxes;
    var benefits = pos(input.benefits);
    return { gross: wages, incomeTax: e.incomeTax, fica: ss + medicare, taxes: taxes,
      takeHome: takeHome, benefits: benefits, value: takeHome + benefits };
  }

  /* Contractor side: self-employment tax with the half-SE deduction and QBI, via estimate(). */
  function contractor(input) {
    var pay = pos(input.pay), expenses = pos(input.expenses);
    var profit = pay - expenses;
    var e = T.estimate({ year: input.year, status: input.status, profit: Math.max(0, profit), wages: 0, priorTax: null, today: '0000-00-00' });
    var taxes = e.incomeTax + e.seTax + e.addlMedicare;
    return { gross: pay, expenses: expenses, profit: profit, incomeTax: e.incomeTax,
      seTax: e.seTax + e.addlMedicare, qbi: e.qbi, taxes: taxes, takeHome: profit - taxes, value: profit - taxes };
  }

  /* 1099 pay (same expenses) that leaves you as well off as the W-2 job incl. benefits. */
  function breakEven(input, target) {
    var lo = 0, hi = 20000000;
    for (var i = 0; i < 80; i++) {
      var mid = (lo + hi) / 2;
      if (contractor({ year: input.year, status: input.status, pay: mid, expenses: input.expenses }).value < target) lo = mid; else hi = mid;
    }
    return Math.round(hi * 100) / 100;
  }

  /* input: year, status, salary, benefits, pay (1099 annual), expenses */
  function compare(input) {
    var a = w2(input), b = contractor(input);
    var be = breakEven(input, a.value);
    return { w2: a, c1099: b, difference: b.value - a.value, breakEven: be,
      breakEvenHourly: be / 2080, ratio: a.gross > 0 ? be / a.gross : null };
  }
  return { w2: w2, contractor: contractor, breakEven: breakEven, compare: compare };
});
