// Late 1099 / W-2 filing penalties (IRC 6721 filing with the IRS, 6722 copies to the payee) for forms due in 2027.
// Amounts verified on irs.gov/payments/information-return-penalties ("returns and statements due in 2027").
// Estimate only. Works in the browser (window.TallyLate) and in node (module.exports).
(function (root) {
  // tier: [label, per form, annual max small business, annual max large business]
  var TIERS = {
    ontime: ['On time', 0, 0, 0],
    t30: ['Up to 30 days late', 60, 244500, 698500],
    aug1: ['31 days late through Aug. 1', 130, 698500, 2095500],
    late: ['After Aug. 1 or not filed', 340, 1397000, 4191500]
  };
  var INTENTIONAL = 690;

  function part(count, tier, small) {
    var t = TIERS[tier] || TIERS.ontime, raw = count * t[1], cap = small ? t[2] : t[3];
    return { tier: tier, label: t[0], perForm: t[1], raw: raw, cap: cap, amount: Math.min(raw, cap), capped: raw > cap };
  }

  function estimate(o) {
    var n = Math.max(0, Math.floor(o.count || 0)), small = o.small !== false;
    var irs = part(n, o.irs, small), payee = part(n, o.payee, small);
    var all = {};
    ['t30', 'aug1', 'late'].forEach(function (k) { all[k] = part(n, k, small).amount * 2; });
    return { count: n, small: small, irs: irs, payee: payee, total: irs.amount + payee.amount, ifBoth: all };
  }

  var api = { estimate: estimate, TIERS: TIERS, INTENTIONAL: INTENTIONAL };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.TallyLate = api;
})(this);
