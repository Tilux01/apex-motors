
/* Apex Motors :: site behaviour */
(function () {
  "use strict";

  /* guard: a page that includes app.js twice must not bind handlers twice */
  if (window.__APEX_APP_BOUND) return;
  window.__APEX_APP_BOUND = true;

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- sticky nav ---------- */
  var nav = $(".nav");
  function onScroll() {
    if (!nav) return;
    if (window.scrollY > 40) nav.classList.add("is-stuck");
    else nav.classList.remove("is-stuck");
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- mobile menu ---------- */
  var burger = $(".burger");
  var menu = $(".mobile-menu");
  if (burger && menu) {
    burger.addEventListener("click", function () {
      var open = menu.classList.toggle("is-open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
      document.body.style.overflow = open ? "hidden" : "";
    });
    $$("a", menu).forEach(function (a) {
      a.addEventListener("click", function () {
        menu.classList.remove("is-open");
        burger.setAttribute("aria-expanded", "false");
        document.body.style.overflow = "";
      });
    });
  }

  /* ---------- scroll reveal ---------- */
  var revealables = $$(".reveal");
  if ("IntersectionObserver" in window && revealables.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("is-in");
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    revealables.forEach(function (el, i) {
      el.style.transitionDelay = (Math.min(i, 5) * 60) + "ms";
      io.observe(el);
    });
  } else {
    revealables.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* ---------- faq ---------- */
  $$(".faq__item").forEach(function (item) {
    var btn = $(".faq__q", item);
    var panel = $(".faq__a", item);
    if (!btn || !panel) return;
    btn.addEventListener("click", function () {
      var isOpen = item.classList.contains("is-open");
      $$(".faq__item").forEach(function (other) {
        other.classList.remove("is-open");
        var p = $(".faq__a", other);
        var b = $(".faq__q", other);
        if (p) p.style.maxHeight = "0px";
        if (b) b.setAttribute("aria-expanded", "false");
      });
      if (!isOpen) {
        item.classList.add("is-open");
        panel.style.maxHeight = panel.scrollHeight + "px";
        btn.setAttribute("aria-expanded", "true");
      }
    });
  });

  /* ---------- saved cars ---------- */
  var STORE = "apex.saved.v1";
  function readSaved() {
    try { return JSON.parse(localStorage.getItem(STORE) || "[]"); } catch (e) { return []; }
  }
  function writeSaved(list) {
    try { localStorage.setItem(STORE, JSON.stringify(list)); } catch (e) {}
    if (window.APEX_syncSavedCount) window.APEX_syncSavedCount();
    document.dispatchEvent(new CustomEvent("apex:saved", { detail: list }));
  }
  window.APEX_isSaved = function (id) { return readSaved().indexOf(id) > -1; };
  window.APEX_toggleSaved = function (id) {
    var list = readSaved();
    var i = list.indexOf(id);
    if (i > -1) list.splice(i, 1); else list.push(id);
    writeSaved(list);
    return i === -1;
  };


  window.APEX_savedIds = readSaved;
  window.APEX_writeSaved = writeSaved;

  /* keep the nav pill + any counters in sync everywhere */
  function syncSavedCount() {
    var n = readSaved().length;
    $$("[data-saved-count]").forEach(function (el) { el.textContent = n; });
    $$(".nav__saved").forEach(function (el) {
      el.setAttribute("data-count", String(n));
      el.setAttribute("aria-label", n + (n === 1 ? " saved car" : " saved cars"));
    });
    return n;
  }
  window.APEX_syncSavedCount = syncSavedCount;
  window.APEX_onSavedChange = function (fn) {
    document.addEventListener("apex:saved", function (e) { fn(e.detail); });
  };
  syncSavedCount();

  document.addEventListener("click", function (e) {
    var btn = e.target.closest && e.target.closest("[data-save]");
    if (!btn) return;
    e.preventDefault();
    e.stopPropagation();
    var id = btn.getAttribute("data-save");
    var nowSaved = window.APEX_toggleSaved(id);
    btn.classList.toggle("is-saved", nowSaved);
    btn.setAttribute("aria-label", nowSaved ? "Remove from saved" : "Save this car");
    btn.setAttribute("aria-pressed", nowSaved ? "true" : "false");
    syncSavedCount();
    document.dispatchEvent(new CustomEvent("apex:saved", { detail: readSaved() }));
  });

  /* ---------- card renderer ---------- */
  var heart = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5S3.5 15 3.5 9.2A4.7 4.7 0 0 1 12 6.4a4.7 4.7 0 0 1 8.5 2.8C20.5 15 12 20.5 12 20.5Z"/></svg>';
  window.APEX_card = function (car) {
    var saved = window.APEX_isSaved(car.id);
    return '' +
      '<article class="card reveal">' +
        '<a class="card__media" href="vehicle.html?id=' + encodeURIComponent(car.id) + '" aria-label="View ' + car.name + '">' +
          '<img src="' + car.image + '" alt="' + car.name + '" loading="lazy">' +
          (car.badge ? '<span class="card__badge' + (car.badge === "Featured" ? " card__badge--accent" : "") + '">' + car.badge + '</span>' : '') +
        '</a>' +
        '<button class="save' + (saved ? " is-saved" : "") + '" data-save="' + car.id + '" aria-pressed="' + (saved ? "true" : "false") + '" aria-label="' + (saved ? "Remove from saved" : "Save this car") + '">' + heart + '</button>' +
        '<div class="card__body">' +
          '<div class="card__top">' +
            '<div>' +
              '<h3 class="card__name"><a href="vehicle.html?id=' + encodeURIComponent(car.id) + '">' + car.name + '</a></h3>' +
              '<div class="card__year">' + car.year + ' &middot; ' + car.category + '</div>' +
            '</div>' +
            '<div class="card__price">' + window.APEX_FORMAT(car.price) + '</div>' +
          '</div>' +
          '<dl class="card__specs">' +
            '<div><dt>Power</dt><dd>' + car.power + '</dd></div>' +
            '<div><dt>Mileage</dt><dd>' + car.mileage + '</dd></div>' +
            '<div><dt>Fuel</dt><dd>' + car.fuel + '</dd></div>' +
          '</dl>' +
          '<div class="card__foot">' +
            '<span class="muted" style="font-size:11.5px;letter-spacing:.04em">' + car.transmission + '</span>' +
            '<a class="link-arrow" href="vehicle.html?id=' + encodeURIComponent(car.id) + '">Details <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>' +
          '</div>' +
        '</div>' +
      '</article>';
  };

  /* stagger reveal for injected cards */
  window.APEX_stagger = function () {
    $$(".card.reveal").forEach(function (el, i) {
      el.style.transitionDelay = Math.min(i, 5) * 55 + "ms";
      el.classList.add("is-in");
    });
  };

  /* ---------- year ---------- */
  $$("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
