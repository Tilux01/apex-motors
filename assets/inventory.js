
/* Apex Motors :: inventory filtering */
(function () {
  "use strict";
  var cars = window.APEX_CARS || [];
  var grid = document.getElementById("grid");
  var empty = document.getElementById("empty");
  var count = document.getElementById("count");
  var q = document.getElementById("q");
  var sort = document.getElementById("sort");
  var chips = Array.prototype.slice.call(document.querySelectorAll(".chip"));
  var state = { cat: "All", term: "", sort: "featured" };

  var catCount = { All: cars.length };
  cars.forEach(function (c) { catCount[c.category] = (catCount[c.category] || 0) + 1; });
  chips.forEach(function (c) {
    var k = c.getAttribute("data-cat");
    var s = c.querySelector("small");
    if (s && catCount[k] != null) s.textContent = catCount[k];
  });

  function matches(car) {
    if (state.cat !== "All" && car.category !== state.cat) return false;
    if (!state.term) return true;
    var hay = [car.name, car.year, car.fuel, car.engine, car.transmission, car.category, car.drivetrain].join(" ").toLowerCase();
    return hay.indexOf(state.term) > -1;
  }

  function sortCars(list) {
    var l = list.slice();
    if (state.sort === "price-asc") l.sort(function (a, b) { return a.price - b.price; });
    else if (state.sort === "price-desc") l.sort(function (a, b) { return b.price - a.price; });
    else if (state.sort === "year-desc") l.sort(function (a, b) { return b.year - a.year; });
    else if (state.sort === "mileage-asc") {
      l.sort(function (a, b) { return parseInt(a.mileage.replace(/[^0-9]/g, ""), 10) - parseInt(b.mileage.replace(/[^0-9]/g, ""), 10); });
    }
    return l;
  }

  function render() {
    var list = sortCars(cars.filter(matches));
    grid.innerHTML = list.map(window.APEX_card).join("");
    window.APEX_stagger();
    empty.hidden = list.length > 0;
    grid.hidden = list.length === 0;
    count.textContent = "Showing " + list.length + " of " + cars.length + " cars";
  }

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      chips.forEach(function (c) { c.classList.remove("is-active"); });
      chip.classList.add("is-active");
      state.cat = chip.getAttribute("data-cat");
      render();
    });
  });

  var t;
  q.addEventListener("input", function () {
    clearTimeout(t);
    t = setTimeout(function () {
      state.term = q.value.trim().toLowerCase();
      render();
    }, 120);
  });

  sort.addEventListener("change", function () {
    state.sort = sort.value;
    render();
  });

  function reset() {
    state = { cat: "All", term: "", sort: "featured" };
    q.value = "";
    sort.value = "featured";
    chips.forEach(function (c) { c.classList.toggle("is-active", c.getAttribute("data-cat") === "All"); });
    render();
  }
  document.getElementById("reset").addEventListener("click", reset);
  document.getElementById("emptyReset").addEventListener("click", reset);

  render();
})();
