/* Tallywren self-employed deductions checklist engine (2026 tax year). Pure functions, no network.
   Uses TallyTax (tax.js) for income tax, self-employment tax and QBI. Rates: IRS Notice 2026-10 and
   Announcement 2026-11 (mileage 72.5c Jan-Jun, 76c Jul-Dec 2026); Rev. Proc. 2013-13 (home office
   simplified $5 x up to 300 sq ft); IRC 274(n) (meals 50%); IRC 162(l) (SE health insurance). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./tax.js'));
  else root.TallyDeduct = factory(root.TallyTax);
})(typeof self !== 'undefined' ? self : this, function (TallyTax) {
  var YEAR = 2026;
  // Plain business expenses: dollars in = dollars deducted.
  var PLAIN = ['parking', 'supplies', 'software', 'fees', 'ads', 'equipment', 'travel', 'insurance', 'education', 'pros', 'labor', 'other'];
  function pos(n) { n = Number(n); return isFinite(n) && n > 0 ? n : 0; }
  function cents(n) { return Math.round(n * 100) / 100; }

  function tax(profit, input, adjustments) {
    return TallyTax.estimate({
      year: YEAR, status: input.status || 'single', profit: profit, wages: pos(input.wages),
      spouseWages: 0, otherIncome: 0, adjustments: adjustments, itemized: 0, credits: 0,
      withholding: 0, paid: 0, priorTax: null, today: '2027-01-01'
    });
  }

  /* input: gross, status, wages, milesA (Jan-Jun), milesB (Jul-Dec), phone (yearly bill), phonePct (0-100),
     sqft (home office), meals (full amount spent), health (premiums), retire (SEP/solo 401k), plus PLAIN keys. */
  function calc(input) {
    input = input || {};
    var gross = pos(input.gross);
    var lines = {
      mileage: cents(pos(input.milesA) * 0.725 + pos(input.milesB) * 0.76),
      phone: cents(pos(input.phone) * Math.min(100, pos(input.phonePct)) / 100),
      meals: cents(pos(input.meals) * 0.5)
    };
    PLAIN.forEach(function (k) { lines[k] = cents(pos(input[k])); });
    var other = 0;
    for (var k in lines) other += lines[k];
    // Simplified home office can't create a loss: capped at profit after everything else.
    var homeRaw = 5 * Math.min(300, pos(input.sqft));
    lines.home = cents(Math.min(homeRaw, Math.max(0, gross - other)));
    var business = cents(other + lines.home);
    var profit = gross - business; // can be negative (a loss)

    var se = TallyTax.seTax(Math.max(0, profit), pos(input.wages), YEAR).tax;
    var retire = pos(input.retire);
    // SE health insurance is limited to net profit minus half of SE tax and plan contributions.
    var health = cents(Math.min(pos(input.health), Math.max(0, profit - se / 2 - retire)));
    var adjust = health + retire;

    var before = tax(gross, input, 0), after = tax(Math.max(0, profit), input, adjust);
    // A Schedule C loss offsets other income (wages) for income tax.
    var lossOffset = profit < 0 ? -profit : 0;
    if (lossOffset) after = tax(0, { status: input.status, wages: Math.max(0, pos(input.wages) - lossOffset) }, adjust);
    var savedSE = before.seTax - after.seTax;
    var savedIncome = (before.incomeTax + before.addlMedicare) - (after.incomeTax + after.addlMedicare);
    return {
      lines: lines, homeCapped: lines.home < homeRaw, business: business, gross: gross, profit: cents(profit),
      health: health, healthCapped: health < pos(input.health), retire: retire,
      halfSE: cents(after.seTax / 2), qbi: cents(after.qbi),
      taxBefore: cents(before.total), taxAfter: cents(after.total),
      savedSE: cents(savedSE), savedIncome: cents(savedIncome), saved: cents(before.total - after.total)
    };
  }
  return { calc: calc, PLAIN: PLAIN, YEAR: YEAR };
});
