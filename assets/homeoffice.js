/* Tallywren home office deduction (IRS Pub 587, Form 8829, simplified method Rev. Proc. 2013-13). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.TallyHomeOffice = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  var RATE = 5, MAX_SQFT = 300, DEPR = 1 / 39; // nonresidential real property, 39 years straight line
  function pos(n) { n = Number(n); return isFinite(n) && n > 0 ? n : 0; }

  /* input: office, home (sq ft); profit (business profit before the home office deduction);
     interest, taxes (yearly mortgage interest + real estate taxes); rent, utilities, insurance, repairs, other (yearly);
     basis (home cost or value, whichever is lower, minus land; owners only; 0 for renters). */
  function calc(input) {
    var office = pos(input.office), home = pos(input.home), profit = pos(input.profit);
    var pct = home > 0 ? Math.min(1, office / home) : 0;

    // Simplified: $5 x up to 300 sq ft, capped at gross income from the business use of the home.
    var simpleRaw = RATE * Math.min(office, MAX_SQFT);
    var simple = Math.min(simpleRaw, profit);

    // Regular (Form 8829): tier 1 interest + taxes always allowed; tier 2 operating costs, then tier 3
    // depreciation, only up to what's left of the profit. Excess carries forward to next year.
    var tier1 = (pos(input.interest) + pos(input.taxes)) * pct;
    var tier2 = (pos(input.rent) + pos(input.utilities) + pos(input.insurance) + pos(input.repairs) + pos(input.other)) * pct;
    var tier3 = pos(input.basis) * pct * DEPR;
    var room = Math.max(0, profit - tier1);
    var op = Math.min(tier2, room); room -= op;
    var dep = Math.min(tier3, room);
    var regular = tier1 + op + dep;
    var carry = (tier2 - op) + (tier3 - dep);

    return { pct: pct, simpleRaw: simpleRaw, simple: simple, simpleCapped: simple < simpleRaw,
      tier1: tier1, tier2: tier2, tier3: tier3, op: op, dep: dep, regular: regular, carry: carry,
      best: regular > simple ? 'regular' : 'simple', diff: Math.abs(regular - simple) };
  }
  return { calc: calc, RATE: RATE, MAX_SQFT: MAX_SQFT };
});
