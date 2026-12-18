(function () {
  var $ = function (id) { return document.getElementById(id); };
  var num = function (id) { return parseFloat($(id).value.replace(/[^0-9.]/g, '')) || 0; };
  var usd = function (n) { return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
  var F = ['office', 'home', 'profit', 'rent', 'interest', 'taxes', 'utilities', 'insurance', 'repairs', 'other', 'basis'];

  function render() {
    var input = {}; F.forEach(function (k) { input[k] = num(k); });
    var ready = input.office > 0 && input.home > 0 && input.profit > 0;
    $('empty').hidden = ready; $('out').hidden = !ready;
    if (!ready) return;
    var r = TallyHomeOffice.calc(input);
    var best = r.best === 'regular' ? r.regular : r.simple;
    $('big').textContent = usd(best);
    $('headK').textContent = r.diff < 0.005 ? 'Home office deduction' : (r.best === 'regular' ? 'Regular method wins' : 'Simplified method wins');
    $('why').textContent = r.diff < 0.005 ? 'Both methods come out the same.'
      : 'That is ' + usd(r.diff) + ' more than the ' + (r.best === 'regular' ? 'simplified' : 'regular') + ' method.';
    $('rPct').textContent = (r.pct * 100).toFixed(1) + '%';
    $('rSimple').textContent = usd(r.simple) + (r.simpleCapped ? ' (limited to profit)' : '');
    $('rT1').textContent = usd(r.tier1);
    $('rOp').textContent = usd(r.op);
    $('rDep').textContent = usd(r.dep);
    $('rReg').textContent = usd(r.regular);
    $('carryRow').hidden = r.carry < 0.005; $('rCarry').textContent = usd(r.carry);
    $('pctWarn').hidden = r.pct < 0.5;
  }
  var q = new URLSearchParams(location.search);
  F.forEach(function (k) { if (q.get(k)) $(k).value = q.get(k); });
  $('form').addEventListener('input', render);
  $('form').addEventListener('change', render);
  $('form').addEventListener('submit', function (e) { e.preventDefault(); });
  render();
})();
