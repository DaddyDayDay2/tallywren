(function () {
  var $ = function (id) { return document.getElementById(id); };
  var MONEY = ['payouts', 'milesA', 'milesB', 'parkingTolls', 'otherExpenses', 'wages', 'withholding', 'paid'];
  var num = function (id) { return parseFloat($(id).value.replace(/[^0-9.\-]/g, '')) || 0; };
  var usd = function (n) { return (n < 0 ? '-$' : '$') + Math.abs(Math.round(n)).toLocaleString('en-US'); };
  var all = function (cls, text) { document.querySelectorAll(cls).forEach(function (e) { e.textContent = text; }); };
  var longDate = function (iso) {
    var p = iso.split('-');
    return new Date(+p[0], p[1] - 1, +p[2]).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  };
  var d = new Date();
  var today = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  $('year').value = today > '2027-01-15' ? '2027' : '2026';

  function render() {
    var year = +$('year').value, status = $('status').value;
    all('.y', year); all('.py', year - 1);
    $('milesBRow').hidden = year === 2027;
    $('lMilesA').textContent = year === 2027 ? 'Business miles in 2027' : 'Business miles, January 1 to June 30, 2026';
    $('hMilesA').textContent = year === 2027
      ? 'The IRS hasn’t announced the 2027 rate yet, so we use 76 cents a mile until it does.'
      : 'At 72.5 cents a mile. The rate rose to 76 cents on July 1.';
    $('agi').textContent = status === 'mfs' ? '$75,000' : '$150,000';

    var v = {}; MONEY.forEach(function (k) { v[k] = num(k); });
    var p = TallyDriver.profit({ year: year, payouts: v.payouts, milesA: v.milesA, milesB: v.milesB,
      parkingTolls: v.parkingTolls, otherExpenses: v.otherExpenses });
    var ready = p.income > 0;
    $('empty').hidden = ready; $('out').hidden = !ready;
    if (!ready) return;

    $('pIncome').textContent = usd(p.income);
    $('pMiles').textContent = '-' + usd(p.mileage);
    $('pMilesLabel').textContent = 'Mileage, ' + Math.round(p.miles).toLocaleString('en-US') + ' miles';
    $('pOther').textContent = '-' + usd(p.other);
    $('pProfit').textContent = usd(p.profit);
    $('placeholder').hidden = !p.placeholderRate;

    var input = { year: year, status: status, today: today, profit: Math.max(0, p.profit), wages: v.wages,
      withholding: v.withholding, paid: v.paid, priorHighIncome: $('priorHighIncome').checked,
      priorTax: /\d/.test($('priorTax').value) ? num('priorTax') : null };
    var r = TallyTax.estimate(input), due = r.nextDue && longDate(r.nextDue), why;
    $('headline').textContent = due ? 'Pay by ' + due : 'All ' + year + ' deadlines have passed';
    if (p.profit <= 0) {
      $('big').textContent = '$0';
      why = 'Your expenses cover your payouts, so there is no self-employment tax on this work.';
    } else if (r.exempt) {
      $('big').textContent = '$0';
      why = { under1000: 'You should owe less than $1,000 after withholding, so no estimated payment is required.',
        noPriorTax: 'With no tax last year, you generally avoid the penalty if you were a US citizen or resident for all of that year.',
        withholding: 'Your withholding already meets the safe harbor, so no estimated payment is required.' }[r.exempt];
    } else {
      $('big').textContent = usd(r.payNow);
      why = r.payNow < 0.5 ? 'Your payments so far already meet the safe harbor for this date.'
        : 'This keeps you on track for the safe harbor, based on ' + (r.basis === 'prior'
          ? ($('priorHighIncome').checked ? '110%' : '100%') + ' of your ' + (year - 1) + ' tax.' : '90% of your ' + year + ' tax.');
    }
    $('why').textContent = why;
    $('behind').hidden = !r.behind || p.profit <= 0;
    $('rIncome').textContent = usd(r.incomeTax); $('rSe').textContent = usd(r.seTax);
    $('rTotal').textContent = usd(r.total);
    $('rPaid').textContent = usd(Math.max(0, v.withholding) + Math.max(0, v.paid));
    $('lBal').textContent = r.balance < 0 ? 'Expected refund' : 'Still to pay for the year';
    $('rBal').textContent = usd(Math.abs(r.balance));
    // Tax caused by the delivery work alone: the estimate minus the same estimate with no gig profit.
    var base = TallyTax.estimate(Object.assign({}, input, { profit: 0 }));
    var gigTax = r.total - base.total;
    $('setAside').hidden = !(p.profit > 0 && gigTax > 0.5);
    $('setAside').textContent = 'The ' + (document.body.getAttribute('data-work') || 'delivery work') + ' adds about ' + usd(gigTax) + ' of federal tax, or ' +
      Math.round(gigTax / p.income * 100) + '% of your payouts. Setting that share aside from each payout keeps you covered.';
  }
  $('form').addEventListener('input', render);
  $('form').addEventListener('submit', function (e) { e.preventDefault(); });
  render();
})();
