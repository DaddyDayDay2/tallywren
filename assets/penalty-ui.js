(function () {
  var $ = function (id) { return document.getElementById(id); };
  var num = function (v) { return parseFloat(String(v).replace(/[^0-9.]/g, '')) || 0; };
  var money = function (n) { return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
  var LABEL = ['1st: Apr 15, 2026', '2nd: Jun 15, 2026', '3rd: Sep 15, 2026', '4th: Jan 15, 2027'];
  var SHORT = ['Apr 15', 'Jun 15', 'Sep 15', 'Jan 15'];
  var ids = ['tax', 'prior', 'wh', 'hi', 'part', 'end'];

  $('pays').innerHTML = TallyPenalty.DUE.map(function (d, i) {
    return '<div class="pay"><div class="q">' + LABEL[i] + '</div>' +
      '<div><label for="a' + i + '">Amount paid</label><input type="text" inputmode="decimal" id="a' + i + '" placeholder="$0"></div>' +
      '<div><label for="d' + i + '">Date paid</label><input type="date" id="d' + i + '" value="' + d + '" min="2026-01-01" max="2027-04-15"></div></div>';
  }).join('');
  for (var i = 0; i < 4; i++) ids.push('a' + i, 'd' + i);

  function calc() {
    var tax = num($('tax').value), prior = num($('prior').value);
    var out = $('out'), empty = $('empty');
    if (!tax) { out.hidden = true; empty.hidden = false; return; }
    var pays = [0, 1, 2, 3].map(function (i) { return { amount: num($('a' + i).value), date: $('d' + i).value }; });
    var r = TallyPenalty.estimate({
      tax: tax, priorTax: prior, priorFullYear: !$('part').checked, highAgi: $('hi').checked,
      withholding: num($('wh').value), payments: pays, payDate: $('end').value || TallyPenalty.END
    });
    out.hidden = false; empty.hidden = true;
    var tbody = $('rows'), tip = $('tip');
    if (r.exempt) {
      $('big').textContent = '$0.00';
      $('when').textContent = r.exempt === 'under1000'
        ? 'You owe less than $1,000 after withholding (' + money(Math.max(0, r.owedAfterWh)) + '), so no underpayment penalty applies.'
        : 'You entered $0 tax for 2025. If you were a US citizen or resident all of 2025 and it was a 12-month tax year, no penalty applies for 2026. If not, tick the box above.';
      tbody.innerHTML = ''; $('qt').hidden = true; tip.textContent = ''; return;
    }
    $('qt').hidden = false;
    $('big').textContent = money(r.penalty);
    $('when').textContent = 'Your required annual payment is ' + money(r.required) + ' (' + r.basis + '), so ' + money(r.required / 4) + ' per quarter. ' +
      (r.penalty ? 'Interest runs on each shortfall until it is paid, or ' + fmt(r.payDate) + '.' : 'Your payments meet it on time.');
    tbody.innerHTML = r.installments.map(function (q, i) {
      return '<tr><th scope="row">' + SHORT[i] + '</th><td>' + money(q.required) + '</td><td>' + money(q.paidOnTime) + '</td><td>' + money(q.penalty) + '</td></tr>';
    }).join('') + '<tr><th scope="row"><strong>Total</strong></th><td></td><td></td><td><strong>' + money(r.penalty) + '</strong></td></tr>';
    var need = r.required - r.withholding - r.estTotal;
    tip.innerHTML = r.balanceDue > 0
      ? 'Balance still due with your return: <strong>' + money(r.balanceDue) + '</strong>.' + (need > 0.5 && r.penalty ? ' Paying ' + money(need) + ' by January 15, 2027 stops the penalty on earlier quarters from growing and covers the 4th installment.' : '') + ' Pay at <a href="https://www.irs.gov/payments/direct-pay">IRS Direct Pay</a> (choose "Estimated tax", 1040-ES, 2026).'
      : 'Your payments cover your full 2026 tax.';
  }
  function fmt(s) { var p = s.split('-'); return ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][+p[1] - 1] + ' ' + (+p[2]) + ', ' + p[0]; }

  ids.forEach(function (id) { $(id).addEventListener('input', calc); $(id).addEventListener('change', calc); });
  $('form').addEventListener('submit', function (e) { e.preventDefault(); calc(); });
  calc();
})();
