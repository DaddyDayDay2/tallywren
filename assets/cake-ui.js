(function () {
  var $ = function (id) { return document.getElementById(id); };
  var num = function (id) { return parseFloat($(id).value.replace(/[^0-9.]/g, '')) || 0; };
  var usd = function (n) { return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
  var MODES = {
    cake: { count: 'Servings', unit: 'Per serving', big: 'Price for this cake' },
    cupcakes: { count: 'Cupcakes in the order', unit: 'Per cupcake', big: 'Price for this order' },
    cookies: { count: 'Cookies in the order', unit: 'Per cookie', big: 'Price for this order' }
  };
  var mode = 'cake';

  function setMode() {
    var h = (location.hash || '').replace('#', '');
    mode = MODES[h] ? h : 'cake';
    Object.keys(MODES).forEach(function (k) {
      var t = $('t-' + k);
      if (k === mode) t.setAttribute('aria-current', 'page'); else t.removeAttribute('aria-current');
    });
    $('countLabel').textContent = MODES[mode].count;
    $('unitLabel').textContent = MODES[mode].unit;
    $('bigLabel').textContent = MODES[mode].big;
    render();
  }

  function render() {
    var i = { ingredients: num('ingredients'), supplies: num('supplies'), hours: num('hours'), rate: num('rate'),
              overheadPct: num('overhead'), marginPct: num('margin'), count: num('count') };
    var r = TallyCake.price(i);
    var ready = r.cost > 0;
    $('empty').hidden = ready; $('out').hidden = !ready;
    if (!ready) return;
    $('big').textContent = usd(r.price);
    $('why').textContent = i.count ? usd(r.perUnit) + ' ' + MODES[mode].unit.toLowerCase() + ' · ' + usd(r.profit) + ' profit'
      : usd(r.profit) + ' profit. Add a count to see the price per piece.';
    $('r-mat').textContent = usd(i.ingredients + i.supplies);
    $('r-labor').textContent = usd(r.labor);
    $('r-over').textContent = usd(r.overhead);
    $('r-cost').textContent = usd(r.cost);
    $('r-profit').textContent = usd(r.profit);
    $('r-price').textContent = usd(r.price);
    $('row-unit').hidden = !i.count;
    $('r-unit').textContent = usd(r.perUnit);
    $('markup').textContent = 'A ' + Math.round(r.marginUsed * 100) + '% margin is a ' + r.markupPct.toFixed(1).replace(/\.0$/, '') +
      '% markup on your total cost.' + (num('margin') > 90 ? ' Margin is capped at 90%.' : '');
  }

  $('form').addEventListener('input', render);
  $('form').addEventListener('submit', function (e) { e.preventDefault(); });
  window.addEventListener('hashchange', setMode);
  setMode();
})();
