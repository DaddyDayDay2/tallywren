(function () {
  var $ = function (id) { return document.getElementById(id); };
  var num = function (id) { return parseFloat($(id).value.replace(/[^0-9.]/g, '')) || 0; };
  var usd = function (n) { return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
  var usd0 = function (n) { return '$' + Math.round(n).toLocaleString('en-US'); };
  var pct = function (n) { return (n * 100).toFixed(1) + '%'; };
  var F = ['takeHome', 'expenses', 'hours', 'weeks', 'wages', 'statePct'];

  function render() {
    var input = { year: +$('year').value, status: $('status').value };
    F.forEach(function (k) { input[k] = num(k); });
    var ready = input.takeHome > 0 && input.hours > 0 && input.weeks > 0;
    $('empty').hidden = ready; $('out').hidden = !ready;
    if (!ready) return;
    var r = TallyRate.calc(input);
    $('big').textContent = usd(r.rate); $('per').textContent = 'an hour';
    $('why').textContent = 'That is ' + usd0(r.revenue) + ' a year in billings (' + usd0(r.monthly) + ' a month) over ' + r.hours.toLocaleString('en-US') + ' billable hours.';
    $('rRev').textContent = usd(r.revenue);
    $('rExp').textContent = usd(r.expenses);
    $('rProfit').textContent = usd(r.profit);
    $('rFed').textContent = usd(r.fedTax);
    $('rState').textContent = usd(r.stateTax);
    $('rKeep').textContent = usd(r.profit - r.tax);
    $('rPct').textContent = pct(r.setAsidePct);
  }
  var q = new URLSearchParams(location.search);
  ['year', 'status'].concat(F).forEach(function (k) { if (q.get(k)) $(k).value = q.get(k); });
  $('form').addEventListener('input', render);
  $('form').addEventListener('change', render);
  $('form').addEventListener('submit', function (e) { e.preventDefault(); });
  render();
})();
