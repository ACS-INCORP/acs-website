/* Arizona Commercial Services — interactions */
(function () {
  "use strict";
  var doc = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia && window.matchMedia("(pointer: fine)").matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* year */
  var y = $("#year"); if (y) y.textContent = new Date().getFullYear();

  /* nav: scrolled state, burger, active link */
  var nav = $("#nav"), burger = $("#burger"), links = $("#navLinks");
  if (burger && links) {
    burger.addEventListener("click", function () {
      var open = links.classList.toggle("open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
    });
    $$("a", links).forEach(function (a) { a.addEventListener("click", function () { links.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }); });
  }

  /* scroll-linked: progress bar, nav, process rail, seal */
  var bar = $("#progressBar"), rail = $("#rail"), steps = $("#steps"), seal = $("#seal");
  var ticking = false;
  function onScroll() {
    var st = window.scrollY || doc.scrollTop, max = doc.scrollHeight - window.innerHeight;
    if (bar) bar.style.transform = "scaleX(" + (max > 0 ? Math.min(1, st / max) : 0) + ")";
    if (nav) nav.classList.toggle("scrolled", st > 40);
    if (rail && steps) {
      var r = steps.getBoundingClientRect(), vh = window.innerHeight;
      var p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.35)));
      rail.style.transform = "scaleX(" + p + ")";
    }
    ticking = false;
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  onScroll();

  /* active section in nav */
  if ("IntersectionObserver" in window && links) {
    var map = {};
    $$("a[href^='#']", links).forEach(function (a) { map[a.getAttribute("href").slice(1)] = a; });
    var secObs = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var a = map[e.target.id]; if (!a) return;
        if (e.isIntersecting) { $$("a", links).forEach(function (x) { x.classList.remove("active"); }); a.classList.add("active"); }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(map).forEach(function (id) { var el = document.getElementById(id); if (el) secObs.observe(el); });
  }

  /* reveal on scroll with stagger (content is visible without JS) */
  var reveals = $$(".reveal");
  if (!reduce && "IntersectionObserver" in window) {
    doc.classList.add("js");
    var obs = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var sib = $$(".reveal", e.target.parentElement), i = Math.max(0, sib.indexOf(e.target));
        e.target.style.transitionDelay = (i * 110) + "ms";
        e.target.classList.add("visible");
        var wd = e.target.classList.contains("word") ? e.target : e.target.querySelector(".word"); if (wd) setTimeout(function () { wd.classList.add("lit"); }, 350 + i * 220);
        obs.unobserve(e.target);
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });
    reveals.forEach(function (el) { obs.observe(el); });
  } else {
    $$(".word").forEach(function (w) { w.classList.add("lit"); });
  }

  /* typed headline */
  var typed = $("#typed");
  if (typed && !reduce) {
    var words = ["planned right.", "priced right.", "built right."], wi = 0, ci = typed.textContent.length, del = true;
    var tick = function () {
      var w = words[wi];
      if (del) {
        typed.textContent = w.slice(0, --ci);
        if (ci <= 0) { del = false; wi = (wi + 1) % words.length; }
        setTimeout(tick, 45);
      } else {
        w = words[wi];
        typed.textContent = w.slice(0, ++ci);
        if (ci >= w.length) { del = true; setTimeout(tick, 2200); return; }
        setTimeout(tick, 85);
      }
    };
    setTimeout(tick, 2400);
  }

  /* hero: live blueprint canvas with drafting lines + CAD crosshair */
  var hero = $("#hero"), cv = $("#bp"), readout = $("#readout");
  if (hero && cv && cv.getContext) {
    var ctx = cv.getContext("2d"), W = 0, H = 0, dpr = 1, G = 24;
    var mouse = { x: -1, y: -1, on: false }, marks = [], last = 0, running = true;
    var resize = function () {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = hero.clientWidth; H = hero.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (reduce) drawGrid();
    };
    var ft = function (px) { var t = Math.round(px / G * 2) / 2, f = Math.floor(t), i = Math.round((t - f) * 12); return f + "'-" + i + '"'; };
    function drawGrid() {
      ctx.clearRect(0, 0, W, H);
      for (var x = 0; x <= W; x += G) { ctx.strokeStyle = x % (G * 5) === 0 ? "rgba(30,102,255,.30)" : "rgba(255,255,255,.045)"; ctx.lineWidth = x % (G * 5) === 0 ? 1.5 : 1; ctx.beginPath(); ctx.moveTo(x + .5, 0); ctx.lineTo(x + .5, H); ctx.stroke(); }
      for (var y2 = 0; y2 <= H; y2 += G) { ctx.strokeStyle = y2 % (G * 5) === 0 ? "rgba(30,102,255,.30)" : "rgba(255,255,255,.045)"; ctx.lineWidth = y2 % (G * 5) === 0 ? 1.5 : 1; ctx.beginPath(); ctx.moveTo(0, y2 + .5); ctx.lineTo(W, y2 + .5); ctx.stroke(); }
    }
    function spawn() {
      var horiz = Math.random() < .55, len = G * (4 + Math.floor(Math.random() * 10));
      var x = G * Math.floor(Math.random() * (W / G)), y3 = G * Math.floor(Math.random() * (H / G));
      marks.push({ x: x, y: y3, len: len, h: horiz, t: 0, orange: Math.random() < .25 });
      if (marks.length > 14) marks.shift();
    }
    function frame(ts) {
      if (!running) return;
      drawGrid();
      if (ts - last > 900) { spawn(); last = ts; }
      marks.forEach(function (m) {
        m.t += 1 / 60;
        var grow = Math.min(1, m.t / .9), fade = m.t > 3.2 ? Math.max(0, 1 - (m.t - 3.2) / 1.2) : 1;
        if (fade <= 0) return;
        var c = m.orange ? "rgba(242,107,29," + (.85 * fade) + ")" : "rgba(255,255,255," + (.42 * fade) + ")";
        ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineWidth = 1.6;
        var L = m.len * grow, x2 = m.h ? m.x + L : m.x, y4 = m.h ? m.y : m.y + L;
        ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.lineTo(x2, y4); ctx.stroke();
        var tk = 7;
        ctx.beginPath();
        if (m.h) { ctx.moveTo(m.x, m.y - tk); ctx.lineTo(m.x, m.y + tk); if (grow === 1) { ctx.moveTo(x2, y4 - tk); ctx.lineTo(x2, y4 + tk); } }
        else { ctx.moveTo(m.x - tk, m.y); ctx.lineTo(m.x + tk, m.y); if (grow === 1) { ctx.moveTo(x2 - tk, y4); ctx.lineTo(x2 + tk, y4); } }
        ctx.stroke();
        if (grow === 1) {
          ctx.font = "700 13px 'Barlow Condensed', sans-serif"; ctx.textAlign = "center";
          if (m.h) ctx.fillText(ft(m.len), m.x + m.len / 2, m.y - 8);
          else { ctx.save(); ctx.translate(m.x - 8, m.y + m.len / 2); ctx.rotate(-Math.PI / 2); ctx.fillText(ft(m.len), 0, 0); ctx.restore(); }
        }
      });
      if (mouse.on) {
        var sx = Math.round(mouse.x / G) * G, sy = Math.round(mouse.y / G) * G;
        ctx.strokeStyle = "rgba(242,107,29,.85)"; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(0, sy + .5); ctx.lineTo(W, sy + .5); ctx.moveTo(sx + .5, 0); ctx.lineTo(sx + .5, H); ctx.stroke();
        ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.strokeRect(sx - 7, sy - 7, 14, 14);
        if (readout) { readout.style.transform = "translate(" + (sx + 14) + "px," + (sy + 12) + "px)"; readout.textContent = "X " + ft(sx) + "   Y " + ft(H - sy); }
      }
      requestAnimationFrame(frame);
    }
    resize();
    window.addEventListener("resize", resize, { passive: true });
    if (!reduce) {
      requestAnimationFrame(frame);
      if ("IntersectionObserver" in window) {
        new IntersectionObserver(function (es) {
          var vis = es[0].isIntersecting;
          if (vis && !running) { running = true; requestAnimationFrame(frame); } else if (!vis) running = false;
        }).observe(hero);
      }
      if (fine) {
        hero.addEventListener("mousemove", function (e) {
          var r = hero.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; mouse.on = true; hero.classList.add("cursor");
        });
        hero.addEventListener("mouseleave", function () { mouse.on = false; hero.classList.remove("cursor"); });
      }
    }
  }

  /* hero emblem stays still (no tilt or rotation) */

  /* card tilt */
  if (fine && !reduce) {
    $$(".tilt").forEach(function (c) {
      c.addEventListener("mousemove", function (e) {
        var r = c.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
        c.style.transform = "perspective(1000px) rotateY(" + (px * 4).toFixed(2) + "deg) rotateX(" + (-py * 3).toFixed(2) + "deg) translateY(-4px)";
      });
      c.addEventListener("mouseleave", function () { c.style.transform = ""; });
    });
    /* magnetic buttons */
    $$(".magnetic").forEach(function (b) {
      b.addEventListener("mousemove", function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * .25).toFixed(1) + "px," + ((e.clientY - r.top - r.height / 2) * .35).toFixed(1) + "px)";
      });
      b.addEventListener("mouseleave", function () { b.style.transform = ""; });
    });
  }

  /* copy email buttons */
  $$(".copy").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var el = document.getElementById(btn.getAttribute("data-copy")); if (!el) return;
      var text = el.textContent.trim();
      var done = function () { var o = btn.textContent; btn.textContent = "Copied"; setTimeout(function () { btn.textContent = o; }, 1600); };
      var select = function () { var r = document.createRange(); r.selectNodeContents(el); var s = window.getSelection(); s.removeAllRanges(); s.addRange(r); btn.textContent = "Selected"; setTimeout(function () { btn.textContent = "Copy"; }, 1600); };
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, select);
        else select();
      } catch (err) { select(); }
    });
  });
})();
