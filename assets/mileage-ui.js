(function () {
  var $ = function (id) { return document.getElementById(id); };
  var num = function (id) { return parseFloat($(id).value.replace(/[^0-9.]/g, '')) || 0; };
  var usd = function (n) { return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
  var mi = function (n) { return n.toLocaleString('en-US', { maximumFractionDigits: 1 }); };

  function render() {
    var range = $('mode').value === 'range';
    $('halves').hidden = range; $('range').hidden = !range;
    var input = range ? TallyMiles.splitByDates(num('mt'), $('from').value || '2026-01-01', $('to').value || '2026-12-31')
      : { miles2026a: num('m1'), miles2026b: num('m2') };
    input.miles2027 = num('m3');
    var r = TallyMiles.estimate(input);
    var ready = r.miles2026 > 0 || r.miles2027 > 0;
    $('empty').hidden = ready; $('out').hidden = !ready;
    if (!ready) return;
    $('big').textContent = usd(r.total2026);
    $('why').textContent = mi(r.miles2026) + ' business miles at the IRS standard rate.';
    $('q1').textContent = mi(r.rows[0].miles); $('r1').textContent = usd(r.rows[0].amount);
    $('q2').textContent = mi(r.rows[1].miles); $('r2').textContent = usd(r.rows[1].amount);
    $('t26').textContent = usd(r.total2026);
    $('row27').hidden = !(r.rows[2].miles > 0); $('ph').hidden = !r.usesPlaceholder;
    $('q3').textContent = mi(r.rows[2].miles); $('r3').textContent = usd(r.rows[2].amount);
  }
  $('form').addEventListener('input', render);
  $('form').addEventListener('change', render);
  $('form').addEventListener('submit', function (e) { e.preventDefault(); });
  render();
})();
