
/* Apex Motors :: vehicle detail */
(function () {
  "use strict";
  var cars = window.APEX_CARS || [];
  var params = new URLSearchParams(location.search);
  var id = params.get("id");
  var car = null;
  for (var i = 0; i < cars.length; i++) { if (cars[i].id === id) { car = cars[i]; break; } }

  var vd = document.getElementById("vd");
  var nf = document.getElementById("notFound");
  var crumbs = document.getElementById("crumbs");

  if (!car) {
    if (nf) nf.hidden = false;
    document.title = "Not on the floor — Apex Motors";
    if (crumbs) crumbs.innerHTML = '<a href="index.html">Home</a><span>/</span><a href="inventory.html">Inventory</a>';
    return;
  }

  /* ---------- head / meta ---------- */
  var price = window.APEX_FORMAT(car.price);
  document.title = car.year + " " + car.name + " — " + price + " | Apex Motors";
  var md = document.querySelector('meta[name="description"]');
  if (md) md.setAttribute("content", car.year + " " + car.name + " for sale at Apex Motors, Lekki, Lagos. " + car.engine + ", " + car.power + ", " + car.mileage + ". " + price + ". 212-point inspection and 12-month warranty included.");
  var cn = document.querySelector('link[rel="canonical"]');
  if (cn) cn.setAttribute("href", "https://apexmotors.ng/vehicle.html?id=" + encodeURIComponent(car.id));
  var ogt = document.querySelector('meta[property="og:title"]');
  if (ogt) ogt.setAttribute("content", document.title);

  if (crumbs) crumbs.innerHTML = '<a href="index.html">Home</a><span>/</span><a href="inventory.html">Inventory</a><span>/</span><span>' + car.name + '</span>';

  /* ---------- gallery ---------- */
  var main = document.getElementById("vdMain");
  var thumbs = document.getElementById("vdThumbs");
  var shots = (car.gallery && car.gallery.length) ? car.gallery : [car.image];
  main.src = shots[0];
  main.alt = car.year + " " + car.name + " — front three-quarter";
  thumbs.innerHTML = shots.map(function (src, n) {
    return '<button class="vd__thumb' + (n === 0 ? " is-active" : "") + '" type="button" data-src="' + src + '" aria-label="Photo ' + (n + 1) + '">' +
      '<img src="' + src + '" alt="" loading="lazy"></button>';
  }).join("");
  thumbs.addEventListener("click", function (e) {
    var b = e.target.closest(".vd__thumb");
    if (!b) return;
    Array.prototype.forEach.call(thumbs.querySelectorAll(".vd__thumb"), function (x) { x.classList.remove("is-active"); });
    b.classList.add("is-active");
    main.src = b.getAttribute("data-src");
  });

  /* ---------- panel ---------- */
  document.getElementById("vdEyebrow").textContent = car.year + "  ·  " + car.category + (car.badge ? "  ·  " + car.badge : "");
  document.getElementById("vdName").textContent = car.name;
  document.getElementById("vdPrice").textContent = price;
  document.getElementById("vdSub").textContent = car.engine + "  ·  " + car.power + "  ·  " + car.mileage;

  var rows = [
    ["Engine", car.engine], ["Power", car.power], ["Transmission", car.transmission],
    ["Drivetrain", car.drivetrain], ["Fuel", car.fuel], ["Mileage", car.mileage],
    ["Year", car.year], ["Seats", car.seats]
  ];
  document.getElementById("vdSpecs").innerHTML = rows.map(function (r) {
    return '<div><dt>' + r[0] + '</dt><dd>' + r[1] + '</dd></div>';
  }).join("");

  document.getElementById("vdCta").href = "contact.html?car=" + encodeURIComponent(car.id);

  var save = document.getElementById("vdSave");
  var saved = window.APEX_isSaved(car.id);
  save.setAttribute("data-save", car.id);
  save.setAttribute("aria-pressed", saved ? "true" : "false");
  save.classList.toggle("is-saved", saved);
  save.addEventListener("click", function () {
    var on = window.APEX_isSaved(car.id);
    save.textContent = on ? "Saved — remove from shortlist" : "Save this car";
  });

  /* ---------- body ---------- */
  document.getElementById("vdBlurb").textContent = car.blurb || "";
  document.getElementById("vdFeats").innerHTML = (car.features || []).map(function (f) {
    return '<li>' + f + '</li>';
  }).join("");

  /* ---------- reveal + show ---------- */
  vd.hidden = false;
  Array.prototype.forEach.call(vd.querySelectorAll(".reveal"), function (el) { el.classList.add("is-in"); });

  /* ---------- more from the floor ---------- */
  var others = cars.filter(function (c) { return c.id !== car.id; });
  others.sort(function (a, b) {
    var ac = a.category === car.category ? 0 : 1, bc = b.category === car.category ? 0 : 1;
    return ac - bc || Math.abs(a.price - car.price) - Math.abs(b.price - car.price);
  });
  var pick = others.slice(0, 3);
  var grid = document.getElementById("moreGrid");
  if (grid && pick.length) {
    grid.innerHTML = pick.map(window.APEX_card).join("");
    window.APEX_stagger();
    var ms = document.getElementById("moreSection");
    ms.hidden = false;
    Array.prototype.forEach.call(ms.querySelectorAll(".reveal"), function (el) { el.classList.add("is-in"); });
  }

  /* ---------- structured data ---------- */
  var ld = document.createElement("script");
  ld.type = "application/ld+json";
  ld.textContent = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Car",
    name: car.year + " " + car.name,
    vehicleModelDate: String(car.year),
    bodyType: car.category,
    fuelType: car.fuel,
    vehicleTransmission: car.transmission,
    driveWheelConfiguration: car.drivetrain,
    mileageFromOdometer: { "@type": "QuantitativeValue", value: car.mileage.replace(/[^0-9]/g, ""), unitCode: "KMT" },
    numberOfDoors: 4,
    seatingCapacity: car.seats,
    image: "https://apexmotors.ng/" + shots[0],
    description: car.blurb,
    offers: {
      "@type": "Offer",
      price: car.price,
      priceCurrency: "NGN",
      availability: "https://schema.org/InStock",
      seller: { "@type": "AutoDealer", name: "Apex Motors", address: { "@type": "PostalAddress", streetAddress: "14 Admiralty Way", addressLocality: "Lekki Phase 1, Lagos", addressCountry: "NG" } }
    }
  });
  document.head.appendChild(ld);
})();
