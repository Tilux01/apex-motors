/* Apex Motors :: saved shortlist page */
(function () {
  "use strict";
  var cars = window.APEX_CARS || [];
  var grid = document.getElementById("garageGrid");
  var empty = document.getElementById("garageEmpty");
  var bar = document.getElementById("shortlistBar");
  if (!grid) return;

  function ids() { return (window.APEX_savedIds && window.APEX_savedIds()) || []; }

  function num(n) { return n.toLocaleString("en-NG"); }

  function render() {
    var list = ids().map(function (id) {
      return cars.filter(function (c) { return c.id === id; })[0];
    }).filter(Boolean);

    var total = list.reduce(function (a, c) { return a + (Number(c.price) || 0); }, 0);
    var monthly = list.length ? Math.round(total / list.length / 48) : 0;

    document.getElementById("stCount").textContent = list.length;
    document.getElementById("stTotal").textContent = list.length ? "\u20a6" + num(total) : "\u2014";
    document.getElementById("stMonthly").textContent = list.length ? "\u20a6" + num(monthly) + "/mo" : "\u2014";

    grid.innerHTML = list.map(window.APEX_card).join("");
    if (window.APEX_stagger) window.APEX_stagger(grid);

    var has = list.length > 0;
    grid.hidden = !has;
    empty.hidden = has;
    bar.hidden = !has;

    var mail = document.getElementById("shortlistMail");
    if (mail) {
      var body = list.map(function (c) { return "\u2022 " + c.name + " \u2014 \u20a6" + num(Number(c.price) || 0); }).join("\n");
      mail.href = "mailto:hello@apexmotors.ng?subject=" + encodeURIComponent("My Apex shortlist (" + list.length + " cars)") +
        "&body=" + encodeURIComponent("Hello Apex Motors,\n\nI would like to arrange viewings for:\n\n" + body + "\n\nThanks,");
      mail.hidden = !has;
    }
    if (window.APEX_syncSavedCount) window.APEX_syncSavedCount();
  }

  document.addEventListener("apex:saved", render);

  var clear = document.getElementById("clearSaved");
  if (clear) clear.addEventListener("click", function () {
    if (!window.confirm("Remove all " + ids().length + " cars from your shortlist?")) return;
    if (window.APEX_writeSaved) window.APEX_writeSaved([]);
    render();
  });

  render();
})();
