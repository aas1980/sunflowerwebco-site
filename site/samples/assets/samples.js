/* Sunflower Web Co. trade samples - shared script (no dependencies).
   Every page still works without it: the nav shows, nothing is hidden, the
   call bar stays visible, and forms keep the browser's own validation.
   No form on a sample ever sends anything. */
(function () {
  "use strict";
  var root = document.documentElement;
  root.classList.add("js");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Mobile menu (disclosure) */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  function setMenu(open) { toggle.setAttribute("aria-expanded", String(open)); nav.classList.toggle("is-open", open); }
  if (toggle && nav) {
    toggle.addEventListener("click", function () { setMenu(toggle.getAttribute("aria-expanded") !== "true"); });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") { setMenu(false); toggle.focus(); }
    });
  }

  /* Call bar: out of the way while the hero's own buttons are on screen */
  var bar = document.querySelector(".call-bar");
  var ctas = document.querySelector(".hero-ctas");
  if (bar && ctas && "IntersectionObserver" in window) {
    var box = ctas.getBoundingClientRect();
    bar.classList.toggle("is-hidden", box.bottom > 0 && box.top < window.innerHeight);
    new IntersectionObserver(function (entries) {
      bar.classList.toggle("is-hidden", entries[entries.length - 1].isIntersecting);
    }).observe(ctas);
  }

  /* While someone types in a form field, the call bar steps aside so it never covers the field
     (the on-screen keyboard is up then anyway). */
  if (bar) {
    document.addEventListener("focusin", function (e) { bar.classList.toggle("is-typing", !!e.target.closest("input, select, textarea")); });
  }

  /* Reveal on scroll */
  var reveals = document.querySelectorAll(".reveal");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    reveals.forEach(function (el) { el.classList.add("is-visible"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("is-visible"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.06 });
    reveals.forEach(function (el) { io.observe(el); });
  }

  /* Demo forms: never sent. A friendly message replaces the submit. */
  document.querySelectorAll("form[data-demo]").forEach(function (form) {
    if (form.hasAttribute("data-steps")) return;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var status = document.getElementById(form.getAttribute("data-status"));
      if (!status) return;
      var name = form.querySelector("[autocomplete='name'], [name='name']");
      var first = name && name.value.trim().split(/\s+/)[0];
      var title = status.querySelector("h3");
      if (title) title.textContent = (first ? "Thanks, " + first + "! " : "Thanks! ") + "This is a demo form.";
      status.hidden = false;
      status.focus();
      form.reset();
    });
  });

  /* Step-by-step booking (Plus example). Without JS every step shows at once. */
  document.querySelectorAll("form[data-steps]").forEach(function (form) {
    var steps = Array.prototype.slice.call(form.querySelectorAll(".step"));
    var progress = form.querySelectorAll(".progress li");
    var current = 0;
    function show(i, moveFocus) {
      current = i;
      steps.forEach(function (s, n) { s.hidden = n !== i; });
      progress.forEach(function (p, n) {
        p.classList.toggle("is-done", n < i);
        if (n === i) p.setAttribute("aria-current", "step"); else p.removeAttribute("aria-current");
      });
      if (moveFocus) { var h = steps[i].querySelector("h2, legend"); if (h) { h.setAttribute("tabindex", "-1"); h.focus(); } }
    }
    function valid(step) {
      var fields = step.querySelectorAll("input, select, textarea");
      for (var k = 0; k < fields.length; k++) { if (!fields[k].checkValidity()) { fields[k].reportValidity(); return false; } }
      // a time is required, but the browser skips hidden/disabled radios, so check it here
      var times = step.querySelector("[data-slots]");
      if (times && !times.querySelector("input:checked:not(:disabled)")) {
        var hint = times.querySelector("[data-slot-hint]");
        if (hint) hint.textContent = "Please pick a time.";
        var first = times.querySelector("input:not(:disabled)"); if (first) first.focus();
        return false;
      }
      return true;
    }
    form.classList.add("is-stepped");
    form.addEventListener("click", function (e) {
      var next = e.target.closest("[data-next]"), back = e.target.closest("[data-back]");
      if (next) { e.preventDefault(); if (valid(steps[current])) { fillSummary(); show(current + 1, true); } }
      if (back) { e.preventDefault(); show(current - 1, true); }
    });
    function fillSummary() {
      var out = form.querySelector("[data-summary]");
      if (!out) return;
      var get = function (n) { var el = form.querySelector("[name='" + n + "']:checked") || form.querySelector("[name='" + n + "']"); return el ? (el.dataset.label || el.value) : ""; };
      out.querySelector("[data-s='service']").textContent = get("service") || "-";
      out.querySelector("[data-s='stylist']").textContent = get("stylist") || "First available";
      var d = form.querySelector("[name='date']").value;
      out.querySelector("[data-s='when']").textContent = (d ? new Date(d + "T12:00").toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" }) : "-") + (get("time") ? " at " + get("time") : "");
    }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!valid(steps[current])) return;
      fillSummary();
      var conf = form.querySelector(".step--done");
      var nameEl = form.querySelector("[name='name']");
      var first = nameEl && nameEl.value.trim().split(/\s+/)[0];
      var h = conf.querySelector("h2");
      if (h && first) h.textContent = "You're booked, " + first + "! (demo)";
      show(steps.indexOf(conf), true);
    });
    /* Time slots follow the salon's own hours (minutes after midnight): Tue-Thu 10-8, Fri 9-6, Sat 8-4.
       A slot shows only if it starts at or after opening and at least an hour before closing. */
    var HOURS = { 2: [600, 1200], 3: [600, 1200], 4: [600, 1200], 5: [540, 1080], 6: [480, 960] };
    var slotBox = form.querySelector("[data-slots]");
    var bookDate = form.querySelector("[name='date']");
    function updateSlots() {
      if (!slotBox || !bookDate) return;
      var v = bookDate.value, day = v ? new Date(v + "T12:00").getDay() : null, h = day === null ? null : HOURS[day];
      bookDate.setCustomValidity(v && !h ? "We're closed Sundays and Mondays. Please pick Tuesday to Saturday." : "");
      var shown = 0;
      slotBox.querySelectorAll("input[name='time']").forEach(function (r) {
        var m = Number(r.dataset.start), ok = !!h && m >= h[0] && m <= h[1] - 60;
        r.disabled = !ok; r.closest("label").hidden = !ok; if (!ok) r.checked = false; if (ok) shown++;
      });
      var hint = slotBox.querySelector("[data-slot-hint]");
      if (hint) hint.textContent = !v ? "Pick a date first to see open times." : !h ? "We're closed that day. Please pick Tuesday to Saturday." : shown + " open times on that day.";
    }
    if (bookDate) { bookDate.addEventListener("input", updateSlots); bookDate.addEventListener("change", updateSlots); updateSlots(); }
    show(0, false);
  });

  /* Date fields with a lead time: the earliest allowed day is today (in the visitor's own time zone) plus N days */
  document.querySelectorAll("input[type='date'][data-lead-days]").forEach(function (el) {
    var d = new Date(); d.setDate(d.getDate() + Number(el.getAttribute("data-lead-days")));
    var pad = function (n) { return String(n).padStart(2, "0"); };
    el.min = d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  });

  var y = document.getElementById("year");
  if (y) y.textContent = String(new Date().getFullYear());
})();
