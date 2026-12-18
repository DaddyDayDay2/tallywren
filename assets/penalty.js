// Estimated tax underpayment penalty, tax year 2026 (Form 2210, regular method, Part IV logic).
// Estimate only. Works in the browser (window.TallyPenalty) and in node (module.exports).
(function (root) {
  // IRS underpayment interest rate (individuals), by calendar quarter start. Verified: see page Sources.
  var RATES = [
    ['2026-01-01', 0.07],
    ['2026-04-01', 0.06],
    ['2026-07-01', 0.07],
    ['2026-10-01', 0.07],
    ['2027-01-01', 0.08] // also used for Apr 1-15, 2027 until that rate is posted
  ];
  var DUE = ['2026-04-15', '2026-06-15', '2026-09-15', '2027-01-15'];
  var END = '2027-04-15'; // penalty stops at the earlier of payment date or this date

  var DAY = 86400000;
  function d(s) { var p = String(s).split('-'); return Date.UTC(+p[0], +p[1] - 1, +p[2]); }
  function iso(t) { return new Date(t).toISOString().slice(0, 10); }
  function r2(n) { return Math.round(n * 100) / 100; }

  // Interest factor for one dollar outstanding from day a (exclusive) to day b (inclusive), using
  // the quarter rates, each day at rate/365 (2026 and 2027 both have 365 days).
  function factor(a, b) {
    var f = 0;
    for (var i = 0; i < RATES.length; i++) {
      var s = d(RATES[i][0]), e = i + 1 < RATES.length ? d(RATES[i + 1][0]) - DAY : d(END);
      var lo = Math.max(a, s - DAY), hi = Math.min(b, e);
      if (hi > lo) f += RATES[i][1] * ((hi - lo) / DAY) / 365;
    }
    return f;
  }

  // o: { tax, priorTax, priorFullYear (bool), highAgi (bool), withholding, payments: [{amount, date}], payDate }
  function estimate(o) {
    var tax = Math.max(0, +o.tax || 0), prior = Math.max(0, +o.priorTax || 0);
    var wh = Math.max(0, +o.withholding || 0);
    var payDate = o.payDate && d(o.payDate) < d(END) ? o.payDate : END;
    var pays = (o.payments || []).filter(function (p) { return +p.amount > 0 && p.date; })
      .map(function (p) { return { amount: +p.amount, date: p.date }; });
    var estTotal = pays.reduce(function (s, p) { return s + p.amount; }, 0);
    var res = { tax: tax, withholding: wh, estTotal: r2(estTotal) };

    res.owedAfterWh = r2(tax - wh);
    var cur90 = tax * 0.9, priorPct = o.highAgi ? 1.1 : 1, priorReq = prior * priorPct;
    var usePrior = o.priorFullYear !== false && priorReq < cur90;
    res.required = r2(o.priorFullYear === false ? cur90 : Math.min(cur90, priorReq));
    res.basis = usePrior ? (o.highAgi ? '110% of your 2025 tax' : '100% of your 2025 tax') : '90% of your 2026 tax';
    res.priorPct = priorPct;

    if (tax - wh < 1000) { res.exempt = 'under1000'; res.penalty = 0; return res; }
    if (o.priorFullYear !== false && prior === 0) { res.exempt = 'zeroPrior'; res.penalty = 0; return res; }

    // Credits: withholding counts as paid in four equal parts on the due dates; estimated
    // payments count on the day paid. Payments before payDate only (the balance is paid then).
    var credits = DUE.map(function (dt) { return { amount: wh / 4, t: d(dt) }; });
    pays.forEach(function (p) { credits.push({ amount: p.amount, t: d(p.date) }); });
    credits.sort(function (a, b) { return a.t - b.t; });

    var inst = DUE.map(function (dt) { return { due: dt, t: d(dt), req: res.required / 4, left: res.required / 4, paidOnTime: 0, penalty: 0 }; });
    var stop = d(payDate);
    credits.forEach(function (c) {
      var amt = c.amount;
      for (var i = 0; i < inst.length && amt > 0; i++) {
        var q = inst[i];
        if (q.left <= 0) continue;
        var use = Math.min(q.left, amt);
        if (c.t <= q.t) q.paidOnTime += use;
        else if (c.t < stop) q.penalty += use * factor(q.t, Math.min(c.t, stop));
        else break; // paid on/after payDate: handled with the final balance below
        q.left -= use; amt -= use;
      }
    });
    inst.forEach(function (q) {
      if (q.left > 0.004 && stop > q.t) q.penalty += q.left * factor(q.t, stop);
      q.short = r2(q.req - q.paidOnTime);
      q.req = r2(q.req); q.paidOnTime = r2(q.paidOnTime); q.penalty = r2(q.penalty);
    });
    res.installments = inst.map(function (q) { return { due: q.due, required: q.req, paidOnTime: q.paidOnTime, short: q.short, penalty: q.penalty }; });
    res.penalty = r2(inst.reduce(function (s, q) { return s + q.penalty; }, 0));
    res.payDate = payDate;
    res.balanceDue = r2(tax - wh - estTotal);
    return res;
  }

  var api = { estimate: estimate, factor: function (a, b) { return factor(d(a), d(b)); }, RATES: RATES, DUE: DUE, END: END, iso: iso };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.TallyPenalty = api;
})(this);
