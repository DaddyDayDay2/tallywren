/* Tallywren mileage deduction engine. Pure functions, no network, no storage.
   Sources: IRS Notice 2026-10 (72.5 cents, Jan 1 to Jun 30, 2026);
   IRS Announcement 2026-11 (76 cents, Jul 1 to Dec 31, 2026). 2027 not announced yet. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.TallyMiles = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  // Business rates in cents per mile. "official: false" marks a placeholder.
  var PERIODS = {
    '2026a': { label: 'January 1 to June 30, 2026', cents: 72.5, official: true },
    '2026b': { label: 'July 1 to December 31, 2026', cents: 76, official: true },
    '2027': { label: '2027 (placeholder until the IRS announces 2027)', cents: 76, official: false }
  };
  function clean(n) { n = +n; return isFinite(n) && n > 0 ? n : 0; }
  // Dollars for one period, worked in tenths of a cent so 72.5 stays exact.
  function deduction(miles, cents) {
    return Math.round(clean(miles) * cents * 10) / 1000;
  }
  // input: { miles2026a, miles2026b, miles2027 } (missing = 0)
  function estimate(input) {
    input = input || {};
    var rows = ['2026a', '2026b', '2027'].map(function (k) {
      var p = PERIODS[k], miles = clean(input['miles' + k]);
      return { key: k, label: p.label, cents: p.cents, official: p.official, miles: miles, amount: deduction(miles, p.cents) };
    });
    var sum = function (keys, f) {
      return rows.filter(function (r) { return keys.indexOf(r.key) !== -1; })
        .reduce(function (t, r) { return t + r[f]; }, 0);
    };
    var total2026 = Math.round(sum(['2026a', '2026b'], 'amount') * 100) / 100;
    var total2027 = Math.round(sum(['2027'], 'amount') * 100) / 100;
    return {
      rows: rows,
      miles2026: sum(['2026a', '2026b'], 'miles'), miles2027: sum(['2027'], 'miles'),
      total2026: total2026, total2027: total2027,
      total: Math.round((total2026 + total2027) * 100) / 100,
      usesPlaceholder: rows[2].miles > 0 && !rows[2].official
    };
  }
  // Split one 2026 total evenly by calendar days between two dates (inclusive), ISO strings.
  function splitByDates(miles, from, to) {
    var day = function (s) { var p = s.split('-'); return Date.UTC(+p[0], p[1] - 1, +p[2]) / 864e5; };
    var a = Math.max(day(from), day('2026-01-01')), b = Math.min(day(to), day('2026-12-31'));
    if (b < a) return { miles2026a: 0, miles2026b: 0 };
    var cut = day('2026-07-01'), days = b - a + 1;
    var first = Math.max(0, Math.min(b, cut - 1) - a + 1);
    var m = clean(miles), m1 = Math.round(m * first / days * 10) / 10;
    return { miles2026a: m1, miles2026b: Math.round((m - m1) * 10) / 10 };
  }
  return { PERIODS: PERIODS, deduction: deduction, estimate: estimate, splitByDates: splitByDates };
});
