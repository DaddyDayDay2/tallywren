(function () {
  var $ = function (id) { return document.getElementById(id); };
  var num = function (v) { return parseFloat(String(v).replace(/[^0-9.]/g, '')) || 0; };
  var money = function (n) { return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
  var WHY = {
    spouse: 'Wages you pay your spouse are not subject to social security and Medicare tax.',
    child: 'Wages you pay your own child under 21 are not subject to social security and Medicare tax.',
    parent: 'Wages you pay your parent are usually exempt. They are taxable only if your child living with you is under 18 (or needs care for at least 4 straight weeks because of a condition) and you are widowed, divorced and not remarried, or married to someone who can\'t care for the child. If that is you, pick "Not related".',
    under18: 'Workers under 18 for whom household work isn\'t their main job (a student babysitter, say) are exempt from social security and Medicare tax, however much you pay them.',
    under: 'You paid this worker less than the threshold, so no social security or Medicare tax is due on these wages.'
  };

  function calc() {
    var wages = num($('wages').value) || num($('weekly').value) * num($('weeks').value);
    $('q1000l').textContent = 'Did you pay $1,000 or more in cash wages to all household workers combined in any single calendar quarter of ' + TallyNanny.YEARS[$('year').value].quarters + '?';
    $('wl').textContent = 'Cash wages you paid this worker in ' + $('year').value;
    var out = $('out'), empty = $('empty');
    if (!wages) { out.hidden = true; empty.hidden = false; return; }
    var r = TallyNanny.estimate({
      year: +$("year").value, wages: wages, relation: $('rel').value,
      under18: $('u18').checked, quarter1000: $('q1000').value === '1', payShare: $('pay').checked
    });
    out.hidden = false; empty.hidden = true;
    $('big').textContent = r.scheduleH ? 'You owe ' + money(r.taxToIrs) : 'No federal nanny tax is due';
    $('when').textContent = r.scheduleH
      ? 'Federal household employment tax, paid with your ' + r.year + ' Form 1040 on Schedule H, due ' + r.schedHDue + '. To avoid an underpayment penalty, raise your own withholding or estimated payments to cover it.'
      : 'Based on what you entered. Check your state\'s rules too.';
    var rows = [];
    rows.push(['Cash wages', money(r.wages)]);
    if (r.fica) {
      rows.push(['Your share of social security + Medicare (7.65%)', money(r.employerShare)]);
      rows.push([r.youPayForShare ? 'Employee\'s share, paid by you' : 'Employee\'s share, withheld from pay', money(r.employeeShare)]);
    } else {
      rows.push(['Social security + Medicare', '$0.00<br><small>' + WHY[r.ficaExemptWhy] + '</small>']);
    }
    rows.push(['Federal unemployment (FUTA)', r.futaApplies ? money(r.futa) + '<br><small>0.6% of the first $7,000, assuming you get the full credit for paying state unemployment tax on time.</small>' : '$0.00<br><small>' + ($('rel').value !== 'none' ? 'Wages paid to your spouse, child under 21 or parent are exempt from FUTA.' : 'You did not pay $1,000 or more in cash wages in any calendar quarter of ' + r.quarters + '.') + '</small>']);
    rows.push(['Net pay to the worker', money(r.netPay)]);
    rows.push(['Your total cost for the year', '<strong>' + money(r.totalCost) + '</strong>']);
    rows.push(['Forms', r.w2 ? 'Give the worker a <strong>Form W-2</strong> and file it with the SSA by <strong>' + r.w2Due + '</strong>. File <strong>Schedule H</strong> with your 1040.' : (r.scheduleH ? 'File <strong>Schedule H</strong> with your 1040 (FUTA only). No W-2 needed for social security and Medicare.' : 'None for federal household employment tax.')]);
    $('res').innerHTML = rows.map(function (x) { return '<tr><th scope="row">' + x[0] + '</th><td>' + x[1] + '</td></tr>'; }).join('');
    $('ein').hidden = !r.scheduleH;
  }

  ['year', 'wages', 'weekly', 'weeks', 'rel', 'u18', 'q1000', 'pay'].forEach(function (id) {
    $(id).addEventListener('input', calc); $(id).addEventListener('change', calc);
  });
  $('form').addEventListener('submit', function (e) { e.preventDefault(); calc(); });
  calc();
})();
