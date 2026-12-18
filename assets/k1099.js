/* Tallywren: "Will I get a 1099-K?" checker. Estimate only, not tax advice.
   Third-party network (payment app / marketplace) rule: a form when gross payments for goods or services
   exceed $20,000 AND transactions exceed 200 in the calendar year (OBBBA, P.L. 119-21, retroactive).
   Payment card transactions (a card processor such as a card terminal): no minimum. */
(function (root) {
  var YEARS = {
    2026: { amount: 20000, count: 200, due: 'Monday, February 1, 2027' },
    2027: { amount: 20000, count: 200, due: 'Monday, January 31, 2028' }
  };
  // p: { appGross, appCount, cardGross, personal }
  function check(p, year) {
    var y = YEARS[year] || YEARS[2026];
    var app = Math.max(0, +p.appGross || 0), cnt = Math.max(0, Math.floor(+p.appCount || 0));
    var card = Math.max(0, +p.cardGross || 0), personal = Math.max(0, +p.personal || 0);
    var appForm = app > y.amount && cnt > y.count;
    var cardForm = card > 0;
    var r = { appForm: appForm, cardForm: cardForm, any: appForm || cardForm, due: y.due, notes: [] };
    if (appForm) r.notes.push('Payment app / marketplace: ' + money(app) + ' in ' + cnt + ' payments is over both limits ($' + y.amount.toLocaleString('en-US') + ' and ' + y.count + ' payments), so expect a 1099-K from each app that went over.');
    else if (app > 0) r.notes.push('Payment app / marketplace: ' + money(app) + ' in ' + cnt + ' payments is not over both limits ($' + y.amount.toLocaleString('en-US') + ' and ' + y.count + ' payments), so a federal 1099-K isn\'t required. Some apps send one anyway, and some states use lower limits.');
    if (cardForm) r.notes.push('Card payments: ' + money(card) + ' taken by credit or debit card through a card processor is reported on a 1099-K at any amount.');
    if (personal > 0) r.notes.push('Personal payments (' + money(personal) + '), like gifts, splitting a bill or being paid back, are not income and shouldn\'t be on a 1099-K. Ask friends to mark them as personal.');
    r.taxable = app + card;
    return r;
  }
  function money(n) { return '$' + Math.round(n).toLocaleString('en-US'); }
  root.TallyK1099 = { YEARS: YEARS, check: check };
})(typeof window !== 'undefined' ? window : module.exports);
