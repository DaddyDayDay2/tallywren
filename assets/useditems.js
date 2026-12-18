/* Tallywren: "Do I owe tax on selling my used stuff?" Estimate only, not tax advice.
   Personal-use items: a gain is a capital gain (long-term if held more than 1 year); a loss is not deductible. */
(function (root) {
  // it: { paid, sold, fees, longHeld }
  function item(it) {
    var paid = Math.max(0, +it.paid || 0), sold = Math.max(0, +it.sold || 0), fees = Math.max(0, +it.fees || 0);
    var gain = sold - fees - paid;
    return { net: sold - fees, gain: gain, taxable: gain > 0 ? gain : 0, term: gain > 0 ? (it.longHeld ? 'long' : 'short') : null };
  }
  function total(items) {
    var r = { sold: 0, gains: 0, shortGain: 0, longGain: 0, losses: 0, lossItems: 0, gainItems: 0, rows: [] };
    items.forEach(function (it) {
      var x = item(it); r.rows.push(x); r.sold += Math.max(0, +it.sold || 0);
      if (x.gain > 0) { r.gains += x.gain; r.gainItems++; if (x.term === 'long') r.longGain += x.gain; else r.shortGain += x.gain; }
      else { r.losses += -x.gain; r.lossItems++; }
    });
    return r;
  }
  root.TallyUsed = { item: item, total: total };
})(typeof window !== 'undefined' ? window : module.exports);
