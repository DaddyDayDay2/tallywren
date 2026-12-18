/* Tallywren pool chemistry math: pure functions, no DOM. */
(function (root) {
  var L_PER_GAL = 3.78541, OZ_PER_L = 33.814;
  function gallons(shape, a, b, depth) {
    a = Math.max(0, a); b = Math.max(0, b); depth = Math.max(0, depth);
    if (shape === 'round') return a * a * depth * 5.9;       // diameter^2 x depth x 5.9
    if (shape === 'oval') return a * b * depth * 5.9;        // length x width x depth x 5.9
    return a * b * depth * 7.48;                             // rectangle: cubic feet x 7.48
  }
  // Pounds of salt: gallons x ppm rise x 8.34 lb per gallon of water / 1,000,000
  function salt(gal, current, target) {
    var rise = Math.max(0, target - current);
    var lbs = gal * rise * 8.34 / 1e6;
    return { rise: rise, lbs: lbs, bags40: lbs / 40, over: current > target };
  }
  // Liquid chlorine at a label (trade) strength of pct%: pct x 10 grams of chlorine per liter.
  function chlorine(gal, current, target, pct) {
    var rise = Math.max(0, target - current);
    var grams = gal * L_PER_GAL * rise / 1000;               // 1 ppm = 1 mg per liter
    var liters = pct > 0 ? grams / (pct * 10) : 0;
    var oz = liters * OZ_PER_L;
    return { rise: rise, floz: oz, gallons: oz / 128, over: current > target };
  }
  root.TallyPool = { gallons: gallons, salt: salt, chlorine: chlorine };
  if (typeof module !== 'undefined') module.exports = root.TallyPool;
})(typeof window !== 'undefined' ? window : globalThis);
