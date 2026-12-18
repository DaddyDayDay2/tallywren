(function () {
  var $ = function (id) { return document.getElementById(id); };
  var num = function (id) { return parseFloat($(id).value.replace(/[^0-9.\-]/g, '')) || 0; };
  var usd = function (n) { return '$' + Math.abs(Math.round(n)).toLocaleString('en-US'); };
  var pc = function (x) { return (Math.round(x * 1000) / 10).toFixed(1).replace(/\.0$/, '') + '%'; };
  function render() {
    var status = $('status').value;
    $('spouseRow').hidden = status !== 'mfj';
    var i = { year: +$('year').value, status: status, profit: num('profit'), wages: num('wages'),
      spouseWages: status === 'mfj' ? num('spouseWages') : 0, statePct: num('statePct') };
    var ready = i.profit > 0;
    $('empty').hidden = ready; $('out').hidden = !ready;
    if (!ready) return;
    var r = TallySetAside.setAside(i);
    var whole = Math.ceil(r.pct * 100);
    $('big').textContent = whole + '%';
    $('why').textContent = 'Put aside ' + usd(whole) + ' of every $100 you earn from the side gig. That is about ' +
      usd(r.total) + ' for ' + i.year + ', or ' + usd(r.perMonth) + ' a month.';
    $('rSe').textContent = usd(r.seTax); $('rIncome').textContent = usd(r.incomeTax);
    $('rowAddl').hidden = r.addlMedicare < 0.5; $('rAddl').textContent = usd(r.addlMedicare);
    $('rowState').hidden = r.state < 0.5; $('rState').textContent = usd(r.state);
    $('rTotal').textContent = usd(r.total); $('rQ').textContent = usd(r.perQuarter);
    $('next').textContent = 'Each extra $1,000 of profit adds about ' + usd(r.nextPct * 1000) + ' (' + pc(r.nextPct) + ').';
    document.querySelectorAll('.y').forEach(function (e) { e.textContent = i.year; });
  }
  $('form').addEventListener('input', render);
  $('form').addEventListener('submit', function (e) { e.preventDefault(); });
  render();
})();
