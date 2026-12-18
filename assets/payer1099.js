/* Tallywren: "Do I need to send a 1099-NEC?" checker. Estimate only, not tax advice.
   Thresholds: payments made in 2026 = $2,000 (OBBBA, P.L. 119-21); 2027 = $2,100 (indexed, i1099mec Rev. Dec 2026). */
(function (root) {
  var YEARS = {
    2026: { threshold: 2000, due: 'Monday, February 1, 2027', dueShort: 'Feb 1, 2027' },
    2027: { threshold: 2100, due: 'Monday, January 31, 2028', dueShort: 'Jan 31, 2028' }
  };
  // p: { direct, card, payee: 'person'|'corp'|'attorney', what: 'services'|'rent'|'goods', business: bool }
  function check(p, year) {
    var y = YEARS[year] || YEARS[2026], t = y.threshold;
    var direct = Math.max(0, +p.direct || 0), card = Math.max(0, +p.card || 0);
    var r = { threshold: t, direct: direct, card: card, form: null, send: false, reason: '' };
    if (!p.business) { r.reason = 'Personal payments (not for a business or rental) are not reported on a 1099.'; return r; }
    if (p.what === 'goods') { r.reason = 'Payments for goods or merchandise only are not reported on a 1099-NEC.'; return r; }
    if (p.payee === 'corp' && p.what === 'services') { r.reason = 'Most payments to corporations are exempt (medical and legal services are exceptions).'; return r; }
    if (p.payee === 'corp' && p.what === 'rent') { r.reason = 'Rent paid to a corporation (including most property managers set up as one) is exempt.'; return r; }
    r.form = p.what === 'rent' ? '1099-MISC' : '1099-NEC';
    if (direct >= t) { r.send = true; r.reason = 'You paid ' + money(direct) + ' by check, cash or bank transfer, at or over the ' + money(t) + ' threshold.'; return r; }
    r.reason = 'Paid by check, cash or bank transfer: ' + money(direct) + ', under the ' + money(t) + ' threshold.' +
      (card > 0 ? ' The ' + money(card) + ' paid by card or payment app is reported by the payment company on a 1099-K, not by you.' : '');
    return r;
  }
  function money(n) { return '$' + Math.round(n).toLocaleString('en-US'); }
  root.TallyPayer1099 = { YEARS: YEARS, check: check };
})(typeof window !== 'undefined' ? window : module.exports);
