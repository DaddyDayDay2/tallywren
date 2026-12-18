(function () {
  var $ = function (id) { return document.getElementById(id); };
  var num = function (id) { return parseFloat($(id).value.replace(/[^0-9.]/g, '')) || 0; };
  var usd = function (n) { return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
  var F = ['milesA', 'milesB', 'totalMiles', 'gas', 'insurance', 'repairs', 'tires', 'registration', 'lease', 'depreciation', 'other', 'interest', 'parking'];

  function render() {
    var input = {}; F.forEach(function (k) { input[k] = num(k); });
    var ready = input.milesA + input.milesB > 0;
    $('empty').hidden = ready; $('out').hidden = !ready;
    if (!ready) return;
    var r = TallyCarMethod.calc(input), hasCosts = r.costs > 0;
    $('noCosts').hidden = hasCosts;
    if (!hasCosts) {
      $('headK').textContent = 'Standard mileage deduction';
      $('big').textContent = usd(r.standard);
      $('why').textContent = 'Add your car costs to compare with the actual expense method.';
    } else {
      $('big').textContent = usd(Math.max(r.standard, r.actual));
      $('headK').textContent = r.diff < 0.005 ? 'Car deduction' : (r.best === 'actual' ? 'Actual expenses win' : 'Standard mileage wins');
      $('why').textContent = r.diff < 0.005 ? 'Both methods come out the same.'
        : 'That is ' + usd(r.diff) + ' more than the ' + (r.best === 'actual' ? 'standard mileage' : 'actual expense') + ' method.';
    }
    $('rPct').textContent = (r.pct * 100).toFixed(1) + '%';
    $('rMiles').textContent = usd(r.mileage);
    $('rInt').textContent = usd(r.interest);
    $('rPark').textContent = usd(r.parking);
    $('rStd').textContent = usd(r.standard);
    $('rShare').textContent = usd(r.actualShare);
    $('rAct').textContent = hasCosts ? usd(r.actual) : '—';
    $('rPer').textContent = hasCosts ? '$' + r.perMileActual.toFixed(3) : '—';
  }
  var q = new URLSearchParams(location.search);
  F.forEach(function (k) { if (q.get(k)) $(k).value = q.get(k); });
  $('form').addEventListener('input', render);
  $('form').addEventListener('change', render);
  $('form').addEventListener('submit', function (e) { e.preventDefault(); });
  render();
})();
