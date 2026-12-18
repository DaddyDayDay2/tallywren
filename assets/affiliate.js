/* Renders an affiliate box into each <div data-affiliate="key"> whose config has a URL.
   Config lives in affiliate-config.js. Empty URL = nothing shown. */
(function () {
  var cfg = window.TALLYWREN_AFFILIATES || {};
  var slots = document.querySelectorAll('[data-affiliate]');
  for (var i = 0; i < slots.length; i++) {
    var slot = slots[i], a = cfg[slot.getAttribute('data-affiliate')];
    if (typeof a === 'string') a = { url: a };
    if (!a || !a.url || !/^https:\/\//.test(a.url)) { slot.hidden = true; continue; }
    slot.className = (slot.className + ' card aff').trim();
    var h = document.createElement('p'); h.className = 'aff-t'; h.textContent = a.title || 'A tool that can help';
    var p = document.createElement('p'); p.textContent = a.text || '';
    var link = document.createElement('a'); link.className = 'btn'; link.href = a.url;
    link.rel = 'sponsored noopener'; link.target = '_blank'; link.textContent = a.cta || 'Learn more';
    var d = document.createElement('p'); d.className = 'k';
    d.textContent = 'We may earn a commission if you sign up through this link.';
    slot.textContent = '';
    slot.appendChild(h); if (a.text) slot.appendChild(p); slot.appendChild(link); slot.appendChild(d);
    slot.hidden = false;
  }
})();
