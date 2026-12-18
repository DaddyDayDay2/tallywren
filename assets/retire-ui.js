(function () {
  var $ = function (id) { return document.getElementById(id); };
  var num = function (id) { return parseFloat($(id).value.replace(/[^0-9.]/g, '')) || 0; };
  var usd = function (n) { return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
  var F = ['profit', 'age', 'wages', 'otherDeferrals'];

  function render() {
    var input = { year: +$('year').value }; F.forEach(function (k) { input[k] = num(k); });
    var ready = input.profit > 0;
    $('empty').hidden = ready; $('out').hidden = !ready;
    if (!ready) return;
    var r = TallyRetire.calc(input);
    $('bigSolo').textContent = usd(r.solo);
    $('bigSep').textContent = usd(r.sep);
    $('why').textContent = r.extra > 0.005
      ? 'A solo 401(k) lets you put away ' + usd(r.extra) + ' more, because you can add an employee deferral on top of the 20% that both plans allow.'
      : 'Both plans allow the same amount at this profit.';
    $('rSE').textContent = usd(r.halfSE);
    $('rComp').textContent = usd(r.comp);
    $('rSep').textContent = usd(r.sep);
    $('rDef').textContent = usd(r.deferral);
    $('rEmp').textContent = usd(r.employer401);
    $('rCatch').textContent = r.catchMax ? usd(r.catchUp) : 'Under 50';
    $('rSolo').textContent = usd(r.solo);
  }
  var q = new URLSearchParams(location.search);
  ['year'].concat(F).forEach(function (k) { if (q.get(k)) $(k).value = q.get(k); });
  $('form').addEventListener('input', render);
  $('form').addEventListener('change', render);
  $('form').addEventListener('submit', function (e) { e.preventDefault(); });
  render();
})();
