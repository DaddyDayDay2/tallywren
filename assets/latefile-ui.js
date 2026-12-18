(function () {
  var $ = function (id) { return document.getElementById(id); };
  var money = function (n) { return '$' + n.toLocaleString('en-US', { maximumFractionDigits: 0 }); };
  var DATES = { t30: 'by March 3, 2027', aug1: 'by August 1, 2027', late: 'after August 1, 2027' };
  function side(p, who) {
    if (!p.perForm) return '$0<br><small>' + who + ' on time: no penalty.</small>';
    return money(p.amount) + '<br><small>' + p.label + ': ' + money(p.perForm) + ' per form' +
      (p.capped ? ', limited by the ' + money(p.cap) + ' yearly maximum' : '') + '.</small>';
  }
  function calc() {
    var n = parseInt(String($('count').value).replace(/[^0-9]/g, ''), 10) || 0;
    var out = $('out'), empty = $('empty');
    if (!n) { out.hidden = true; empty.hidden = false; return; }
    var r = TallyLate.estimate({ count: n, irs: $('irs').value, payee: $('payee').value, small: $('small').checked });
    out.hidden = false; empty.hidden = true;
    $('big').textContent = r.total ? money(r.total) : 'No late-filing penalty';
    $('when').textContent = r.total
      ? 'For ' + n + ' form' + (n > 1 ? 's' : '') + ' due February 1, 2027. The IRS sends a notice; it isn\'t added to your tax return.'
      : 'Both copies on time. Make sure names and taxpayer ID numbers are correct, since wrong information can be penalized too.';
    var rows = [
      ['IRS copy filed late', side(r.irs, 'IRS copy')],
      ['Worker\'s copy given late', side(r.payee, 'Worker\'s copy')]
    ];
    var cmp = ['t30', 'aug1', 'late'].map(function (k) { return 'Both copies ' + DATES[k] + ': ' + money(r.ifBoth[k]); }).join('<br>');
    rows.push(['If both copies are filed…', '<small>' + cmp + '</small>']);
    rows.push(['Intentional disregard', '<small>If the IRS finds you ignored the rules on purpose: at least ' + money(TallyLate.INTENTIONAL) + ' per form, no maximum.</small>']);
    $('res').innerHTML = rows.map(function (x) { return '<tr><th scope="row">' + x[0] + '</th><td>' + x[1] + '</td></tr>'; }).join('');
  }
  ['count', 'irs', 'payee', 'small'].forEach(function (id) {
    $(id).addEventListener('input', calc); $(id).addEventListener('change', calc);
  });
  $('form').addEventListener('submit', function (e) { e.preventDefault(); calc(); });
  calc();
})();
