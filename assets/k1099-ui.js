(function () {
  var $ = function (id) { return document.getElementById(id); };
  var num = function (v) { return parseFloat(String(v).replace(/[^0-9.]/g, '')) || 0; };
  function render() {
    var vals = ['app', 'cnt', 'card', 'pers'].map(function (k) { return $(k).value.trim(); });
    var anyInput = vals.some(function (v) { return v !== ''; });
    $('empty').hidden = anyInput; $('out').hidden = !anyInput;
    if (!anyInput) return;
    var r = TallyK1099.check({ appGross: num(vals[0]), appCount: num(vals[1]), cardGross: num(vals[2]), personal: num(vals[3]) }, +$('year').value);
    $('big').textContent = r.any ? 'Yes, expect a 1099-K' : 'No federal 1099-K required';
    var ul = $('notes'); ul.innerHTML = '';
    r.notes.forEach(function (t) { var li = document.createElement('li'); li.textContent = t; ul.appendChild(li); });
    if (r.any) { var li = document.createElement('li'); li.textContent = 'It should reach you by ' + r.due + '. Check that box 1a matches your own records.'; ul.appendChild(li); }
  }
  $('form').addEventListener('input', render);
  $('form').addEventListener('change', render);
  render();
})();
