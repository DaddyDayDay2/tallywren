/* Tallywren gig offer checker: pure math, no DOM. */
(function (root) {
  function check(i) {
    var miles = Math.max(0, i.tripMiles) + Math.max(0, i.deadMiles);
    var hours = Math.max(0, i.minutes) / 60;
    var gas = i.mpg > 0 ? miles / i.mpg * Math.max(0, i.gasPrice) : 0;
    var maint = miles * Math.max(0, i.maintPerMile);
    var t = Math.min(Math.max(0, i.taxPct), 95) / 100;
    var tax = i.payout * t;
    var net = i.payout - gas - maint - tax;
    var need = null;
    if (i.targetHour > 0 && hours > 0) need = (i.targetHour * hours + gas + maint) / (1 - t);
    return {
      miles: miles, hours: hours, gas: gas, maint: maint, tax: tax, net: net,
      perMile: miles > 0 ? net / miles : null,
      perHour: hours > 0 ? net / hours : null,
      grossPerMile: miles > 0 ? i.payout / miles : null,
      need: need
    };
  }
  root.TallyGigOffer = { check: check };
  if (typeof module !== 'undefined') module.exports = root.TallyGigOffer;
})(typeof window !== 'undefined' ? window : globalThis);
