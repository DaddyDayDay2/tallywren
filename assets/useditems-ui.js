(function () {
  var $ = function (id) { return document.getElementById(id); };
  var num = function (v) { return parseFloat(String(v).replace(/[^0-9.]/g, '')) || 0; };
  var money = function (n) { return '$' + Math.round(n).toLocaleString('en-US'); };
  var list = $('items'), n = 0;
  function addRow() {
    n++;
    var d = document.createElement('fieldset'); d.className = 'card itm';
    d.innerHTML = '<legend class="grp">Item ' + n + '</legend><div class="two">' +
      '<div class="f"><label for="nm' + n + '">What was it?</label><input type="text" id="nm' + n + '" data-k="name" placeholder="e.g. Winter coat"></div>' +
      '<div class="f"><label for="pd' + n + '">What you paid</label><input type="text" inputmode="decimal" id="pd' + n + '" data-k="paid" placeholder="$0"></div>' +
      '<div class="f"><label for="sd' + n + '">What it sold for</label><input type="text" inputmode="decimal" id="sd' + n + '" data-k="sold" placeholder="$0"></div>' +
      '<div class="f"><label for="fe' + n + '">Fees + shipping you paid</label><input type="text" inputmode="decimal" id="fe' + n + '" data-k="fees" placeholder="$0"></div>' +
      '</div><label class="chk"><input type="checkbox" data-k="long"> I owned it more than a year</label>';
    list.appendChild(d); return d;
  }
  function render() {
    var rows = Array.prototype.map.call(list.querySelectorAll('.itm'), function (f, i) {
      var g = function (k) { return f.querySelector('[data-k=' + k + ']'); };
      return { name: g('name').value.trim() || 'Item ' + (i + 1), paid: num(g('paid').value), sold: num(g('sold').value), fees: num(g('fees').value), longHeld: g('long').checked, any: g('sold').value.trim() !== '' };
    }).filter(function (r) { return r.any; });
    $('empty').hidden = rows.length > 0; $('out').hidden = !rows.length; if (!rows.length) return;
    var t = TallyUsed.total(rows), body = $('res'); body.innerHTML = '';
    rows.forEach(function (r, i) {
      var x = t.rows[i], tr = document.createElement('tr'), th = document.createElement('th'), td = document.createElement('td');
      th.scope = 'row'; th.textContent = r.name;
      td.textContent = x.gain > 0 ? money(x.gain) + ' gain, taxable (' + (x.term === 'long' ? 'long-term' : 'short-term') + ')' : (x.gain === 0 ? 'Broke even, no tax' : money(-x.gain) + ' loss, not taxable (and not deductible)');
      tr.appendChild(th); tr.appendChild(td); body.appendChild(tr);
    });
    $('big').textContent = t.gains > 0 ? money(t.gains) + ' of taxable gain' : 'Nothing taxable';
    $('sub').textContent = t.gains > 0 ? 'Short-term ' + money(t.shortGain) + ', long-term ' + money(t.longGain) + '. Losses on other items don\'t reduce this.' : 'Selling your own things for less than you paid isn\'t income.';
  }
  $('add').addEventListener('click', function () { addRow().querySelector('input').focus(); render(); });
  $('form').addEventListener('input', render); $('form').addEventListener('change', render);
  addRow(); addRow(); render();
})();
