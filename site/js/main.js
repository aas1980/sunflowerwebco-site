/* Sunflower Web Co. - small, dependency-free enhancements.
   The page works without this file: the nav stays visible, nothing is
   hidden, the call bar shows, and the contact form posts natively. */
(function () {
  "use strict";

  var root = document.documentElement;
  root.classList.add("js");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------- Mobile menu (disclosure pattern) ---------- */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  function setMenu(open) {
    toggle.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("is-open", open);
  }
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      setMenu(toggle.getAttribute("aria-expanded") !== "true");
    });
    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) setMenu(false);
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        setMenu(false);
        toggle.focus();
      }
    });
  }

  /* ---------- Header shadow once the page scrolls ---------- */
  var header = document.querySelector(".site-header");
  if (header) {
    var onScroll = function () { header.classList.toggle("is-scrolled", window.scrollY > 8); };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---------- Sticky call bar: out of the way while the hero buttons show ----------
     Hidden means visibility: hidden too, so its links leave the Tab order.
     Without JavaScript (or IntersectionObserver) it simply stays visible. */
  var callBar = document.querySelector(".call-bar");
  var heroCtas = document.querySelector(".hero-ctas");
  if (callBar && heroCtas && "IntersectionObserver" in window) {
    var setBar = function (ctasOnScreen) { callBar.classList.toggle("is-hidden", ctasOnScreen); };
    var box = heroCtas.getBoundingClientRect();
    setBar(box.bottom > 0 && box.top < window.innerHeight);
    new IntersectionObserver(function (entries) {
      setBar(entries[entries.length - 1].isIntersecting);
    }).observe(heroCtas);
  }

  /* ---------- Reveal on scroll ---------- */
  var revealEls = document.querySelectorAll(".reveal");
  if (reduceMotion.matches || !("IntersectionObserver" in window)) {
    Array.prototype.forEach.call(revealEls, function (el) { el.classList.add("is-visible"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    Array.prototype.forEach.call(revealEls, function (el) { io.observe(el); });
  }
})();
