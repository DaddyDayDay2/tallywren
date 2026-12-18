(function () {
  var $ = function (id) { return document.getElementById(id); };
  var num = function (v) { return parseFloat(String(v).replace(/[^0-9.]/g, '')) || 0; };
  var money = function (n) { return (n < 0 ? '-$' : '$') + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
  var IDS = ['gross', 'wages', 'milesA', 'milesB', 'phone', 'phonePct', 'sqft', 'meals', 'health', 'retire'].concat(TallyDeduct.PLAIN);
  var NAMES = { mileage: 'Car (standard mileage)', parking: 'Parking and tolls', phone: 'Phone and internet (business share)',
    home: 'Home office (simplified)', supplies: 'Supplies and materials', software: 'Software, apps and subscriptions',
    fees: 'Platform, payment and app fees', ads: 'Advertising and marketing', equipment: 'Equipment and tools',
    meals: 'Business meals (50%)', travel: 'Business travel', insurance: 'Insurance, licenses and dues',
    education: 'Training and education', pros: 'Tax prep, legal and other pros', labor: 'Contractors you paid', other: 'Other business costs' };

  function row(label, val, note) {
    return '<tr><th>' + label + (note ? '<br><small>' + note + '</small>' : '') + '</th><td>' + val + '</td></tr>';
  }

  function calc() {
    var input = { status: $('status').value };
    IDS.forEach(function (id) { input[id] = num($(id).value); });
    var out = $('out'), empty = $('empty');
    if (!input.gross) { out.hidden = true; empty.hidden = false; return; }
    var r = TallyDeduct.calc(input);
    empty.hidden = true; out.hidden = false;
    $('big').textContent = money(r.saved) + ' less tax';
    $('when').textContent = money(r.business) + ' of business deductions' + (r.health + r.retire ? ' plus ' + money(r.health + r.retire) + ' of personal adjustments' : '') + ' on ' + money(r.gross) + ' of self-employment income (2026, federal only).';
    var h = '', count = 0;
    for (var k in NAMES) if (r.lines[k]) { count++; h += row(NAMES[k], money(r.lines[k]), k === 'home' && r.homeCapped ? 'Capped at your profit: the simplified method can\'t create a loss.' : ''); }
    if (!count) h += row('Business deductions', '$0.00', 'Add amounts in the checklist above.');
    h += row('<strong>Total business deductions</strong>', '<strong>' + money(r.business) + '</strong>');
    h += row('Profit (Schedule C)', money(r.profit), r.profit < 0 ? 'A loss: it reduces the income tax on your other income.' : '');
    if (r.health) h += row('Self-employed health insurance', money(r.health), r.healthCapped ? 'Limited to your profit minus half of SE tax and retirement contributions.' : 'Lowers income tax, not self-employment tax.');
    if (r.retire) h += row('SEP-IRA / solo 401(k)', money(r.retire), 'Lowers income tax, not self-employment tax. Check your limit with the retirement calculator below.');
    if (r.halfSE) h += row('Half of self-employment tax', money(r.halfSE), 'Automatic. You don\'t enter it anywhere.');
    if (r.qbi) h += row('QBI deduction', money(r.qbi), 'Automatic, worked out on your return.');
    h += row('Federal tax with no deductions', money(r.taxBefore));
    h += row('Federal tax with these deductions', money(r.taxAfter));
    h += row('<strong>Saved</strong>', '<strong>' + money(r.saved) + '</strong>', money(r.savedSE) + ' self-employment tax + ' + money(r.savedIncome) + ' income tax');
    $('res').innerHTML = h;
  }
  IDS.concat(['status']).forEach(function (id) { $(id).addEventListener('input', calc); $(id).addEventListener('change', calc); });
  $('form').addEventListener('submit', function (e) { e.preventDefault(); });
  calc();
})();
