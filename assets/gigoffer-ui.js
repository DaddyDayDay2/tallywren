(function () {
  var $ = function (id) { return document.getElementById(id); };
  var IDS = ['payout', 'tripMiles', 'deadMiles', 'minutes', 'mpg', 'gasPrice', 'maintPerMile', 'taxPct', 'targetHour'];
  var num = function (id) { return parseFloat($(id).value.replace(/[^0-9.\-]/g, '')) || 0; };
  var usd = function (n) { return (n < 0 ? '-$' : '$') + Math.abs(n).toFixed(2); };

  function render() {
    var v = {}; IDS.forEach(function (k) { v[k] = num(k); });
    if (!$('maintPerMile').value.trim()) v.maintPerMile = 0.10;
    var r = TallyGigOffer.check(v);
    var ready = v.payout > 0 && r.miles > 0;
    $('empty').hidden = ready; $('out').hidden = !ready;
    if (!ready) return;
    $('big').textContent = usd(r.perMile) + ' a mile';
    $('why').textContent = r.perHour === null
      ? 'Add the minutes the order will take to see your hourly pay.'
      : 'About ' + usd(r.perHour) + ' an hour for ' + r.miles.toFixed(1).replace(/\.0$/, '') + ' miles and ' + Math.round(v.minutes) + ' minutes.';
    $('rPayout').textContent = usd(v.payout);
    $('rGas').textContent = '-' + usd(r.gas);
    $('rGasNote').hidden = v.mpg > 0 && v.gasPrice > 0;
    $('rMaint').textContent = '-' + usd(r.maint);
    $('taxRow').hidden = !(v.taxPct > 0);
    $('rTax').textContent = '-' + usd(r.tax);
    $('rNet').textContent = usd(r.net);
    $('rGross').textContent = usd(r.grossPerMile);
    var vd = $('verdict');
    if (r.need === null) {
      vd.textContent = r.hours > 0
        ? 'Type the hourly pay you aim for to see the lowest offer worth taking.'
        : 'Add the minutes and your target hourly pay to see the lowest offer worth taking.';
    } else {
      var ok = v.payout >= r.need - 0.005;
      vd.innerHTML = '';
      var s = document.createElement('strong');
      s.textContent = (ok ? 'Meets your target. ' : 'Below your target. ');
      vd.appendChild(s);
      vd.appendChild(document.createTextNode('Accept if the payout is at least ' + usd(r.need) + ' for this many miles and minutes'
        + (ok ? '.' : ' (' + usd(r.need - v.payout) + ' more than offered).')));
    }
  }
  IDS.forEach(function (k) { $(k).addEventListener('input', render); });
  render();
})();
