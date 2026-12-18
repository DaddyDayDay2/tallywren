/* Tallywren delivery-driver profit helper. Pure functions, no network, no storage.
   Turns app payouts, miles and other costs into Schedule C profit, using the
   standard mileage rates in mileage.js (TallyMiles). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./mileage.js'));
  else root.TallyDriver = factory(root.TallyMiles);
})(typeof self !== 'undefined' ? self : this, function (Miles) {
  function clean(n) { n = +n; return isFinite(n) && n > 0 ? n : 0; }
  /* input: year (2026|2027), payouts (including tips), milesA (Jan-Jun 2026 or all of 2027),
     milesB (Jul-Dec 2026; ignored for 2027), parkingTolls, otherExpenses */
  function profit(input) {
    input = input || {};
    var m = +input.year === 2027
      ? Miles.estimate({ miles2027: input.milesA })
      : Miles.estimate({ miles2026a: input.milesA, miles2026b: input.milesB });
    var mileage = +input.year === 2027 ? m.total2027 : m.total2026;
    var miles = +input.year === 2027 ? m.miles2027 : m.miles2026;
    var income = clean(input.payouts);
    var other = clean(input.parkingTolls) + clean(input.otherExpenses);
    var expenses = Math.round((mileage + other) * 100) / 100;
    return {
      income: income, miles: miles, mileage: mileage, other: other, expenses: expenses,
      profit: Math.round((income - expenses) * 100) / 100,
      placeholderRate: +input.year === 2027 && miles > 0 && !Miles.PERIODS['2027'].official
    };
  }
  return { profit: profit };
});
