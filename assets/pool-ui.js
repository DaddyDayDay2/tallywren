(function () {
  var $ = function (id) { return document.getElementById(id); };
  var num = function (id) { var e = $(id); return e ? parseFloat(e.value.replace(/[^0-9.\-]/g, '')) || 0 : 0; };
  var fmt = function (n, d) { return n.toLocaleString('en-US', { maximumFractionDigits: d, minimumFractionDigits: 0 }); };
  var mode = $('lbs') ? 'salt' : 'chlorine';

  function helper() {
    var shape = $('shape').value;
    $('bRow').hidden = shape === 'round';
    $('aLabel').textContent = shape === 'round' ? 'Diameter (feet)' : 'Length (feet)';
    var g = TallyPool.gallons(shape, num('dimA'), num('dimB'), num('depth'));
    $('helperOut').textContent = g > 0 ? 'About ' + fmt(Math.round(g / 100) * 100, 0) + ' gallons.' : '';
    return g;
  }
  $('useHelper').addEventListener('click', function () {
    var g = helper(); if (g > 0) { $('gal').value = Math.round(g / 100) * 100; render(); }
  });
  ['shape', 'dimA', 'dimB', 'depth'].forEach(function (k) { $(k).addEventListener('input', helper); });

  function render() {
    var gal = num('gal'), cur = num('current'), tgt = num('target');
    var ready = gal > 0 && tgt > 0;
    $('empty').hidden = ready; $('out').hidden = !ready;
    if (!ready) return;
    var r;
    if (mode === 'salt') {
      r = TallyPool.salt(gal, cur, tgt);
      $('big').textContent = fmt(r.lbs, 0) + ' lb of salt';
      $('why').textContent = r.rise > 0
        ? 'About ' + fmt(Math.ceil(r.bags40 * 10) / 10, 1) + ' bags of 40 lb to go from ' + fmt(cur, 0) + ' to ' + fmt(tgt, 0) + ' ppm in ' + fmt(gal, 0) + ' gallons.'
        : 'Your salt is already at or above the target.';
      $('bags').textContent = Math.ceil(r.bags40) + (Math.ceil(r.bags40) === 1 ? ' bag' : ' bags');
      $('rRise').textContent = fmt(r.rise, 0) + ' ppm';
      $('lbs').textContent = fmt(r.lbs, 1) + ' lb';
    } else {
      var pct = parseFloat($('strength').value);
      r = TallyPool.chlorine(gal, cur, tgt, pct);
      var big = r.floz >= 128 ? fmt(r.gallons, 2) + ' gallons' : fmt(r.floz, 0) + ' fl oz';
      $('big').textContent = big + ' of ' + pct + '% chlorine';
      $('why').textContent = r.rise > 0
        ? 'To raise free chlorine from ' + fmt(cur, 1) + ' to ' + fmt(tgt, 1) + ' ppm in ' + fmt(gal, 0) + ' gallons.'
        : 'Your free chlorine is already at or above the target.';
      $('rRise').textContent = fmt(r.rise, 1) + ' ppm';
      $('floz').textContent = fmt(r.floz, 1) + ' fl oz';
      $('galOut').textContent = fmt(r.gallons, 2) + ' gallons';
    }
    $('over').hidden = !r.over;
  }
  ['gal', 'current', 'target', 'strength'].forEach(function (k) { if ($(k)) $(k).addEventListener('input', render); });
  helper(); render();
})();
