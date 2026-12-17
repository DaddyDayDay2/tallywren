(function () {
  var $ = function (id) { return document.getElementById(id); };
  var MONEY = ['profit', 'wages', 'spouseWages', 'withholding', 'paid', 'otherIncome', 'adjustments', 'itemized', 'credits'];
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
    $('spouseRow').hidden = status !== 'mfj';
    $('agi').textContent = status === 'mfs' ? '$75,000' : '$150,000';

    var input = { year: year, status: status, today: today, priorHighIncome: $('priorHighIncome').checked,
      priorTax: /\d/.test($('priorTax').value) ? num('priorTax') : null };
    MONEY.forEach(function (k) { input[k] = num(k); });
    var ready = input.profit > 0;
    $('empty').hidden = ready; $('out').hidden = !ready;
    if (!ready) return;

    var r = TallyTax.estimate(input), due = r.nextDue && longDate(r.nextDue), why;
    $('headline').textContent = due ? 'Pay by ' + due : 'All ' + year + ' deadlines have passed';
    if (r.exempt) {
      $('big').textContent = '$0';
      why = { under1000: 'You should owe less than $1,000 after withholding, so no estimated payment is required.',
        noPriorTax: 'With no tax last year, you generally avoid the penalty if you were a US citizen or resident for all of that year.',
        withholding: 'Your withholding already meets the safe harbor, so no estimated payment is required.' }[r.exempt];
    } else {
      $('big').textContent = usd(r.payNow);
      why = r.payNow < 0.5 ? 'Your payments so far already meet the safe harbor for this date.'
        : 'This keeps you on track for the safe harbor, based on ' + (r.basis === 'prior'
          ? (input.priorHighIncome ? '110%' : '100%') + ' of your ' + (year - 1) + ' tax.' : '90% of your ' + year + ' tax.');
    }
    $('why').textContent = why;
    $('behind').hidden = !r.behind;
    $('behind').textContent = 'This includes catching up on earlier ' + year + ' deadlines. You may owe a small penalty for those periods. Paying sooner keeps it lower.';
    $('rIncome').textContent = usd(r.incomeTax); $('rSe').textContent = usd(r.seTax);
    $('rowAddl').hidden = r.addlMedicare < 0.5; $('rAddl').textContent = usd(r.addlMedicare);
    $('rTotal').textContent = usd(r.total); $('rPaid').textContent = usd(Math.max(0, input.withholding) + Math.max(0, input.paid));
    $('lBal').textContent = r.balance < 0 ? 'Expected refund' : 'Still to pay for the year';
    $('rBal').textContent = usd(Math.abs(r.balance));
    $('full').hidden = !(due && r.payNowFull > (r.exempt ? 0 : r.payNow) + 0.5);
    $('full').textContent = 'To stay on pace to owe nothing when you file, pay ' + usd(r.payNowFull) + ' by this date instead.';
  }
  $('form').addEventListener('input', render);
  $('form').addEventListener('submit', function (e) { e.preventDefault(); });
  render();
})();
