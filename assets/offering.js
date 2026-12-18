// Offering count sheet: all math in integer cents. Nothing leaves the browser.
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var DENOMS = [
    ["Bills", [["$100 bills", 10000], ["$50 bills", 5000], ["$20 bills", 2000], ["$10 bills", 1000], ["$5 bills", 500], ["$2 bills", 200], ["$1 bills", 100]]],
    ["Coins", [["$1 coins", 100], ["50¢ coins", 50], ["25¢ quarters", 25], ["10¢ dimes", 10], ["5¢ nickels", 5], ["1¢ pennies", 1]]],
    ["Coin rolls", [["Quarter rolls ($10)", 1000], ["Dime rolls ($5)", 500], ["Nickel rolls ($2)", 200], ["Penny rolls (50¢)", 50]]]
  ];
  var FUNDS = ["General", "Building", "Missions", "Other"];

  function fmt(c) {
    var neg = c < 0; c = Math.abs(c);
    var d = Math.floor(c / 100), r = c % 100;
    return (neg ? "−$" : "$") + d.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",") + "." + (r < 10 ? "0" : "") + r;
  }
  // Parse "1,234.5" -> 123450 cents without floating-point math.
  function cents(s) {
    s = String(s || "").replace(/[$,\s]/g, "");
    var m = /^(\d*)(?:\.(\d{0,2})\d*)?$/.exec(s);
    if (!m || (m[1] === "" && !m[2])) return 0;
    return (parseInt(m[1] || "0", 10) * 100) + parseInt(((m[2] || "") + "00").slice(0, 2), 10);
  }
  function count(s) {
    s = String(s || "").replace(/[,\s]/g, "");
    return /^\d+$/.test(s) ? parseInt(s, 10) : 0;
  }
  function el(tag, attrs, html) {
    var e = document.createElement(tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (html != null) e.innerHTML = html;
    return e;
  }

  var cashBody = $("cashBody"), n = 0;
  DENOMS.forEach(function (g) {
    var h = el("tr", { "class": "sec" }); h.appendChild(el("th", { colspan: "3", scope: "rowgroup" }, g[0])); cashBody.appendChild(h);
    g[1].forEach(function (d) {
      var id = "d" + (n++), tr = el("tr", { "data-v": d[1] });
      tr.appendChild(el("th", { scope: "row" }, '<label for="' + id + '">' + d[0] + "</label>"));
      var td = el("td"); td.appendChild(el("input", { type: "text", inputmode: "numeric", id: id, "class": "cnt num", placeholder: "0" })); tr.appendChild(td);
      tr.appendChild(el("td", { "class": "lt" }, "$0.00"));
      cashBody.appendChild(tr);
    });
  });

  var checkBody = $("checkBody"), cn = 0;
  function addCheck(focus) {
    var i = cn++, tr = el("tr", { "class": "chk" });
    var a = el("td"); a.appendChild(el("input", { type: "text", "aria-label": "Check number", "class": "cnt" })); tr.appendChild(a);
    var b = el("td"); b.appendChild(el("input", { type: "text", "aria-label": "Name (optional)" })); tr.appendChild(b);
    var c = el("td", { "class": "lt" }); c.appendChild(el("input", { type: "text", inputmode: "decimal", "aria-label": "Check amount", "class": "num amt", placeholder: "0.00", style: "width:92px" })); tr.appendChild(c);
    var d = el("td", { "class": "noprint" }); var x = el("button", { type: "button", "class": "del", "aria-label": "Remove this check" }, "×");
    x.addEventListener("click", function () { tr.remove(); if (!checkBody.children.length) addCheck(); calc(); });
    d.appendChild(x); tr.appendChild(d);
    checkBody.appendChild(tr);
    if (focus) a.firstChild.focus();
  }
  for (var i = 0; i < 3; i++) addCheck();
  $("addCheck").addEventListener("click", function () { addCheck(true); });

  var fundBody = $("fundBody");
  FUNDS.forEach(function (f, i) {
    var tr = el("tr");
    var a = el("td"); a.appendChild(el("input", { type: "text", value: f, "aria-label": "Fund " + (i + 1) + " name" })); tr.appendChild(a);
    var b = el("td", { "class": "lt" }); b.appendChild(el("input", { type: "text", inputmode: "decimal", "aria-label": f + " fund amount", "class": "num famt", placeholder: "0.00", style: "width:92px" })); tr.appendChild(b);
    fundBody.appendChild(tr);
  });

  function calc() {
    var cash = 0, checks = 0, nChecks = 0, funds = 0, anyFund = false;
    cashBody.querySelectorAll("tr[data-v]").forEach(function (tr) {
      var k = count(tr.querySelector("input").value), v = k * parseInt(tr.getAttribute("data-v"), 10);
      cash += v; tr.lastChild.textContent = fmt(v);
    });
    checkBody.querySelectorAll("tr").forEach(function (tr) {
      var ins = tr.querySelectorAll("input"), v = cents(ins[2].value);
      checks += v; if (v > 0) nChecks++;
      tr.classList.toggle("empty", v === 0 && !ins[0].value.trim() && !ins[1].value.trim());
    });
    fundBody.querySelectorAll(".famt").forEach(function (inp) {
      if (inp.value.trim()) anyFund = true;
      funds += cents(inp.value);
    });
    var grand = cash + checks;
    $("cashTot").textContent = $("sCash").textContent = fmt(cash);
    $("checkTot").textContent = $("sChecks").textContent = fmt(checks);
    $("checkN").textContent = nChecks;
    $("fundTot").textContent = fmt(funds);
    $("sGrand").textContent = fmt(grand);
    var w = $("fundWarn");
    if (anyFund && funds !== grand) {
      w.hidden = false;
      w.textContent = "Fund split (" + fmt(funds) + ") doesn't match the grand total (" + fmt(grand) + "). Difference: " + fmt(grand - funds) + ".";
    } else w.hidden = true;
  }

  $("oc").addEventListener("input", calc);
  // Show money amounts as 0.00 once the user leaves the box.
  $("oc").addEventListener("focusout", function (e) {
    var t = e.target;
    if (t.classList && (t.classList.contains("amt") || t.classList.contains("famt")) && t.value.trim()) t.value = fmt(cents(t.value)).replace("$", "");
  });
  $("print").addEventListener("click", function () { if (document.activeElement) document.activeElement.blur(); calc(); window.print(); });
  $("clear").addEventListener("click", function () {
    if (!confirm("Clear every number on this sheet?")) return;
    $("oc").querySelectorAll("input").forEach(function (inp) { if (!/name$/.test(inp.getAttribute("aria-label") || "")) inp.value = ""; });
    while (checkBody.firstChild) checkBody.firstChild.remove();
    for (var i = 0; i < 3; i++) addCheck();
    calc();
  });
  var dt = $("date");
  if (!dt.value) { var t = new Date(); dt.value = t.getFullYear() + "-" + ("0" + (t.getMonth() + 1)).slice(-2) + "-" + ("0" + t.getDate()).slice(-2); }
  window.tallyOffering = { cents: cents, fmt: fmt, calc: calc };
  calc();
})();
