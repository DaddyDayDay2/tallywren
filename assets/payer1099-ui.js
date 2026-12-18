(function () {
  var $ = function (id) { return document.getElementById(id); };
  var num = function (v) { return parseFloat(String(v).replace(/[^0-9.]/g, '')) || 0; };
  var list = $('payees'), n = 0;

  function addRow(name) {
    n++;
    var d = document.createElement('fieldset');
    d.className = 'card payee';
    d.innerHTML =
      '<legend class="grp">Payee ' + n + '</legend>' +
      '<div class="two">' +
      '<div class="f"><label for="nm' + n + '">Name</label><input type="text" id="nm' + n + '" data-k="name" placeholder="e.g. Pat Rivera, Lawn care"></div>' +
      '<div class="f"><label for="pe' + n + '">They are</label><select id="pe' + n + '" data-k="payee">' +
        '<option value="person">A person, sole proprietor, partnership or single-member LLC</option>' +
        '<option value="corp">A corporation, or an LLC taxed as one</option>' +
        '<option value="attorney">An attorney or law firm</option></select></div>' +
      '<div class="f"><label for="dr' + n + '">Paid by check, cash, bank transfer or Zelle</label><input type="text" inputmode="decimal" id="dr' + n + '" data-k="direct" placeholder="$0"></div>' +
      '<div class="f"><label for="cd' + n + '">Paid by credit/debit card or PayPal/Venmo business payment</label><input type="text" inputmode="decimal" id="cd' + n + '" data-k="card" placeholder="$0"></div>' +
      '<div class="f"><label for="wh' + n + '">Paid for</label><select id="wh' + n + '" data-k="what">' +
        '<option value="services">Work or services (labor, repairs, design, cleaning…)</option>' +
        '<option value="rent">Rent (office, equipment, land)</option>' +
        '<option value="goods">Goods or merchandise only</option></select></div>' +
      '<div class="f"><label for="bz' + n + '">Was it for your business or rental?</label><select id="bz' + n + '" data-k="business">' +
        '<option value="1">Yes, business or rental property</option><option value="0">No, personal (e.g. my own home)</option></select></div>' +
      '</div>' +
      (n > 1 ? '<p style="margin:6px 0 0"><button type="button" data-rm style="background:none;border:0;padding:0;color:var(--brand);text-decoration:underline;cursor:pointer;font:inherit">Remove this payee</button></p>' : '');
    list.appendChild(d);
    if (name) d.querySelector('[data-k=name]').value = name;
    return d;
  }

  function rows() {
    return Array.prototype.map.call(list.querySelectorAll('.payee'), function (f, i) {
      var g = function (k) { return f.querySelector('[data-k=' + k + ']').value; };
      return { name: g('name').trim() || 'Payee ' + (i + 1), payee: g('payee'), what: g('what'),
        business: g('business') === '1', direct: num(g('direct')), card: num(g('card')), any: g('direct') + g('card') !== '' };
    });
  }

  function render() {
    var year = +$('year').value, y = TallyPayer1099.YEARS[year];
    $('thr').textContent = '$' + y.threshold.toLocaleString('en-US');
    $('due').textContent = y.due;
    var rs = rows().filter(function (r) { return r.any; });
    $('empty').hidden = rs.length > 0; $('out').hidden = rs.length === 0;
    if (!rs.length) return;
    var body = $('res'), sends = 0, w9 = false;
    body.innerHTML = '';
    rs.forEach(function (p) {
      var r = TallyPayer1099.check(p, year), tr = document.createElement('tr');
      if (r.send) { sends++; w9 = true; }
      var th = document.createElement('th'); th.scope = 'row'; th.textContent = p.name;
      var td = document.createElement('td');
      var s = document.createElement('strong'); s.textContent = r.send ? 'Send a ' + r.form : 'Not required';
      s.className = r.send ? 'yes' : 'no';
      var sm = document.createElement('small'); sm.textContent = r.reason;
      td.appendChild(s); td.appendChild(document.createElement('br')); td.appendChild(sm);
      tr.appendChild(th); tr.appendChild(td); body.appendChild(tr);
    });
    $('big').textContent = sends === 0 ? 'No 1099s needed' : sends === 1 ? '1 form to send' : sends + ' forms to send';
    $('when').textContent = sends ? 'Due to each payee and the IRS by ' + y.due + '.' : 'Based on what you entered, none of these payees needs a form for ' + year + '.';
    $('w9').hidden = !w9;
  }

  $('add').addEventListener('click', function () { addRow().querySelector('input').focus(); render(); });
  list.addEventListener('click', function (e) { if (e.target.hasAttribute('data-rm')) { e.target.closest('.payee').remove(); render(); } });
  $('form').addEventListener('input', render);
  $('form').addEventListener('change', render);
  addRow();
  render();
})();
