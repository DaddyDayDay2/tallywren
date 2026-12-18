/* Tallywren freelance rate: works back from a take-home goal to the hourly rate to charge.
   Federal tax (income + self-employment) comes from tax.js; state tax is an optional flat %. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./tax.js'));
  else root.TallyRate = factory(root.TallyTax);
})(typeof self !== 'undefined' ? self : this, function (T) {
  function pos(n) { n = Number(n); return isFinite(n) && n > 0 ? n : 0; }
  function fed(profit, wages, year, status) {
    return T.estimate({ year: year, status: status, profit: profit, wages: wages, today: year + '-01-01', priorTax: null }).total;
  }
  /* input: year, status, takeHome (yearly, after tax and expenses), expenses (yearly business),
     hours (billable per week), weeks (worked per year), wages (W-2 elsewhere), statePct */
  function calc(input) {
    var year = input.year || 2027, status = input.status || 'single';
    var goal = pos(input.takeHome), wages = pos(input.wages), state = Math.min(pos(input.statePct), 20) / 100;
    var base = fed(0, wages, year, status);
    var keep = function (p) { return p - (fed(p, wages, year, status) - base) - p * state; };
    var lo = 0, hi = Math.max(1000, goal * 3);
    while (keep(hi) < goal) hi *= 2;
    for (var i = 0; i < 60; i++) { var mid = (lo + hi) / 2; if (keep(mid) < goal) lo = mid; else hi = mid; }
    var profit = goal > 0 ? hi : 0, expenses = pos(input.expenses);
    var tax = profit - keep(profit), revenue = profit + expenses;
    var hours = pos(input.hours) * pos(input.weeks);
    return {
      profit: profit, tax: tax, fedTax: fed(profit, wages, year, status) - base, stateTax: profit * state,
      expenses: expenses, revenue: revenue, hours: hours,
      rate: hours ? revenue / hours : 0, taxPct: profit ? tax / profit : 0,
      monthly: revenue / 12, setAsidePct: revenue ? tax / revenue : 0
    };
  }
  return { calc: calc };
});
