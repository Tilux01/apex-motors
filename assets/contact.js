
/* Apex Motors :: booking form */
(function () {
  "use strict";
  var cars = window.APEX_CARS || [];
  var form = document.getElementById("bookForm");
  if (!form) return;

  var fName = document.getElementById("fName");
  var fPhone = document.getElementById("fPhone");
  var fEmail = document.getElementById("fEmail");
  var fCar = document.getElementById("fCar");
  var fDate = document.getElementById("fDate");
  var fTime = document.getElementById("fTime");
  var fMsg = document.getElementById("fMsg");
  var ok = document.getElementById("formOk");
  var okText = document.getElementById("formOkText");

  /* ---------- car dropdown ---------- */
  fCar.innerHTML = '<option value="">Not sure yet &mdash; advise me</option>' +
    cars.map(function (c) {
      return '<option value="' + c.id + '">' + c.year + " " + c.name + " — " + window.APEX_FORMAT(c.price) + '</option>';
    }).join("");

  /* preselect from ?car= coming off a vehicle page */
  var wanted = new URLSearchParams(location.search).get("car");
  if (wanted) {
    for (var i = 0; i < fCar.options.length; i++) {
      if (fCar.options[i].value === wanted) {
        fCar.selectedIndex = i;
        var c = cars.filter(function (x) { return x.id === wanted; })[0];
        if (c && !fMsg.value) fMsg.value = "Interested in the " + c.year + " " + c.name + ".";
        break;
      }
    }
  }

  /* ---------- date floor: today, no past bookings ---------- */
  var t = new Date();
  var iso = t.getFullYear() + "-" + String(t.getMonth() + 1).padStart(2, "0") + "-" + String(t.getDate()).padStart(2, "0");
  fDate.min = iso;

  /* ---------- validation ---------- */
  function fail(el, msg) {
    el.setAttribute("aria-invalid", "true");
    el.style.borderColor = "#c2410c";
    el.style.borderColor = "#e0402a";
    el.setAttribute("data-err", msg);
    return false;
  }
  function clear(el) {
    el.removeAttribute("aria-invalid");
    el.style.borderColor = "";
    el.removeAttribute("data-err");
  }

  function check() {
    var good = true;
    [[fName, "Enter your full name"], [fPhone, "Enter a phone number"], [fEmail, "Enter your email"], [fDate, "Pick a date"]].forEach(function (pair) {
      var el = pair[0];
      if (!el.value.trim()) { fail(el, pair[1]); good = false; } else clear(el);
    });
    if (fEmail.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(fEmail.value.trim())) { fail(fEmail, "Check the email address"); good = false; }
    if (fPhone.value.trim() && fPhone.value.replace(/[^0-9]/g, "").length < 7) { fail(fPhone, "Check the phone number"); good = false; }
    if (fDate.value && fDate.value < iso) { fail(fDate, "Choose today or later"); good = false; }
    return good;
  }

  [fName, fPhone, fEmail, fDate].forEach(function (el) {
    el.addEventListener("input", function () { if (el.getAttribute("aria-invalid")) clear(el); });
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!check()) {
      var bad = form.querySelector('[aria-invalid="true"]');
      if (bad) bad.focus();
      return;
    }
    var who = fName.value.trim().split(" ")[0] || "there";
    var carName = fCar.value ? fCar.options[fCar.selectedIndex].text : "a car from the floor";
    var when = fDate.value ? new Date(fDate.value + "T" + fTime.value + ":00") : null;
    var nice = when ? when.toLocaleDateString("en-NG", { weekday: "long", day: "numeric", month: "long" }) + " at " + fTime.value : "your chosen slot";

    okText.textContent = "Thanks " + who + " — your slot for " + carName + " on " + nice + " is pencilled in. We will call " + fPhone.value.trim() + " within two business hours to confirm.";
    ok.classList.add("is-on");
    ok.scrollIntoView({ behavior: "smooth", block: "center" });
    form.querySelector('button[type="submit"]').textContent = "Slot Requested";
    form.querySelector('button[type="submit"]').disabled = true;
  });
})();
