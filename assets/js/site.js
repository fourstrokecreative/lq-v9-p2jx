/* LIQUIID site v9. Vanilla JS + GSAP 3 / ScrollTrigger / SplitText / Lenis, plus lazy Three.js hero. */
(function () {
  "use strict";
  var html = document.documentElement;
  var reduce = html.classList.contains("rm") || matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hasG = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";
  var motion = hasG && !reduce;
  var fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  if (!motion) html.classList.remove("is-arriving");

  /* ---------- Sydney clock ---------- */
  var fmt;
  try { fmt = new Intl.DateTimeFormat("en-AU", { timeZone: "Australia/Sydney", hour: "2-digit", minute: "2-digit", hour12: false }); } catch (e) { fmt = null; }
  function tick() { if (!fmt) return; var t = fmt.format(new Date()); $$("[data-time]").forEach(function (el) { el.textContent = t; }); }
  tick(); setInterval(tick, 20000);

  /* ---------- flip board ---------- */
  var CH = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-·";
  function flapTo(el, text, dur) {
    var cells = $$(".c", el);
    if (text != null) {
      text = String(text);
      cells.forEach(function (c, i) { if (text[i] != null) c.dataset.ch = text[i]; });
    }
    if (reduce) { cells.forEach(function (c) { if (c.dataset.ch) c.textContent = c.dataset.ch; }); return; }
    cells.forEach(function (c, i) {
      if (!c.dataset.ch) return;
      var n = 5 + i * 2 + Math.floor(Math.random() * 4), k = 0;
      clearInterval(c._t);
      c._t = setInterval(function () {
        k++;
        c.classList.remove("is-flip"); void c.offsetWidth; c.classList.add("is-flip");
        if (k >= n) { c.textContent = c.dataset.ch; clearInterval(c._t); }
        else c.textContent = CH[Math.floor(Math.random() * CH.length)];
      }, dur || 55);
    });
  }

  /* ---------- menu ---------- */
  var mb = $(".menu-btn"), nav = $("#site-nav"), hdr = $(".hdr");
  if (mb && nav) {
    mb.addEventListener("click", function () {
      var open = mb.getAttribute("aria-expanded") !== "true";
      mb.setAttribute("aria-expanded", String(open));
      nav.classList.toggle("is-open", open);
      document.body.style.overflow = open ? "hidden" : "";
      if (window.__lenis) open ? window.__lenis.stop() : window.__lenis.start();
    });
    nav.addEventListener("click", function (e) { if (e.target.closest("a") && mb.getAttribute("aria-expanded") === "true") mb.click(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && mb.getAttribute("aria-expanded") === "true") { mb.click(); mb.focus(); } });
  }

  /* ---------- header state ---------- */
  var lastY = 0;
  function onScrollHdr() {
    var y = window.scrollY;
    if (!hdr) return;
    hdr.classList.toggle("is-solid", y > 40);
    var menuOpen = mb && mb.getAttribute("aria-expanded") === "true";
    hdr.classList.toggle("is-hidden", !menuOpen && y > 500 && y > lastY + 2 && !hdr.contains(document.activeElement));
    if (y < lastY - 2) hdr.classList.remove("is-hidden");
    lastY = y;
  }
  window.addEventListener("scroll", onScrollHdr, { passive: true }); onScrollHdr();

  /* ---------- FAQ: one open at a time ---------- */
  $$(".faq details").forEach(function (d) {
    d.addEventListener("toggle", function () {
      if (!d.open) return;
      $$(".faq details").forEach(function (o) { if (o !== d) o.open = false; });
      if (hasG) ScrollTrigger.refresh();
    });
  });

  /* ---------- forms (front end only, not wired) ---------- */
  $$("[data-form]").forEach(function (wrap) {
    var form = $("form", wrap), top = $(".formerr", wrap), file = $('input[type="file"]', form), drop = $(".drop", form), fileOut = $(".drop__file", form);
    var board = $(".form__board .flap", wrap);
    var okTypes = /\.(pdf|doc|docx)$/i;
    function setErr(field, msg) {
      var f = field.closest(".field"); if (!f) return;
      var e = $(".err", f);
      if (msg) { f.classList.add("has-error"); f.classList.remove("is-ok"); field.setAttribute("aria-invalid", "true"); if (e) e.textContent = msg; }
      else { f.classList.remove("has-error"); field.removeAttribute("aria-invalid"); }
    }
    function check(field) {
      var v = (field.value || "").trim();
      if (field.type === "checkbox") { var m = field.required && !field.checked ? field.dataset.msg : ""; setErr(field, m); return !m; }
      if (field.type === "file") {
        var fl = field.files && field.files[0];
        if (!fl) { setErr(field, ""); return true; }
        if (!okTypes.test(fl.name)) { setErr(field, field.dataset.msgType); return false; }
        if (fl.size > 5 * 1024 * 1024) { setErr(field, field.dataset.msgSize); return false; }
        setErr(field, ""); return true;
      }
      if (field.required && !v) { setErr(field, field.dataset.msg || "This one's required."); return false; }
      if (v && field.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) { setErr(field, field.dataset.msgFormat); return false; }
      if (v && field.type === "tel" && v.replace(/[^\d]/g, "").length < 8) { setErr(field, field.dataset.msgFormat); return false; }
      setErr(field, ""); return true;
    }
    function quiet(field) {
      var v = (field.value || "").trim();
      if (field.type === "checkbox") return field.checked;
      if (field.type === "email") return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
      if (field.type === "tel") return v.replace(/[^\d]/g, "").length >= 8;
      return !!v;
    }
    var lastCount = -1;
    function count() {
      var n = 0;
      $$("[required]", form).forEach(function (el) { var ok = quiet(el); if (ok) n++; var f = el.closest(".field"); if (f) f.classList.toggle("is-ok", ok && !f.classList.contains("has-error")); });
      if (board && n !== lastCount) { lastCount = n; flapTo(board, (n < 10 ? "0" : "") + n, 40); }
    }
    $$("input,textarea", form).forEach(function (el) {
      if (el.classList.contains("hp-in")) return;
      el.addEventListener("blur", function () { if (el.value || el.closest(".has-error")) check(el); count(); });
      el.addEventListener("input", function () { if (el.closest(".has-error")) check(el); count(); });
      el.addEventListener("change", count);
    });
    if (file) {
      file.addEventListener("change", function () {
        var fl = file.files && file.files[0];
        fileOut.textContent = fl ? fl.name + " (" + Math.round(fl.size / 1024) + " KB)" : "";
        check(file);
      });
      ["dragenter", "dragover"].forEach(function (t) { drop.addEventListener(t, function () { drop.classList.add("is-over"); }); });
      ["dragleave", "drop"].forEach(function (t) { drop.addEventListener(t, function () { drop.classList.remove("is-over"); }); });
    }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var hp = $(".hp-in", form);
      if (hp && hp.value) return;
      var ok = true, first = null;
      $$("input,textarea", form).forEach(function (el) {
        if (el.classList.contains("hp-in")) return;
        if (!check(el)) { ok = false; if (!first) first = el; }
      });
      top.classList.toggle("show", !ok);
      if (!ok) { first.focus(); return; }
      var btn = $('button[type="submit"]', form);
      btn.textContent = "Sending...";
      btn.disabled = true;
      /* NOT WIRED: when the backend exists, POST here and only show success after a confirmed send. */
      setTimeout(function () {
        wrap.classList.add("is-done");
        var d = $(".done", wrap);
        d.setAttribute("tabindex", "-1"); d.focus({ preventScroll: true });
        flapTo($(".flap", d));
        window.scrollTo({ top: wrap.getBoundingClientRect().top + window.scrollY - 120 });
        if (hasG) ScrollTrigger.refresh();
      }, 700);
    });
  });

  /* ---------- hero video slot ---------- */
  var heroVideo = $(".hero__video");
  if (heroVideo && heroVideo.dataset.video === "on" && !reduce) {
    $$("source[data-src]", heroVideo).forEach(function (s) { s.src = s.dataset.src; });
    heroVideo.load();
    heroVideo.addEventListener("loadeddata", function () { heroVideo.classList.add("is-ready"); }, { once: true });
  }

  if (!motion) {
    $$("[data-flap]").forEach(function (f) { flapTo(f); });
    var pre0 = $(".pre"); if (pre0) pre0.classList.add("is-skip");
    return;
  }

  /* ================= MOTION ================= */
  gsap.registerPlugin(ScrollTrigger);
  if (window.SplitText) gsap.registerPlugin(SplitText);

  /* Lenis smooth scroll */
  var lenis = null;
  if (window.Lenis) {
    lenis = new Lenis({ lerp: 0.11, smoothWheel: true });
    window.__lenis = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    $$('a[href^="#"]').forEach(function (a) {
      a.addEventListener("click", function (e) {
        var id = a.getAttribute("href"); if (id.length < 2) return;
        var t = document.querySelector(id); if (!t) return;
        e.preventDefault(); lenis.scrollTo(t, { offset: -70 });
        if (id === "#main") t.focus && t.setAttribute("tabindex", "-1"), t.focus({ preventScroll: true });
      });
    });
  }

  /* ---------- page transitions (tape wipe) ---------- */
  var band = $(".wipe__band");
  if (html.classList.contains("is-arriving")) {
    try { sessionStorage.removeItem("lq-wipe"); } catch (e) {}
    gsap.fromTo(band, { xPercent: 0 }, { xPercent: 105, duration: 0.9, ease: "expo.inOut", delay: 0.05, onComplete: function () { html.classList.remove("is-arriving"); gsap.set(band, { clearProps: "all" }); } });
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest("a"); if (!a) return;
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0 || a.target === "_blank") return;
    var href = a.getAttribute("href") || "";
    if (/^(mailto:|tel:|#)/.test(href)) return;
    var url = new URL(a.href, location.href);
    if (url.origin !== location.origin) return;
    if (url.pathname === location.pathname && url.hash) return;
    e.preventDefault();
    try { sessionStorage.setItem("lq-wipe", "1"); } catch (err) {}
    gsap.fromTo(band, { xPercent: -105 }, { xPercent: 0, duration: 0.7, ease: "expo.inOut", onComplete: function () { location.href = url.href; } });
  });
  window.addEventListener("pageshow", function (e) { if (e.persisted) { gsap.set(band, { clearProps: "all" }); html.classList.remove("is-arriving"); } });

  /* ---------- cursor + magnetic ---------- */
  var cur = $(".cursor");
  if (fine && cur) {
    html.classList.add("has-cursor");
    var ring = $(".cursor__ring", cur), dot = $(".cursor__dot", cur), lblEl = $(".cursor__lbl", cur);
    var rx = gsap.quickTo(ring, "x", { duration: 0.45, ease: "power3" }), ry = gsap.quickTo(ring, "y", { duration: 0.45, ease: "power3" });
    var dx = gsap.quickTo(dot, "x", { duration: 0.08 }), dy = gsap.quickTo(dot, "y", { duration: 0.08 });
    window.addEventListener("mousemove", function (e) { rx(e.clientX); ry(e.clientY); dx(e.clientX); dy(e.clientY); }, { passive: true });
    document.addEventListener("mouseover", function (e) {
      var l = e.target.closest("[data-cursor]"), a = e.target.closest("a,button,summary,label,input,textarea");
      var text = l && l.dataset.cursor;
      cur.classList.toggle("is-label", !!text && !a);
      cur.classList.toggle("is-link", !!a);
      if (text) lblEl.textContent = text;
    });
    document.addEventListener("mouseleave", function () { gsap.to(cur, { opacity: 0, duration: 0.2 }); });
    document.addEventListener("mouseenter", function () { gsap.to(cur, { opacity: 1, duration: 0.2 }); });
    $$(".mag").forEach(function (m) {
      var mx = gsap.quickTo(m, "x", { duration: 0.6, ease: "elastic.out(1,.4)" }), my = gsap.quickTo(m, "y", { duration: 0.6, ease: "elastic.out(1,.4)" });
      m.addEventListener("mousemove", function (e) { var r = m.getBoundingClientRect(); mx((e.clientX - r.left - r.width / 2) * 0.3); my((e.clientY - r.top - r.height / 2) * 0.4); });
      m.addEventListener("mouseleave", function () { mx(0); my(0); });
    });
  }

  /* ---------- headline line reveals ---------- */
  function lines(el) {
    if (window.SplitText) {
      var s = SplitText.create(el, { type: "lines", mask: "lines", linesClass: "ln-i", aria: "none" });
      return s.lines;
    }
    return [el];
  }
  $$(".hl").forEach(function (h) {
    if (h.closest(".hero__knock")) return;
    var a = $(".hl__a", h), b = $(".hl__b", h);
    var tl = gsap.timeline({ scrollTrigger: { trigger: h, start: "top 88%", once: true } });
    if (a) tl.from(lines(a), { yPercent: 110, duration: 1.1, ease: "expo.out", stagger: 0.08 });
    if (b) tl.from(b, { opacity: 0, y: 18, duration: 0.8, ease: "power3.out" }, "-=0.75");
  });
  $$("[data-rise]").forEach(function (el) {
    gsap.from(el, { y: 46, opacity: 0, duration: 1.1, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 90%", once: true } });
  });
  $$(".lbl").forEach(function (el) {
    if (el.closest(".hero__type")) return;
    gsap.from(el, { opacity: 0, x: -20, duration: 0.8, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 92%", once: true } });
  });

  /* ---------- flip boards on view ---------- */
  $$("[data-flap]").forEach(function (f) {
    if (f.closest(".pre") || f.closest(".form__board") || f.closest(".done") || f.closest(".how__big")) return;
    ScrollTrigger.create({ trigger: f, start: "top 92%", once: true, onEnter: function () { flapTo(f); } });
  });

  /* ---------- reflective tape light sweeps ---------- */
  $$(".tape").forEach(function (t) {
    var fl = $(".tape__flash", t); if (!fl) return;
    gsap.fromTo(fl, { left: "-30%" }, { left: "130%", duration: 1.6, ease: "power2.inOut", repeat: -1, repeatDelay: 2.4, scrollTrigger: { trigger: t, start: "top bottom", toggleActions: "play pause resume pause" } });
    gsap.from(t, { scaleX: 0, transformOrigin: "left", duration: 1.2, ease: "expo.out", scrollTrigger: { trigger: t, start: "top 95%", once: true } });
  });

  /* ---------- word-by-word highlight scrub ---------- */
  $$("[data-words]").forEach(function (p) {
    gsap.to($$(".w", p), { opacity: 1, stagger: 0.1, ease: "none", scrollTrigger: { trigger: p, start: "top 80%", end: "bottom 45%", scrub: 0.6 } });
  });

  /* ---------- strip-masked image reveals ---------- */
  $$("[data-strips]").forEach(function (fig) {
    var img = $("img", fig); if (!img) return;
    var s = document.createElement("span"); s.className = "strips"; s.setAttribute("aria-hidden", "true");
    for (var i = 0; i < 5; i++) s.appendChild(document.createElement("i"));
    (img.parentElement.tagName === "PICTURE" ? img.parentElement : img).after(s);
    var bars = $$("i", s);
    gsap.set(bars, { scaleX: 0 });
    var tl = gsap.timeline({ scrollTrigger: { trigger: fig, start: "top 82%", once: true } });
    tl.to(bars, { scaleX: 1, duration: 0.5, ease: "expo.in", stagger: 0.07, transformOrigin: "left" })
      .set(img, { clipPath: "inset(0 0 0% 0)" })
      .fromTo(img, { scale: 1.25 }, { scale: 1, duration: 1.6, ease: "expo.out" })
      .to(bars, { scaleX: 0, duration: 0.6, ease: "expo.out", stagger: 0.07, transformOrigin: "right" }, "<");
  });

  /* ---------- parallax + zoom ---------- */
  $$("[data-parallax]").forEach(function (el) {
    var sp = parseFloat(el.dataset.speed);
    if (!isNaN(sp)) { gsap.fromTo(el, { yPercent: -sp * 60 }, { yPercent: sp * 60, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } }); return; }
    gsap.fromTo(el, { yPercent: -9 }, { yPercent: 9, ease: "none", scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true } });
  });
  $$("[data-zoom]").forEach(function (el) {
    gsap.fromTo($("img", el), { scale: 1.35 }, { scale: 1, ease: "none", scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom bottom", scrub: true } });
  });

  /* ---------- kinetic oversized type ---------- */
  $$(".ftr__big>span").forEach(function (l, i) {
    gsap.fromTo(l, { xPercent: i ? 12 : -12 }, { xPercent: 0, ease: "none", scrollTrigger: { trigger: l.parentElement, start: "top bottom", end: "bottom 70%", scrub: true } });
  });
  $$(".path__big").forEach(function (b) {
    gsap.fromTo(b, { yPercent: 0 }, { yPercent: -35, ease: "none", scrollTrigger: { trigger: b.parentElement, start: "top bottom", end: "bottom top", scrub: true } });
  });
  $$(".phone__tape").forEach(function (t) { gsap.from(t, { scaleX: 0, duration: 1.4, ease: "expo.out", scrollTrigger: { trigger: t, start: "top 90%", once: true } }); });
  $$(".who__sticker").forEach(function (s) { gsap.fromTo(s, { rotation: -10, x: 80 }, { rotation: -3, x: 0, ease: "none", scrollTrigger: { trigger: s.parentElement, start: "top bottom", end: "bottom top", scrub: true } }); });

  /* ---------- odometer ---------- */
  $$("[data-odo]").forEach(function (el) {
    var target = el.dataset.odo, cols = [];
    el.innerHTML = "";
    el.removeAttribute("aria-label");
    var sr = document.createElement("span"); sr.className = "sr"; sr.textContent = target; el.appendChild(sr);
    var wrap = document.createElement("span"); wrap.setAttribute("aria-hidden", "true"); wrap.style.display = "inline-flex";
    target.split("").forEach(function (d, i) {
      var col = document.createElement("span"); col.className = "d";
      var n = +d + 10 * (1 + (i % 2));
      for (var k = 0; k <= n; k++) { var s = document.createElement("span"); s.textContent = k % 10; col.appendChild(s); }
      wrap.appendChild(col); cols.push({ col: col, n: n });
    });
    el.appendChild(wrap);
    cols.forEach(function (c, i) {
      gsap.fromTo(c.col, { yPercent: 0 }, { yPercent: -(c.n / (c.n + 1)) * 100, duration: 2.2 + i * 0.25, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 85%", once: true } });
    });
  });

  /* ---------- film strip (Trade) ---------- */
  $$("[data-film]").forEach(function (f) {
    var tr = $(".film__track", f);
    var tw = gsap.to(tr, { xPercent: -50, duration: 50, ease: "none", repeat: -1 });
    ScrollTrigger.create({ trigger: f, start: "top bottom", end: "bottom top", onUpdate: function (s) { var v = Math.min(Math.abs(s.getVelocity()) / 300, 8); gsap.to(tw, { timeScale: 1 + v, duration: 0.2, overwrite: true, onComplete: function () { gsap.to(tw, { timeScale: 1, duration: 1 }); } }); } });
  });

  /* ---------- how it works (pinned chapter with flap counter) ---------- */
  $$("[data-how]").forEach(function (sec) {
    var steps = $$(".how__step", sec), big = $(".how__big .flap", sec), bar = $(".how__bar i", sec), cur = -1;
    function set(i) { if (i === cur) return; cur = i; steps.forEach(function (s, k) { s.classList.toggle("is-on", k === i); }); if (big) flapTo(big, "0" + (i + 1), 45); }
    set(0);
    ScrollTrigger.create({ trigger: sec, start: "top top", end: "bottom bottom", onUpdate: function (s) { set(Math.min(steps.length - 1, Math.floor(s.progress * steps.length))); if (bar) gsap.set(bar, { scaleX: s.progress }); } });
  });

  /* ---------- look rows floating image (About) ---------- */
  var fl = $(".look__float");
  if (fl && fine) {
    var fx = gsap.quickTo(fl, "x", { duration: 0.6, ease: "power3" }), fy = gsap.quickTo(fl, "y", { duration: 0.6, ease: "power3" });
    $$(".look__row").forEach(function (r) {
      r.addEventListener("mouseenter", function () { if (r.dataset.img) fl.src = r.dataset.img; gsap.to(fl, { opacity: 1, scale: 1, rotation: -3, duration: 0.5, ease: "expo.out" }); });
      r.addEventListener("mouseleave", function () { gsap.to(fl, { opacity: 0, scale: 0.8, rotation: 0, duration: 0.4 }); });
      r.addEventListener("mousemove", function (e) { fx(e.clientX + 30); fy(e.clientY - fl.offsetHeight / 2); });
    });
  }

  /* ---------- horizontal rail (Home) ---------- */
  $$("[data-rail]").forEach(function (sec) {
    var pin = $(".rail__pin", sec), tr = $(".rail__track", sec), giant = $(".rail__giant", sec), prog = $(".rail__progress i", sec);
    function dist() { return Math.max(0, tr.scrollWidth - window.innerWidth); }
    var tw = gsap.to(tr, { x: function () { return -dist(); }, ease: "none", scrollTrigger: { trigger: sec, pin: pin, start: "top top", end: function () { return "+=" + dist(); }, scrub: 0.8, invalidateOnRefresh: true, anticipatePin: 1, onUpdate: function (s) { if (prog) gsap.set(prog, { scaleX: s.progress }); } } });
    if (giant) gsap.to(giant, { xPercent: -30, ease: "none", scrollTrigger: { trigger: sec, start: "top top", end: function () { return "+=" + dist(); }, scrub: true } });
    $$(".rail__img img", sec).forEach(function (im) {
      gsap.fromTo(im, { scale: 1.25, xPercent: 6 }, { scale: 1, xPercent: -6, ease: "none", scrollTrigger: { trigger: im.closest(".rail__card"), containerAnimation: tw, start: "left right", end: "right left", scrub: true } });
    });
    $$(".rail__card [data-flap]", sec).forEach(function (f) { ScrollTrigger.create({ trigger: f.closest(".rail__card"), containerAnimation: tw, start: "left 75%", once: true, onEnter: function () { flapTo(f); } }); });
  });

  /* ---------- stacked cards (Home) ---------- */
  var cards = $$(".stack__cards .card");
  cards.forEach(function (c, i) {
    var next = cards[i + 1]; if (!next) return;
    gsap.fromTo(c, { "--dim": 0 }, { scale: 0.92, "--dim": 0.32, ease: "none", scrollTrigger: { trigger: next, start: "top 85%", end: "top 20%", scrub: true } });
  });

  /* ---------- Home hero: WebGL decline, CSS fallback ---------- */
  var hero = $("[data-hero]");
  var heroGL = null;
  function canWebGL() {
    if (reduce) return false;
    try { if (navigator.connection && (navigator.connection.saveData || /2g/.test(navigator.connection.effectiveType || ""))) return false; } catch (e) {}
    try {
      var c = document.createElement("canvas");
      var gl = c.getContext("webgl2") || c.getContext("webgl");
      if (!gl) return false;
      return true; /* run on software GL too; hero-gl caps pixel ratio */
    } catch (err) { return false; }
  }
  function heroIntro() {
    if (!hero) return;
    var bits = [$(".hero__lbl", hero), $(".hero__h1a", hero), $(".hero__h1b", hero), $(".hero__hud", hero)].filter(Boolean);
    gsap.from(bits, { y: 36, opacity: 0, duration: 0.7, ease: "expo.out", stagger: 0.08, delay: 0.05 });
  }
  function bootHeroGL() {
    var slot = $("[data-hero-gl]", hero);
    if (!slot) return;
    import("./hero-gl.js").then(function (mod) {
      heroGL = mod.mount(slot, {
        onReady: function (info) {
          hero.classList.add("is-gl");
          var note = $("[data-hero-note]", hero);
          if (note) note.textContent = "A live 3D heading. Move around, then scroll to knock-off.";
        }
      });
    }).catch(function () {
      hero.classList.add("is-fallback");
    });
  }
  if (hero) {
    var type = $(".hero__type", hero), night = $(".hero__night", hero), knock = $(".hero__knock", hero);
    var clock = $("[data-clock]", hero), shift = $("[data-shift]", hero);
    var htl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: hero, start: "top top", end: "bottom bottom", scrub: 0.55 } });
    htl.to(type, { yPercent: -12, opacity: 0, duration: 0.22 }, 0.08)
      .fromTo(knock, { opacity: 0, y: 70 }, { opacity: 1, y: 0, duration: 0.18 }, 0.72);
    if (night) htl.to(night, { opacity: 1, duration: 0.35 }, 0.4);
    var start = 5 * 60 + 42, end = 17 * 60 + 52;
    htl.eventCallback("onUpdate", function () {
      var p = htl.progress(), m = Math.round(start + (end - start) * p);
      if (clock) clock.textContent = String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
      var lbl = p < 0.28 ? "PRE-START" : p < 0.55 ? "DAY SHIFT" : p < 0.8 ? "DUSK" : "KNOCK-OFF";
      if (shift && shift.textContent !== lbl) shift.textContent = lbl;
      var cue = $("[data-cue]", hero);
      if (cue) cue.textContent = p < 0.8 ? "Scroll the decline" : "Knock-off";
      if (heroGL && heroGL.setProgress) heroGL.setProgress(p);
    });
    if (canWebGL()) {
      var kick = function () { bootHeroGL(); };
      if ("requestIdleCallback" in window) requestIdleCallback(kick, { timeout: 600 });
      else setTimeout(kick, 120);
    } else {
      hero.classList.add("is-fallback");
    }
  }

  /* Pointer tilt on photos (desktop) */
  if (fine && !reduce) {
    html.classList.add("has-tilt");
    $$(".who__img, .phero__img, .aside__img, .ind__a").forEach(function (el) {
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        el.style.setProperty("--ry", (px * 10).toFixed(2) + "deg");
        el.style.setProperty("--rx", (-py * 8).toFixed(2) + "deg");
      });
      el.addEventListener("pointerleave", function () {
        el.style.setProperty("--ry", "0deg");
        el.style.setProperty("--rx", "0deg");
      });
    });
  }


  /* Accent WebGL pit (home), mid/high only, boots when in view */
  var accentSlot = $("[data-gl-accent]");
  if (accentSlot && canWebGL() && !reduce) {
    var accentGL = null;
    var accentBooted = false;
    var accIo = new IntersectionObserver(function (ents) {
      if (!ents[0] || !ents[0].isIntersecting || accentBooted) return;
      accentBooted = true;
      accIo.disconnect();
      import("./hero-gl.js").then(function (mod) {
        if (!mod.mountAccent) return;
        accentGL = mod.mountAccent(accentSlot.querySelector(".glbeat__gl") || accentSlot, {
          onReady: function () { accentSlot.classList.add("is-gl"); }
        });
        if (!accentGL) return;
        gsap.to({}, { ease: "none", scrollTrigger: { trigger: accentSlot, start: "top bottom", end: "bottom top", scrub: 0.4, onUpdate: function (self) { if (accentGL && accentGL.setProgress) accentGL.setProgress(self.progress); } } });
      }).catch(function () {});
    }, { rootMargin: "200px 0px" });
    accIo.observe(accentSlot);
  }

  /* ---------- inner page heroes ---------- */
  var ph = $(".phero, .thero, .nf");
  if (ph) {
    var hh = $("h1", ph);
    if (hh) { var a = $(".hl__a", hh); if (a && window.SplitText) { gsap.killTweensOf(a); } }
    $$("[data-flap]", ph).forEach(function (f, i) { setTimeout(function () { flapTo(f); }, 300 + i * 250); });
    var ta = $(".phero__tapeart", ph);
    if (ta) { gsap.from($$(".tape", ta), { xPercent: 60, duration: 1.6, ease: "expo.out", stagger: 0.15 }); gsap.to(ta, { yPercent: 30, rotation: -14, ease: "none", scrollTrigger: { trigger: ph, start: "top top", end: "bottom top", scrub: true } }); }
    var pimg = $(".phero__img img", ph);
    if (pimg) gsap.to(pimg, { yPercent: 10, ease: "none", scrollTrigger: { trigger: ph, start: "top top", end: "bottom top", scrub: true } });
  }

  /* ---------- preloader (Home, once per session) ---------- */
  var pre = $(".pre");
  var seen = false; try { seen = !!sessionStorage.getItem("lq-pre"); } catch (e) {}
  if (pre && !seen && !html.classList.contains("is-arriving")) {
    try { sessionStorage.setItem("lq-pre", "1"); } catch (e) {}
    if (lenis) lenis.stop();
    var pc = $(".pre__clock", pre), o = { m: 330 };
    flapTo($(".flap", pre), null, 45);
    gsap.timeline({ onComplete: function () { pre.classList.add("is-skip"); if (lenis) lenis.start(); ScrollTrigger.refresh(); } })
      .to($(".pre__bar i", pre), { scaleX: 1, duration: 0.95, ease: "power2.inOut" }, 0)
      .to(o, { m: 360, duration: 0.95, ease: "power2.inOut", onUpdate: function () { var m = Math.round(o.m); pc.textContent = "0" + Math.floor(m / 60) + ":" + String(m % 60).padStart(2, "0"); } }, 0)
      .to($(".pre__logo", pre), { clipPath: "inset(0 0% 0 0)", duration: 0.7, ease: "expo.inOut" }, 0.35)
      .to(pre, { clipPath: "inset(0 0 100% 0)", duration: 0.7, ease: "expo.inOut" }, 1.1)
      .add(heroIntro, 1.2);
  } else {
    if (pre) pre.classList.add("is-skip");
    heroIntro();
  }

  window.addEventListener("load", function () { ScrollTrigger.refresh(); });
})();
