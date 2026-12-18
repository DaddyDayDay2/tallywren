(function () {
  var $ = function (id) { return document.getElementById(id); };
  var num = function (id) { return parseFloat($(id).value.replace(/[^0-9.]/g, '')) || 0; };
  var usd = function (n) { return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };

  function render() {
    var input = { year: +$('year').value, status: $('status').value, profit: num('profit'), wages: num('wages') };
    var ready = input.profit > 0;
    $('empty').hidden = ready; $('out').hidden = !ready;
    if (!ready) return;
    var r = TallySE.calc(input);
    $('big').textContent = usd(r.total);
    $('headK').textContent = r.addl > 0 ? 'Self-employment tax + Additional Medicare, ' + input.year : 'Self-employment tax, ' + input.year;
    $('why').textContent = r.base === 0 ? 'Under $400 of net earnings, so no SE tax is due.'
      : (r.rate * 100).toFixed(1) + '% of your profit.';
    $('rBase').textContent = usd(r.base);
    $('capNote').textContent = r.capped ? ' (capped at the wage base)' : '';
    $('rSS').textContent = usd(r.ss); $('rMed').textContent = usd(r.medicare);
    $('rSE').textContent = usd(r.seTax);
    $('addlRow').hidden = r.addl <= 0; $('rAddl').textContent = usd(r.addl);
    $('rHalf').textContent = usd(r.half);
  }
  var q = new URLSearchParams(location.search);
  ['year', 'status', 'profit', 'wages'].forEach(function (k) { if (q.get(k)) $(k).value = q.get(k); });
  $('form').addEventListener('input', render);
  $('form').addEventListener('change', render);
  $('form').addEventListener('submit', function (e) { e.preventDefault(); });
  render();
})();
