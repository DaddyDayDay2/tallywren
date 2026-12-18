(function () {
  var $ = function (id) { return document.getElementById(id); };
  var num = function (id) { return parseFloat($(id).value.replace(/[^0-9.]/g, '')) || 0; };
  var usd = function (n) { return (n < 0 ? '−$' : '$') + Math.abs(n).toLocaleString('en-US', { maximumFractionDigits: 0 }); };

  function render() {
    var input = { year: +$('year').value, status: $('status').value, salary: num('salary'),
      benefits: num('benefits'), pay: num('pay'), expenses: num('expenses') };
    var ready = input.salary > 0 && input.pay > 0;
    $('empty').hidden = ready; $('out').hidden = !ready;
    if (!ready) return;
    var r = TallyW2.compare(input), w = r.w2, c = r.c1099, d = r.difference;
    var even = Math.abs(d) < 1;
    $('headK').textContent = even ? 'Result' : (d > 0 ? 'The 1099 contract is better by' : 'The W-2 job is better by');
    $('big').textContent = even ? 'About even' : usd(Math.abs(d)) + ' a year';
    $('why').textContent = 'After federal tax' + (input.benefits ? ', counting benefits' : '') + (input.expenses ? ' and business expenses' : '') + '.';
    $('vW').textContent = usd(w.value); $('vC').textContent = usd(c.value);
    $('boxW').className = d < -0.5 ? 'win' : ''; $('boxC').className = d > 0.5 ? 'win' : '';
    $('gW').textContent = usd(w.gross); $('gC').textContent = usd(c.gross);
    $('eC').textContent = c.expenses ? '−' + usd(c.expenses) : '$0';
    $('iW').textContent = '−' + usd(w.incomeTax); $('iC').textContent = '−' + usd(c.incomeTax);
    $('fW').textContent = '−' + usd(w.fica); $('fC').textContent = '−' + usd(c.seTax);
    $('tW').textContent = usd(w.takeHome); $('tC').textContent = usd(c.takeHome);
    $('bW').textContent = '+' + usd(w.benefits);
    $('sW').textContent = usd(w.value); $('sC').textContent = usd(c.value);
    $('beNote').textContent = 'To match the W-2 job, the contract would need to pay about ' + usd(r.breakEven) +
      ' a year (' + usd(r.breakEvenHourly) + ' an hour over 2,080 hours)' +
      (r.ratio ? ', ' + r.ratio.toFixed(2) + '× the salary.' : '.');
  }
  var q = new URLSearchParams(location.search);
  ['year', 'status', 'salary', 'benefits', 'pay', 'expenses'].forEach(function (k) { if (q.get(k)) $(k).value = q.get(k); });
  $('form').addEventListener('input', render);
  $('form').addEventListener('change', render);
  $('form').addEventListener('submit', function (e) { e.preventDefault(); });
  render();
})();
