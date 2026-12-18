/* Tallywren: standard mileage rate vs actual car expenses (IRS Publication 463, chapter 4).
   2026 rates as in mileage.js: 72.5 cents Jan 1 to Jun 30 (Notice 2026-10), 76 cents Jul 1 to Dec 31 (Announcement 2026-11). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.TallyCarMethod = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  var RATE_A = 0.725, RATE_B = 0.76;
  function pos(n) { n = Number(n); return isFinite(n) && n > 0 ? n : 0; }
  var r2 = function (n) { return Math.round(n * 100) / 100; };
  var COSTS = ['gas', 'insurance', 'repairs', 'tires', 'registration', 'lease', 'depreciation', 'other'];

  /* input: milesA (business miles Jan-Jun 2026), milesB (Jul-Dec 2026), totalMiles (all miles on the car in 2026);
     yearly car costs: gas, insurance, repairs, tires, registration, lease, depreciation, other, interest (car loan);
     parking (business parking and tolls, 100% deductible under both methods). */
  function calc(input) {
    var milesA = pos(input.milesA), milesB = pos(input.milesB), biz = milesA + milesB;
    var total = Math.max(pos(input.totalMiles), biz);
    var pct = total > 0 ? biz / total : 0;
    var parking = pos(input.parking);
    // Self-employed people can deduct the business share of car-loan interest under either method.
    var interest = pos(input.interest) * pct;
    var mileage = r2(milesA * RATE_A + milesB * RATE_B);
    var standard = r2(mileage + interest + parking);
    var costs = COSTS.reduce(function (t, k) { return t + pos(input[k]); }, 0);
    var actualShare = r2(costs * pct);
    var actual = r2(actualShare + interest + parking);
    return { biz: biz, total: total, pct: pct, mileage: mileage, interest: r2(interest), parking: parking,
      costs: costs, actualShare: actualShare, standard: standard, actual: actual,
      best: actual > standard ? 'actual' : 'standard', diff: r2(Math.abs(actual - standard)),
      perMileActual: biz > 0 ? (costs * pct) / biz : 0 };
  }
  return { calc: calc, RATE_A: RATE_A, RATE_B: RATE_B, COSTS: COSTS };
});
