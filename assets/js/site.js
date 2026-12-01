/* LIQUIID site v10. Vanilla JS + GSAP 3 / ScrollTrigger / SplitText / Lenis, plus lazy Three.js hero. */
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
  var chrome = $(".chrome") || hdr;
  function menuIsOpen() { return mb && mb.getAttribute("aria-expanded") === "true"; }
  function setMenu(open) {
    if (!mb || !nav) return;
    mb.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("is-open", open);
    html.classList.toggle("is-menu", open);
    if (chrome) {
      chrome.classList.toggle("is-menu", open);
      if (open) chrome.classList.remove("is-hidden");
    }
    document.body.style.overflow = open ? "hidden" : "";
    if (window.__lenis) open ? window.__lenis.stop() : window.__lenis.start();
  }
  if (mb && nav) {
    mb.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      setMenu(!menuIsOpen());
    });
    nav.addEventListener("click", function (e) { if (e.target.closest("a") && menuIsOpen()) setMenu(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && menuIsOpen()) { setMenu(false); mb.focus(); } });
  }

  /* ---------- header state ---------- */
  var lastY = 0;
  function onScrollHdr() {
    var y = window.scrollY;
    if (!chrome) return;
    if (menuIsOpen()) {
      chrome.classList.remove("is-hidden");
      lastY = y;
      return;
    }
    chrome.classList.toggle("is-solid", y > 40);
    chrome.classList.toggle("is-hidden", y > 500 && y > lastY + 2 && !(chrome.contains && chrome.contains(document.activeElement)));
    if (y < lastY - 2) chrome.classList.remove("is-hidden");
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
    var okTypes = /\.(pdf|doc|docx)$/i;
    var steps = $$(".step", form);
    var isSteps = steps.length > 0;
    var cur = 1;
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
      if (field.required && !v) { setErr(field, field.dataset.msg || "This is required."); return false; }
      if (v && field.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) { setErr(field, field.dataset.msgFormat); return false; }
      if (v && field.type === "tel" && v.replace(/[^\d]/g, "").length < 8) { setErr(field, field.dataset.msgFormat); return false; }
      setErr(field, ""); return true;
    }
    function fieldsIn(stepEl) {
      return $$("input,textarea", stepEl).filter(function (el) { return !el.classList.contains("hp-in"); });
    }
    function hangTag(i, label) {
      var slot = $('.tagout__slot[data-slot="' + i + '"]', wrap);
      if (!slot) return;
      var tag = $(".tagout__tag", slot);
      if (tag) tag.textContent = label || ("STEP 0" + i);
      slot.classList.add("is-hung");
    }
    function tagLabel(i) {
      var step = steps[i - 1];
      if (!step) return "STEP 0" + i;
      var kind = wrap.getAttribute("data-form-kind") || "";
      function val(id) { var el = $("#" + id, form); return el && el.value ? el.value.trim() : ""; }
      if (kind === "need") {
        if (i === 1) return val("roles") || "THE WORK";
        if (i === 2) return val("timing") || "TIMING";
        if (i === 3) return val("name") || val("company") || "HIRE";
      } else {
        if (i === 1) return val("name") || "YOU";
        if (i === 2) return val("trade") || "TRADE";
        if (i === 3) return (file && file.files && file.files[0] ? "CV" : "READY");
      }
      return step.querySelector(".step__t") ? step.querySelector(".step__t").textContent : ("0" + i);
    }
    function show(i) {
      cur = i;
      steps.forEach(function (s, k) { s.classList.toggle("is-on", k === i - 1); });
      $$(".sp", wrap).forEach(function (b) {
        var n = +b.getAttribute("data-goto");
        b.classList.toggle("is-on", n === i);
        b.setAttribute("aria-current", n === i ? "true" : "false");
        b.classList.toggle("is-ticked", n < i);
      });
      var last = i === steps.length;
      var prev = $("[data-prev]", form), next = $("[data-next]", form), hang = $("[data-hang]", form);
      if (prev) prev.hidden = i === 1;
      if (next) next.hidden = last;
      if (hang) hang.hidden = !last;
    }
    function groupsOk(scope) {
      var ok = true, first = null;
      $$(".field--chips[data-req]", scope).forEach(function (g) {
        var any = $$("input", g).some(function (x) { return x.checked; });
        var e = $(".err", g);
        g.classList.toggle("has-error", !any);
        if (e) e.textContent = any ? "" : (g.getAttribute("data-msg") || "Pick one.");
        if (!any) { ok = false; if (!first) first = $("input", g); }
      });
      return { ok: ok, first: first };
    }
    $$(".field--chips input", form).forEach(function (x) {
      x.addEventListener("change", function () { var g = x.closest(".field--chips"); if (g && g.classList.contains("has-error")) groupsOk(g.parentNode); });
    });
    function validateStep(i) {
      var ok = true, first = null;
      fieldsIn(steps[i - 1]).forEach(function (el) {
        if (el.closest(".field--chips")) return;
        if (!check(el)) { ok = false; if (!first) first = el; }
      });
      var g = groupsOk(steps[i - 1]);
      if (!g.ok) { ok = false; if (!first) first = g.first; }
      if (!ok && first) first.focus();
      return ok;
    }
    if (isSteps) show(1);
    $$("input,textarea", form).forEach(function (el) {
      if (el.classList.contains("hp-in")) return;
      el.addEventListener("blur", function () { if (el.value || el.closest(".has-error")) check(el); });
      el.addEventListener("input", function () { if (el.closest(".has-error")) check(el); });
    });
    if (file) {
      file.addEventListener("change", function () {
        var fl = file.files && file.files[0];
        if (fileOut) fileOut.textContent = fl ? fl.name + " (" + Math.round(fl.size / 1024) + " KB)" : "";
        check(file);
      });
      if (drop) {
        ["dragenter", "dragover"].forEach(function (ev) { drop.addEventListener(ev, function () { drop.classList.add("is-over"); }); });
        ["dragleave", "drop"].forEach(function (ev) { drop.addEventListener(ev, function () { drop.classList.remove("is-over"); }); });
      }
    }
    var nextBtn = $("[data-next]", form), prevBtn = $("[data-prev]", form);
    if (nextBtn) nextBtn.addEventListener("click", function () {
      if (!validateStep(cur)) return;
      hangTag(cur, tagLabel(cur));
      show(cur + 1);
    });
    if (prevBtn) prevBtn.addEventListener("click", function () { if (cur > 1) show(cur - 1); });
    $$(".sp[data-goto]", wrap).forEach(function (b) {
      b.addEventListener("click", function () {
        var n = +b.getAttribute("data-goto");
        if (n < cur) show(n);
        else if (n === cur + 1) nextBtn && nextBtn.click();
      });
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var hp = $(".hp-in", form);
      if (hp && hp.value) return;
      if (isSteps && !validateStep(cur)) { if (top) top.classList.add("show"); return; }
      var ok = true, first = null;
      $$("input,textarea", form).forEach(function (el) {
        if (el.classList.contains("hp-in") || el.closest(".field--chips")) return;
        if (!check(el)) { ok = false; if (!first) first = el; }
      });
      var gg = groupsOk(form);
      if (!gg.ok) { ok = false; if (!first) first = gg.first; }
      if (top) top.classList.toggle("show", !ok);
      if (!ok) { if (first) first.focus(); return; }
      hangTag(cur, tagLabel(cur));
      var btn = $('button[type="submit"]', form);
      if (btn) { btn.textContent = "Signing off..."; btn.disabled = true; }
      /* NOT WIRED: when the backend exists, POST here and only show success after a confirmed send. */
      setTimeout(function () {
        wrap.classList.add("is-done");
        $$(".sp", wrap).forEach(function (b) { b.classList.add("is-ticked"); });
        var d = $(".done", wrap);
        d.setAttribute("tabindex", "-1"); d.focus({ preventScroll: true });
        var fl = $(".flap", d); if (fl) flapTo(fl);
        window.scrollTo({ top: wrap.getBoundingClientRect().top + window.scrollY - 120 });
        if (hasG) ScrollTrigger.refresh();
      }, 700);
    });
  });

  /* ===== v10 static features (run with or without motion) ===== */
  /* today's date on the clipboard sheets, Sydney time */
  try {
    var dfmt = new Intl.DateTimeFormat("en-AU", { timeZone: "Australia/Sydney", day: "2-digit", month: "short", year: "numeric" });
    $$("[data-today]").forEach(function (el) { el.textContent = dfmt.format(new Date()).toUpperCase(); });
  } catch (e) {}

  /* texture dust layers get one moving child each */
  $$(".tex__dust").forEach(function (d) { if (!d.firstChild) d.appendChild(document.createElement("i")); });

  /* shift board: Seb's best call windows, Mudgee time (placeholder windows, need Seb's OK) */
  (function () {
    var boards = $$("[data-shift-board]");
    if (!boards.length) return;
    var f;
    try { f = new Intl.DateTimeFormat("en-AU", { timeZone: "Australia/Sydney", hour: "2-digit", minute: "2-digit", weekday: "short", hour12: false, timeZoneName: "short" }); } catch (e) { return; }
    function upd() {
      var parts = {};
      f.formatToParts(new Date()).forEach(function (p) { parts[p.type] = p.value; });
      var mins = (parseInt(parts.hour, 10) % 24) * 60 + parseInt(parts.minute, 10);
      var wd = parts.weekday || "", tz = (parts.timeZoneName || "").toUpperCase();
      var weekend = /^(Sat|Sun)/.test(wd);
      var st, a, b;
      if (weekend) { st = "off"; a = "Weekend."; b = "Leave a message or send a text and Seb will call back."; }
      else if (mins >= 300 && mins < 360) { st = "go"; a = "Pre-start. Good time to call."; b = "Seb is most likely on the surface right now."; }
      else if (mins >= 690 && mins < 750) { st = "go"; a = "Crib. Worth a call."; b = "If it rings out, leave a message."; }
      else if (mins >= 1020 && mins < 1140) { st = "go"; a = "Knock-off. Best time to call."; b = "Calls and messages get returned now."; }
      else if (mins >= 360 && mins < 1020) { st = "under"; a = "Could be underground."; b = "No signal below the portal. Leave a message or send a text."; }
      else { st = "off"; a = "Off shift."; b = "Leave a message or send a text. Seb will call back in the next window."; }
      boards.forEach(function (bd) {
        bd.setAttribute("data-state", st);
        var s1 = $("[data-shift-state]", bd), s2 = $("[data-shift-sub]", bd), z = $("[data-shift-tz]", bd);
        if (s1 && s1.textContent !== a) s1.textContent = a;
        if (s2 && s2.textContent !== b) s2.textContent = b;
        if (z) z.textContent = "MUDGEE TIME" + (tz && /^AE/.test(tz) ? " · " + tz : "");
        $$("[data-win]", bd).forEach(function (li) {
          var r = li.getAttribute("data-win").split("-");
          li.classList.toggle("is-now", !weekend && mins >= +r[0] && mins < +r[1]);
        });
      });
    }
    upd(); setInterval(upd, 30000);
  })();

  /* contact page: reveal the general enquiry sheet */
  $$("[data-enquiry]").forEach(function (btn) {
    var id = btn.getAttribute("aria-controls");
    var panel = id ? document.getElementById(id) : $("[data-enquiry-panel]");
    if (!panel) return;
    function open(on) {
      panel.hidden = !on;
      btn.setAttribute("aria-expanded", String(on));
      btn.classList.toggle("is-open", on);
      if (on) {
        var go = function () {
          var first = panel.querySelector("input:not(.hp-in), textarea");
          if (first) first.focus({ preventScroll: true });
        };
        if (window.__lenis) window.__lenis.scrollTo(panel, { offset: -80, onComplete: go });
        else { panel.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" }); setTimeout(go, 400); }
      }
    }
    btn.addEventListener("click", function () { open(btn.getAttribute("aria-expanded") !== "true"); });
    if (location.hash === "#enquiry") open(true);
  });

  /* lamp room chat: scripted triage for the preview (not wired) */
  (function () {
    var root = $("[data-chat]");
    if (!root) return;
    var btn = $("[data-chat-open]", root), panel = $("#lamp-chat-panel"), log = $("[data-chat-log]", root), inp = $("[data-chat-in]", root), xb = $("[data-chat-close]", root);
    if (!btn || !panel) return;
    log.setAttribute("data-lenis-prevent", "");
    panel.setAttribute("data-lenis-prevent", "");
    var css = document.querySelector('link[rel="stylesheet"][href$="assets/css/site.css"]');
    var base = css ? css.getAttribute("href").replace("assets/css/site.css", "") : "";
    var TEL = "tel:+61432268041", PHONE = "0432 268 041";
    var data = {}, started = false, timers = [];
    function later(fn, ms) { var t = setTimeout(fn, reduce ? 0 : ms); timers.push(t); }
    function scroll() { log.scrollTop = log.scrollHeight; }
    function say(text, who) {
      var d = document.createElement("div");
      d.className = "msg msg--" + (who || "bot");
      d.textContent = text;
      log.appendChild(d); scroll();
      return d;
    }
    function bot(lines, then) {
      lines = [].concat(lines);
      inp.innerHTML = "";
      var i = 0;
      (function next() {
        if (i >= lines.length) { if (then) then(); return; }
        var ty = document.createElement("div");
        ty.className = "msg msg--bot msg--typing";
        ty.setAttribute("aria-hidden", "true");
        ty.innerHTML = "<i></i><i></i><i></i>";
        log.appendChild(ty); scroll();
        later(function () { ty.remove(); say(lines[i]); i++; next(); }, 420 + Math.min(700, lines[i].length * 12));
      })();
    }
    function opts(list) {
      inp.innerHTML = "";
      list.forEach(function (o) {
        var el = document.createElement(o.href ? "a" : "button");
        el.className = "opt" + (o.hv ? " opt--hv" : "");
        el.textContent = o.label;
        if (o.href) { el.href = o.href; }
        else {
          el.type = "button";
          el.addEventListener("click", function () {
            if (o.echo !== false) say(o.label, "me");
            if (o.key) data[o.key] = o.value || o.label;
            o.go();
          });
        }
        inp.appendChild(el);
      });
      var f = inp.querySelector(".opt"); if (f && !panel.hidden) f.focus({ preventScroll: true });
    }
    function ask(ph, key, next, kind, check) {
      inp.innerHTML = "";
      var fm = document.createElement("form");
      fm.className = "lamp-chat__form";
      var i = document.createElement("input");
      i.type = kind || "text"; i.placeholder = ph; i.setAttribute("aria-label", ph); i.required = true;
      if (kind === "tel") i.autocomplete = "tel"; if (key === "name") i.autocomplete = "name";
      var b = document.createElement("button"); b.type = "submit"; b.textContent = "Send";
      fm.appendChild(i); fm.appendChild(b); inp.appendChild(fm);
      fm.addEventListener("submit", function (e) {
        e.preventDefault();
        var v = i.value.trim();
        if (!v || (check && !check(v))) { i.focus(); i.style.borderColor = "#B3341A"; return; }
        data[key] = v; say(v, "me"); next();
      });
      if (!panel.hidden) i.focus({ preventScroll: true });
    }
    var LABEL = { path: "Looking for", trade: "Trade", site: "Site or region", urgency: "Timing", based: "Based", start: "Start", msg: "About", name: "Name", phone: "Phone" };
    var flows = {
      start: function () {
        data = {};
        bot(["G'day. This is the LIQUIID lamp room.", "A few quick taps and Seb gets what he needs. What brings you in?"], function () {
          opts([
            { label: "I need workers", key: "path", value: "Workers", go: flows.need1 },
            { label: "I want work", key: "path", value: "Work", go: flows.work1 },
            { label: "Something else", key: "path", value: "Something else", go: flows.other1 }
          ]);
        });
      },
      need1: function () { bot("Good stuff. What trades are you after?", function () { opts(["Mechanical", "Electrical", "Supervision or coordination", "Not sure yet"].map(function (t) { return { label: t, key: "trade", go: flows.need2 }; })); }); },
      need2: function () {
        bot("Where's the site?", function () {
          opts([
            { label: "Central West NSW", key: "site", go: flows.need3 },
            { label: "Hunter", key: "site", go: flows.need3 },
            { label: "Central Coast", key: "site", go: flows.need3 },
            { label: "Somewhere else", go: function () { bot("No worries. Which town or region?", function () { ask("Town or region", "site", flows.need3); }); } }
          ]);
        });
      },
      need3: function () {
        bot("And how soon do you need people?", function () {
          opts(["Breakdown, need people now", "Planned shutdown", "Ongoing", "Just planning ahead"].map(function (t) { return { label: t, key: "urgency", go: flows.contact }; }));
        });
      },
      work1: function () { bot("Good to hear from you. What's your trade?", function () { opts(["Mechanical", "Electrical", "Something else"].map(function (t) { return { label: t, key: "trade", go: flows.work2 }; })); }); },
      work2: function () { bot("Where are you based? Your town is plenty.", function () { ask("Your town", "based", flows.work3); }); },
      work3: function () { bot("When could you start?", function () { opts(["Straight away", "Within a month", "Just keen to connect"].map(function (t) { return { label: t, key: "start", go: flows.contact }; })); }); },
      other1: function () { bot("Sure thing. What's it about?", function () { ask("Type a short message", "msg", flows.contact); }); },
      contact: function () {
        var pre = data.urgency && /^Breakdown/.test(data.urgency) ? ["If it's a breakdown, calling is quickest: " + PHONE + "."] : [];
        bot(pre.concat(["Last bit. What's your name?"]), function () {
          ask("Your name", "name", function () {
            bot("Thanks " + data.name.split(" ")[0] + ". Best number for Seb to call you back on?", function () {
              ask("Phone number", "phone", flows.summary, "tel", function (v) { return v.replace(/[^\d]/g, "").length >= 8; });
            });
          });
        });
      },
      summary: function () {
        bot("Here's what Seb will see.", function () {
          var card = document.createElement("div");
          card.className = "msg msg--sum";
          var h = document.createElement("p"); h.textContent = "Lamp room note"; card.appendChild(h);
          var dl = document.createElement("dl");
          Object.keys(LABEL).forEach(function (k) {
            if (!data[k]) return;
            var dt = document.createElement("dt"); dt.textContent = LABEL[k];
            var dd = document.createElement("dd"); dd.textContent = data[k];
            dl.appendChild(dt); dl.appendChild(dd);
          });
          card.appendChild(dl); log.appendChild(card); scroll();
          var full = data.path === "Work" ? base + "find-work/" : base + "need-workers/";
          opts([
            { label: "Send to LIQUIID", hv: true, go: function () {
              bot(["Preview only: in the live site this goes straight to Seb at labour@liquiid.com.au. Nothing was sent.", "Want to fill in the full sheet or give Seb a call?"], function () {
                opts([{ label: "Call Seb", href: TEL, hv: true }, { label: data.path === "Work" ? "Introduce yourself" : "Open the full sheet", href: full }, { label: "Start again", echo: false, go: restart }]);
              });
            } },
            { label: "Call Seb", href: TEL },
            { label: "Start again", echo: false, go: restart }
          ]);
        });
      }
    };
    function restart() { timers.forEach(clearTimeout); timers = []; log.innerHTML = ""; flows.start(); }
    function open() {
      panel.hidden = false; btn.setAttribute("aria-expanded", "true");
      if (!started) { started = true; flows.start(); }
      else { var f = inp.querySelector(".opt,input"); if (f) f.focus({ preventScroll: true }); }
    }
    function close() { panel.hidden = true; btn.setAttribute("aria-expanded", "false"); btn.focus({ preventScroll: true }); }
    btn.addEventListener("click", function () { panel.hidden ? open() : close(); });
    if (xb) xb.addEventListener("click", close);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !panel.hidden) close(); });
  })();

  /* footer seam reveal (in view) and lamp sweep only while visible */
  $$("[data-seam-wrap]").forEach(function (seam) {
    if (reduce || !window.IntersectionObserver) { seam.classList.add("is-in"); return; }
    new IntersectionObserver(function (ents) {
      ents.forEach(function (en) {
        if (en.isIntersecting) seam.classList.add("is-in", "is-alive");
        else seam.classList.remove("is-alive");
      });
    }, { threshold: 0.3 }).observe(seam);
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
    var lenisIdle = 0;
    gsap.ticker.add(function (t) {
      var v = 0;
      try { v = Math.abs(lenis.velocity); } catch (e) { v = 1; }
      if (v < 0.04) { lenisIdle++; if (lenisIdle > 24) return; }
      else lenisIdle = 0;
      lenis.raf(t * 1000);
    });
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

  /* ---------- film strip (legacy loop, if present) ---------- */
  $$("[data-film]").forEach(function (f) {
    var tr = $(".film__track", f);
    if (!tr) return;
    var tw = gsap.to(tr, { xPercent: -50, duration: 50, ease: "none", repeat: -1, paused: true });
    ScrollTrigger.create({
      trigger: f, start: "top bottom", end: "bottom top",
      onEnter: function () { tw.play(); },
      onEnterBack: function () { tw.play(); },
      onLeave: function () { tw.pause(); },
      onLeaveBack: function () { tw.pause(); }
    });
  });

  /* ---------- discrete in-view film fades ---------- */
  $$("[data-film-fade]").forEach(function (f) {
    var slides = $$("[data-film-f]", f), dots = $$("[data-film-goto]", f), i = 0, timer = 0, on = false;
    function show(n) {
      i = (n + slides.length) % slides.length;
      slides.forEach(function (s, k) { s.classList.toggle("is-on", k === i); });
      dots.forEach(function (d, k) { d.classList.toggle("is-on", k === i); });
    }
    function stop() { if (timer) { clearInterval(timer); timer = 0; } }
    function start() { stop(); if (reduce || slides.length < 2) return; timer = setInterval(function () { show(i + 1); }, 4200); }
    show(0);
    dots.forEach(function (d) { d.addEventListener("click", function () { show(+d.getAttribute("data-film-goto")); if (on) start(); }); });
    f.addEventListener("mouseenter", stop);
    f.addEventListener("mouseleave", function () { if (on) start(); });
    if (window.IntersectionObserver) {
      new IntersectionObserver(function (ents) {
        ents.forEach(function (e) { on = e.isIntersecting; if (on) start(); else stop(); });
      }, { threshold: 0.25 }).observe(f);
    } else start();
  });

  /* ---------- two ways in (expanding cards) ---------- */
  $$("[data-ways]").forEach(function (sec) {
    var panels = $$("[data-way]", sec);
    function open(p) {
      panels.forEach(function (x) {
        var on = x === p;
        x.classList.toggle("is-open", on);
        if (on) x.classList.add("is-lit");
      });
    }
    panels.forEach(function (p) {
      p.addEventListener("mouseenter", function () { open(p); });
      p.addEventListener("focus", function () { open(p); });
      p.addEventListener("click", function (e) {
        if (e.target.closest("a")) return;
        open(p);
      });
      p.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(p); }
      });
    });
  });

  /* ---------- how it works (pinned chapter with flap counter) ---------- */
  $$("[data-how]").forEach(function (sec) {
    var steps = $$(".how__step", sec), big = $(".how__big .flap", sec), bar = $(".how__bar i", sec), cur = -1;
    var arc = $(".how__arc", sec);
    function set(i) { if (i === cur) return; cur = i; steps.forEach(function (s, k) { s.classList.toggle("is-on", k === i); }); if (big) flapTo(big, "0" + (i + 1), 45); }
    set(0);
    ScrollTrigger.create({ trigger: sec, start: "top top", end: "bottom bottom", onUpdate: function (s) {
      set(Math.min(steps.length - 1, Math.floor(s.progress * steps.length)));
      if (bar) gsap.set(bar, { scaleX: s.progress });
      if (arc) {
        var len = 528;
        arc.style.strokeDashoffset = String(len * (1 - s.progress));
      }
    } });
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
  var wantLamp = false;
  function heroIntro() {
    wantLamp = true;
    if (heroGL && heroGL.lampOn) heroGL.lampOn();
    if (!hero) return;
    var bits = [$(".hero__lbl", hero), $(".hero__h1a", hero), $(".hero__h1b", hero), $(".hero__hud", hero)].filter(Boolean);
    gsap.from(bits, { y: 36, opacity: 0, duration: 0.7, ease: "expo.out", stagger: 0.08, delay: 0.05 });
  }
  var glint = $(".hero__glint"), glintH = glint ? glint.parentNode : null, glintPin = $(".hero__pin"), lampState = false, lastG = "";
  function lampGlint(lx, ly, size, pw) {
    if (pw > 0.5 && !lampState && hero) { lampState = true; hero.classList.add("is-lamp-on"); }
    if (!glint || !glintPin) return;
    var pr = glintPin.getBoundingClientRect(), r = glintH.getBoundingClientRect();
    var x = lx * pr.width - (r.left - pr.left), y = (1 - ly) * pr.height - (r.top - pr.top);
    var g = Math.round(x) + "," + Math.round(y) + "," + pw.toFixed(2);
    if (g === lastG) return; lastG = g;
    glint.style.setProperty("--gx", Math.round(x) + "px");
    glint.style.setProperty("--gy", Math.round(y) + "px");
    glint.style.setProperty("--gr", Math.round(Math.max(110, size * pr.height * 0.62)) + "px");
    glint.style.opacity = Math.min(1, pw).toFixed(2);
  }
  function bootHeroGL() {
    var slot = hero ? $("[data-hero-gl]", hero) : $("[data-hero-gl]");
    if (!slot) return;
    var wrap = slot.closest("[data-hero]") || hero;
    import("./hero-gl.js").then(function (mod) {
      heroGL = mod.mount(slot, {
        autoLamp: false,
        onReady: function () {
          if (wrap) wrap.classList.add("is-gl");
          if (wantLamp && heroGL && heroGL.lampOn) setTimeout(function () { heroGL.lampOn(); }, 60);
        },
        onLamp: lampGlint,
        onError: function () { if (wrap) wrap.classList.add("is-fallback"); }
      });
    }).catch(function () {
      if (wrap) wrap.classList.add("is-fallback");
    });
  }
  function afterPaint(fn) {
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        if ("requestIdleCallback" in window) requestIdleCallback(fn, { timeout: 1400 });
        else setTimeout(fn, 280);
      });
    });
  }
  if (hero && hero.hasAttribute("data-hero-journey")) {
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
      if (cue) cue.textContent = p < 0.8 ? "Scroll to knock-off" : "Knock-off";
      if (heroGL && heroGL.setProgress) heroGL.setProgress(p);
    });
  }
  if ($("[data-hero-gl]")) {
    if (canWebGL()) afterPaint(bootHeroGL);
    else if (hero) hero.classList.add("is-fallback");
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


  /* ---------- grayscale to colour when in view ---------- */
  $$(".who__img img, .rail__img img, .film__f img, .story__img img, .path__img img, .ind img, .aside__img img, .look__float, .roots__img img").forEach(function (img) {
    if (!img) return;
    img.classList.add("js-color");
    if (reduce) { img.classList.add("is-lit"); return; }
    if (typeof IntersectionObserver === "undefined") { img.classList.add("is-lit"); return; }
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("is-lit"); io.unobserve(en.target); } });
    }, { threshold: 0.28 });
    io.observe(img);
  });

  /* ===== v10 motion ===== */
  /* layered coal dust parallax on textured sections */
  $$(".tex__dust>i").forEach(function (i) {
    var deep = i.parentNode.classList.contains("tex__dust--b");
    gsap.fromTo(i, { yPercent: deep ? -14 : -6 }, { yPercent: deep ? 14 : 6, ease: "none", scrollTrigger: { trigger: i.parentNode.parentNode, start: "top bottom", end: "bottom top", scrub: true } });
  });

  /* roof bolt pattern: mesh draws in, bolts get torqued, principles land */
  $$("[data-bolts]").forEach(function (sec) {
    var ls = $$(".mesh-l", sec), bolts = $$(".bolt__in", sec), items = $$(".bolts__i", sec);
    ls.forEach(function (l) { var len = Math.hypot(l.x2.baseVal.value - l.x1.baseVal.value, l.y2.baseVal.value - l.y1.baseVal.value); l.style.strokeDasharray = len; l.style.strokeDashoffset = len; });
    gsap.set(bolts, { scale: 0, rotation: -90, transformOrigin: "50% 50%" });
    gsap.set(items, { opacity: 0, x: 40 });
    var tl = gsap.timeline({ scrollTrigger: { trigger: sec, start: "top 75%", end: "center 45%", scrub: 0.6 } });
    tl.to(ls, { strokeDashoffset: 0, duration: 1, stagger: 0.02, ease: "none" }, 0)
      .to(bolts, { scale: 1, rotation: 0, duration: 0.35, stagger: 0.09, ease: "back.out(2)" }, 0.35)
      .to(items, { opacity: 1, x: 0, duration: 0.4, stagger: 0.25, ease: "power2.out" }, 0.45);
  });

  /* conveyor belt: stats ride across with the scroll, rollers turn */
  $$("[data-belt]").forEach(function (sec) {
    var cargo = $("[data-belt-cargo]", sec), rollers = $$(".belt__rollers i", sec), skin = $(".belt__skin", sec);
    if (!cargo) return;
    function travel() { return Math.max(0, cargo.scrollWidth - window.innerWidth * 0.9); }
    var st = { trigger: sec, start: "top 85%", end: "bottom 15%", scrub: 0.8, invalidateOnRefresh: true };
    gsap.fromTo(cargo, { x: function () { return window.innerWidth * 0.18; } }, { x: function () { return -travel(); }, ease: "none", scrollTrigger: st });
    gsap.to(rollers, { rotation: 1080, ease: "none", scrollTrigger: { trigger: sec, start: "top 85%", end: "bottom 15%", scrub: 0.8 } });
    if (skin) gsap.fromTo(skin, { backgroundPositionX: 0 }, { backgroundPositionX: -1600, ease: "none", scrollTrigger: { trigger: sec, start: "top 85%", end: "bottom 15%", scrub: 0.8 } });
  });

  /* footer strata seam: layers drift, logo is cut free, cap-lamp sweeps it */
  $$("[data-seam-wrap]").forEach(function (seam) {
    $$("[data-seam]", seam).forEach(function (l) {
      var sp = parseFloat(l.getAttribute("data-seam")) || 0.1;
      gsap.fromTo(l, { xPercent: -sp * 60 }, { xPercent: sp * 60, ease: "none", scrollTrigger: { trigger: seam, start: "top bottom", end: "bottom top", scrub: true } });
    });
  });

  /* gas detector readout in the hero: tiny live jitter on O2 only */
  (function () {
    var o2 = $('[data-gas="o2"]');
    if (!o2 || !hero) return;
    var vis = true;
    if (window.IntersectionObserver) new IntersectionObserver(function (e) { vis = e[0].isIntersecting; }).observe(hero);
    setInterval(function () { if (!vis || document.hidden) return; o2.textContent = (20.8 + Math.round(Math.random()) * 0.1).toFixed(1); }, 1700);
  })();

  window.addEventListener("load", function () { ScrollTrigger.refresh(); });
})();
