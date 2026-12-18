(function () {
  var $ = function (id) { return document.getElementById(id); };
  var num = function (id) { var v = $(id).value.trim(), n = parseFloat(v.replace(/[^0-9.]/g, '')) || 0; return /^\s*(-|\()/.test(v) ? -n : n; };
  var usd = function (n) { return (n < 0 ? '−$' : '$') + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
  var usd0 = function (n) { return '$' + Math.round(n).toLocaleString('en-US'); };
  var N = ['profit', 'health', 'retirement', 'wages', 'spouseWages', 'otherIncome', 'otherAdjustments', 'itemized'];

  function render() {
    var input = { year: +$('year').value, status: $('status').value };
    N.forEach(function (k) { input[k] = num(k); });
    $('spouseBox').hidden = input.status !== 'mfj';
    var ready = input.profit !== 0;
    $('empty').hidden = ready; $('out').hidden = !ready;
    if (!ready) return;
    var r = TallyQBI.calc(input), y = r.year;
    $('big').textContent = usd(r.qbiDeduction);
    $('saved').textContent = r.qbiDeduction > 0 ? 'Cuts your ' + y + ' federal income tax by about ' + usd(r.taxSaved) + '.' : '';
    var why = {
      noQBI: 'Your business had no qualified income after the adjustments, so there is no QBI deduction this year.',
      noTaxable: 'Your taxable income is already zero before this deduction, so there is nothing for it to reduce.',
      full: 'You get the full 20% of your qualified business income.',
      taxableCap: 'Capped at 20% of your taxable income (' + usd(r.capTI) + '), which is less than 20% of your business income (' + usd(r.plain) + ').',
      minimum: 'The ' + usd0(r.minimum.deduction) + ' minimum applies: you have at least ' + usd0(r.minimum.income) + ' of business income and 20% of it is smaller than that.',
      phaseIn: 'Your taxable income is above ' + usd0(r.threshold) + ', so the deduction is being phased out. It shrinks to the minimum at ' + usd0(r.top) + ' for a one-person business with no employees.',
      aboveRange: 'Your taxable income is above ' + usd0(r.top) + '. With no employees or business property the 20% is fully phased out, leaving the ' + usd0(r.minimum.deduction) + ' minimum.'
    }[r.limit];
    if (r.limit === 'aboveRange' && r.qbiDeduction === 0) why = 'Your taxable income is above ' + usd0(r.top) + ', so with no employees or business property the deduction is fully phased out.';
    $('why').textContent = why;
    $('rSE').textContent = usd(r.halfSE);
    $('rQBI').textContent = usd(r.qbi);
    $('rDed').textContent = usd(r.deduction);
    $('rBefore').textContent = usd(r.before);
    $('rPlain').textContent = usd(r.plain);
    $('rCap').textContent = usd(r.capTI);
    $('rFinal').textContent = usd(r.qbiDeduction);
    $('rTaxable').textContent = usd(r.taxable);
  }
  var q = new URLSearchParams(location.search);
  ['year', 'status'].concat(N).forEach(function (k) { if (q.get(k)) $(k).value = q.get(k); });
  $('form').addEventListener('input', render);
  $('form').addEventListener('change', render);
  $('form').addEventListener('submit', function (e) { e.preventDefault(); });
  render();
})();
