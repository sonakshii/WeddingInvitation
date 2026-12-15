/*
 * Local runtime for the saved "Ram Mandir" invitation page (with its opening scroll).
 *
 * The page was saved from inviteeq.com, a Next.js app. Its React runtime cannot
 * run from a local copy, so this file re-creates the page's behaviour on top of
 * the saved markup:
 *   - opening scroll ("patrika"): tap to unroll, "Tap here to open" nudge
 *   - fade-up reveal of blocks as they scroll into view, "Scroll down" cue
 *   - live countdown to the wedding
 *   - birds over the temple, falling petals on event cards
 *   - story act: temple doors, swinging bells, petal burst, diyas, text scroll
 *   - photo wheel, endless carousel and photo viewer
 *   - hashtag stamp animation + copy button, share buttons and QR code
 *   - background music toggle and butterflies while it plays
 *   (the RSVP form is handled by the page's own script, right after the form)
 *   - scroll-linked animation fallback for browsers without scroll timelines
 */
(function () {
  "use strict";

  var doc = document;
  var page = doc.querySelector(".JvXi-a_page");
  if (!page) return;

  var reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var hasIO = "IntersectionObserver" in window;
  var hasRO = "ResizeObserver" in window;
  var scrollTimelines = !!(window.CSS && CSS.supports && CSS.supports("animation-timeline: view()"));
  var EASE = "cubic-bezier(.22,1,.36,1)";
  var EASE_IN_OUT = "cubic-bezier(.42,0,.58,1)";

  // Theme palette used by the layout (inline styles on the saved page).
  var PALETTE = {
    background: "#fbeee2",
    surface: "#fff6ee",
    text: "#5f250f",
    muted: "#986d48",
    primary: "#ab5626",
    secondary: "#cea65e",
    accent: "#65734b"
  };

  var SVG_NS = "http://www.w3.org/2000/svg";

  function $(sel, ctx) { return (ctx || doc).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); }

  function setFlag(el, name, on) {
    if (on) { if (!el.hasAttribute(name)) el.setAttribute(name, ""); }
    else if (el.hasAttribute(name)) el.removeAttribute(name);
  }

  function clamp(v, lo, hi) {
    if (lo === undefined) lo = 0;
    if (hi === undefined) hi = 1;
    return Math.max(lo, Math.min(hi, v));
  }

  function rgba(hex, alpha) {
    var h = hex.replace("#", "");
    if (h.length === 3) h = h.split("").map(function (c) { return c + c; }).join("");
    return "rgba(" + parseInt(h.slice(0, 2), 16) + ", " + parseInt(h.slice(2, 4), 16) + ", " +
      parseInt(h.slice(4, 6), 16) + ", " + alpha + ")";
  }

  function el(html) {
    var box = doc.createElement("div");
    box.innerHTML = html.trim();
    var node = box.firstChild;
    box.removeChild(node); // detached, so callers can test parentNode
    return node;
  }

  function detach(node) {
    if (node && node.parentNode) node.parentNode.removeChild(node);
  }

  function lucide(name, body, extra) {
    return '<svg xmlns="' + SVG_NS + '" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
      'stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-' + name + " " + (extra || "h-4 w-4") + '" aria-hidden="true">' + body + "</svg>";
  }

  function run(name, fn) {
    try { fn(); } catch (err) {
      if (window.console && console.error) console.error("[invite] " + name + " failed", err);
    }
  }

  /* ------------------------------------------------------- opening scroll */
  // Port of the layout's gate: the scroll covers the card until tapped, then
  // unrolls (CSS, 2.7s) while the page underneath becomes scrollable.
  function addScrollCue(delay) {
    if ($(".JvXi-a_scrollCue")) return;
    var cue = el('<div aria-hidden="true" class="JvXi-a_scrollCue" style="--cue: ' + PALETTE.text + "; --cue-paper: " +
      PALETTE.background + "; --cue-delay: " + delay + ';"><div class="JvXi-a_scrollCuePill">' +
      '<span class="JvXi-a_scrollCueLabel">Scroll down</span>' +
      '<svg class="JvXi-a_scrollCueChevron" viewBox="0 0 24 14" fill="none" stroke="currentColor" stroke-width="1.8">' +
      '<path d="M3 3l9 8 9-8" stroke-linecap="round" stroke-linejoin="round"></path></svg></div></div>');
    page.parentNode.insertBefore(cue, page.nextSibling);
    function check() {
      if (window.scrollY > 8) {
        cue.classList.add("JvXi-a_scrollCueGone");
        window.removeEventListener("scroll", check);
      }
    }
    check();
    window.addEventListener("scroll", check, { passive: true });
  }

  function initGate() {
    var gate = $(".JvXi-a_patrika");
    var underlay = $("[data-gate-underlay]");
    var tint = doc.getElementById("invite-gate-bg");
    function clear() {
      detach(gate);
      detach(underlay);
      detach(tint);
    }
    // The site skips the scroll entirely for people who prefer reduced motion.
    if (!gate || reduceMotion) {
      clear();
      addScrollCue("0.2s");
      return;
    }

    var seal = $(".JvXi-a_pkSeal", gate);
    var state = "closed";
    var timer = 0;
    var bodyOverflow = doc.body.style.overflow;

    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    doc.body.style.overflow = "hidden";
    page.setAttribute("inert", "");

    function release() {
      doc.body.style.overflow = bodyOverflow;
      page.removeAttribute("inert");
    }
    function finish() {
      window.clearTimeout(timer);
      state = "open";
      clear();
    }
    function open() {
      if (state !== "closed") return;
      try { window.scrollTo({ top: 0, left: 0, behavior: "instant" }); } catch (e) { window.scrollTo(0, 0); }
      state = "leaving";
      gate.classList.add("JvXi-a_patrikaLeaving");
      if (underlay) {
        underlay.style.transition = "transform 2s cubic-bezier(0.65, 0, 0.25, 1) 0.5s, opacity 0.2s linear 2.5s";
        underlay.style.transform = "translateY(calc(50.5svh + 6 * min(1vw, 0.46svh)))";
        underlay.style.opacity = "0";
      }
      release();
      addScrollCue("1.4s");
      timer = window.setTimeout(finish, 2700);
    }
    function skip() {
      if (state === "open") return;
      if (state === "closed") {
        release();
        addScrollCue("0.2s");
      }
      finish();
    }

    gate.addEventListener("pointerup", function (event) { if (event.button === 0) open(); });
    gate.addEventListener("click", open);
    if (seal) {
      seal.addEventListener("click", function (event) {
        event.stopPropagation();
        open();
      });
    }
    gate.addEventListener("keydown", function (event) {
      if (event.key === "Escape") skip();
      if (event.key === "Tab") {
        event.preventDefault();
        if (seal) seal.focus();
      }
    });
    try { gate.focus({ preventScroll: true }); } catch (e) { gate.focus(); }
  }

  // "Tap here to open": after 10s without any interaction on a settled scroll,
  // spotlight the seal with expanding rings and a label (port of GateNudge).
  function initGateNudge() {
    if (!$("[data-invitation-gate]")) return;
    var EVENTS = ["pointerdown", "touchstart", "keydown", "wheel", "click"];
    var OFFSETS = [0, 400, 800];
    var idle = 0;
    var shown = null;

    function targetRect(target) {
      var r = target.getBoundingClientRect();
      var w = window.innerWidth, h = window.innerHeight;
      return r.width < 0.9 * w || r.height < 0.9 * h ? r : { left: w / 2 - 36, top: h / 2 - 36, width: 72, height: 72 };
    }

    function settled(gateEl) {
      if (doc.readyState !== "complete" || (doc.fonts && doc.fonts.status === "loading")) return false;
      var box = gateEl.closest("[role=dialog], dialog") || gateEl;
      if (typeof box.getAnimations !== "function") return true;
      return !box.getAnimations({ subtree: true }).some(function (a) {
        if (a.playState !== "running") return false;
        var end = Number((a.effect && a.effect.getComputedTiming().endTime) || 0);
        return isFinite(end) && end <= 1e4;
      });
    }

    function hide() {
      if (!shown) return;
      window.cancelAnimationFrame(shown.raf);
      detach(shown.root);
      shown = null;
    }

    function onInteract(event) {
      if (shown && event.target instanceof Node && shown.label.contains(event.target)) return;
      idle = 0;
      hide();
    }

    function drawRings(ctx, elapsed, o) {
      var live = [];
      OFFSETS.forEach(function (d) {
        if (elapsed < d) return;
        var t = (elapsed - d) % 5000 / 3750;
        if (t < 1) live.push(t);
      });
      var canvas = ctx.canvas;
      var dpr = window.devicePixelRatio || 1;
      var pw = Math.round(window.innerWidth * dpr), ph = Math.round(window.innerHeight * dpr);
      if (canvas.width !== pw || canvas.height !== ph) { canvas.width = pw; canvas.height = ph; }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = o.color;
      live.forEach(function (t) {
        var k = 1 - (1 - t) * (1 - t);
        ctx.globalAlpha = t < 0.2 ? t / 0.2 : 1 - (t - 0.2) / 0.8;
        ctx.beginPath();
        ctx.arc(o.x, o.y, o.radius + (o.reach - o.radius) * k, 0, 2 * Math.PI);
        ctx.stroke();
      });
      ctx.globalAlpha = 1;
    }

    function show(target) {
      var root = doc.createElement("div");
      root.className = "gate-nudge";
      root.setAttribute("data-export-hide", "true");
      var spot = doc.createElement("span");
      spot.setAttribute("aria-hidden", "true");
      spot.className = "gate-nudge-spotlight pointer-events-none fixed inset-0 z-[1000] gate-nudge-dim";
      var canvas = doc.createElement("canvas");
      canvas.setAttribute("aria-hidden", "true");
      canvas.className = "pointer-events-none fixed inset-0 z-[1000] h-full w-full";
      var ring = doc.createElement("span");
      ring.setAttribute("aria-hidden", "true");
      ring.className = "pointer-events-none fixed z-[1000] rounded-full";
      ring.style.boxShadow = "0 0 0 2px " + rgba("#ffffff", 0.85) + ", 0 0 0 4px " + PALETTE.accent;
      var label = doc.createElement("button");
      label.type = "button";
      label.tabIndex = -1;
      label.setAttribute("aria-hidden", "true");
      label.className = "fixed z-[1000] inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold shadow-lg gate-nudge-label";
      label.style.color = "#ffffff";
      label.style.background = "linear-gradient(135deg, " + PALETTE.primary + ", " + PALETTE.accent + ")";
      label.style.boxShadow = "0 10px 28px -10px " + rgba(PALETTE.primary, 0.7);
      label.addEventListener("click", function () {
        var r = targetRect(target);
        var x = r.left + r.width / 2, y = r.top + r.height / 2;
        var hit = doc.elementFromPoint(x, y);
        if (hit) hit.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, clientX: x, clientY: y }));
        else target.click();
      });
      root.appendChild(spot);
      root.appendChild(canvas);
      root.appendChild(ring);
      root.appendChild(label);
      doc.body.appendChild(root);

      var ctx = canvas.getContext ? canvas.getContext("2d") : null;
      var color = rgba(PALETTE.primary, 0.9);
      var above = null;
      shown = { root: root, label: label, raf: 0, since: performance.now() };

      function paintLabel(up) {
        var icon = up ? lucide("chevron-down", '<path d="m6 9 6 6 6-6"></path>', "h-3.5 w-3.5")
          : lucide("chevron-up", '<path d="m18 15-6-6-6 6"></path>', "h-3.5 w-3.5");
        label.innerHTML = up ? "Tap here to open" + icon : icon + "Tap here to open";
      }
      paintLabel(false);

      function frame() {
        if (!shown) return;
        var r = targetRect(target);
        var w = window.innerWidth, h = window.innerHeight;
        var lw = label.offsetWidth, lh = label.offsetHeight;
        var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        var radius = Math.max(r.width, r.height) / 2 + 8;
        root.style.setProperty("--nx", cx + "px");
        root.style.setProperty("--ny", cy + "px");
        root.style.setProperty("--nr", radius + "px");
        if (ctx) {
          drawRings(ctx, performance.now() - shown.since, {
            x: cx, y: cy, radius: radius, color: color,
            reach: Math.sqrt(Math.pow(Math.max(cx, w - cx), 2) + Math.pow(Math.max(cy, h - cy), 2)) + 4
          });
        }
        ring.style.left = r.left - 8 + "px";
        ring.style.top = r.top - 8 + "px";
        ring.style.width = r.width + 16 + "px";
        ring.style.height = r.height + 16 + "px";
        var below = r.top + r.height + 8 + 12;
        var over = r.top - 8 - 12 - lh;
        var up = !(below + lh <= h - 8) && over >= 8;
        var lx = Math.min(Math.max(cx, 8 + lw / 2), w - 8 - lw / 2);
        label.style.left = lx - lw / 2 + "px";
        label.style.top = (up ? over : below) + "px";
        if (up !== above) { above = up; paintLabel(up); }
        shown.raf = window.requestAnimationFrame(frame);
      }
      frame();
    }

    EVENTS.forEach(function (type) { window.addEventListener(type, onInteract, { capture: true, passive: true }); });
    var poll = window.setInterval(function () {
      var target = $("[data-invitation-gate]");
      if (!target || !target.isConnected) {
        idle = 0;
        hide();
        window.clearInterval(poll);
        EVENTS.forEach(function (type) { window.removeEventListener(type, onInteract, true); });
        return;
      }
      if (shown) return;
      if (!settled(target)) { idle = 0; return; }
      idle += 0.25;
      if (idle >= 10) show(target);
    }, 250);
  }

  /* ------------------------------------------------------------------ reveal */
  // framer-motion whileInView: from opacity 0 / 34px lower, once, when 20% visible.
  function initReveal() {
    if (reduceMotion || !hasIO) return;
    var blocks = $$("[data-reveal]");
    if (!blocks.length) return;

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        io.unobserve(entry.target);
        show(entry.target);
      });
    }, { threshold: 0.2 });

    var fold = window.innerHeight;
    blocks.forEach(function (node) {
      var box = node.getBoundingClientRect();
      if (box.top < fold && box.bottom > 0) return; // already on screen: leave it be
      node.style.transition = "none";
      node.style.opacity = "0";
      node.style.transform = "translateY(34px)";
      io.observe(node);
    });

    function show(node) {
      node.style.transition = "opacity .8s " + EASE + ", transform .8s " + EASE;
      node.style.opacity = "1";
      node.style.transform = "none";
      window.setTimeout(function () { node.style.transition = ""; }, 900);
    }
  }

  /* --------------------------------------------------------------- countdown */
  function parseLocal(value) {
    var m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(value || "");
    if (!m) return null;
    return new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +(m[6] || 0)).getTime();
  }

  function initCountdown() {
    var section = $(".JvXi-a_countdown[data-countdown-target]");
    if (!section) return;
    var target = parseLocal(section.getAttribute("data-countdown-target"));
    if (target === null || isNaN(target)) return;

    var clock = $(".JvXi-a_clock", section);
    var values = clock ? $$(".JvXi-a_clockValue", clock) : [];
    var timer = 0;

    function pad(n) { return (n < 10 ? "0" : "") + n; }
    function put(node, text) { if (node && node.textContent !== text) node.textContent = text; }

    function finish() {
      window.clearInterval(timer);
      put($(".JvXi-a_countdownScript", section), "the day is here");
      put($(".JvXi-a_countdownHeading", section), "The celebration has begun");
      var name = section.getAttribute("data-countdown-event");
      if (name) put($(".JvXi-a_countdownFor", section), name);
      if (clock) {
        var block = clock.closest("[data-reveal]") || clock;
        block.parentNode.removeChild(block);
        clock = null;
      }
    }

    function tick() {
      var left = target - Date.now();
      if (left <= 0) { finish(); return; }
      var total = Math.floor(left / 1000);
      var days = Math.floor(total / 86400);
      if (values.length === 4) {
        put(values[0], String(days));
        put(values[1], pad(Math.floor((total % 86400) / 3600)));
        put(values[2], pad(Math.floor((total % 3600) / 60)));
        put(values[3], pad(total % 60));
      }
      if (clock) clock.setAttribute("aria-label", days + " days to go");
    }

    tick();
    if (target > Date.now()) timer = window.setInterval(tick, 1000);
  }

  /* ------------------------------------------------------------------- birds */
  function initBirds() {
    var canvas = $(".JvXi-a_birds");
    if (!canvas) return;
    if (reduceMotion) { canvas.parentNode.removeChild(canvas); return; }
    var ctx = canvas.getContext && canvas.getContext("2d");
    if (!ctx) return;

    var color = rgba(PALETTE.text, 0.75);
    var flock = [];
    for (var i = 0; i < 12; i++) {
      flock.push({
        dx: (Math.random() - 0.5) * 0.22,
        dy: (Math.random() - 0.5) * 0.12,
        phase: Math.random() * Math.PI * 2,
        flap: 7 + 3 * Math.random(),
        size: i < 2 ? 1.5 : 0.8 + 0.4 * Math.random(),
        wobble: Math.random() * Math.PI * 2
      });
    }

    var width = 0, height = 0, time = 0, last = 0, raf = 0, running = false;

    function draw(t) {
      time = t;
      ctx.clearRect(0, 0, width, height);
      ctx.strokeStyle = color;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      var cx = ((0.35 + t / 28) % 1 * 1.5 - 0.25) * width;
      var cy = height * (0.42 + 0.08 * Math.sin(0.35 * t));
      var unit = Math.min(7, Math.max(3.5, 0.005 * width));
      for (var k = 0; k < flock.length; k++) {
        var b = flock[k];
        var x = cx + b.dx * width + Math.sin(0.8 * t + b.wobble) * unit * 1.4;
        var y = cy + b.dy * width + Math.cos(0.9 * t + b.wobble) * unit;
        var s = unit * b.size;
        var lift = Math.sin(t * b.flap + b.phase) * s * 0.7;
        ctx.lineWidth = Math.max(1, 0.3 * s);
        ctx.beginPath();
        ctx.moveTo(x - s, y - lift);
        ctx.quadraticCurveTo(x - 0.45 * s, y - 0.35 * s, x, y);
        ctx.quadraticCurveTo(x + 0.45 * s, y - 0.35 * s, x + s, y - lift);
        ctx.stroke();
      }
    }

    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(time);
    }

    function frame(now) {
      var dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
      last = now;
      draw(time + dt);
      if (running) raf = window.requestAnimationFrame(frame);
    }
    function start() {
      if (running) return;
      running = true;
      last = 0;
      raf = window.requestAnimationFrame(frame);
    }
    function stop() {
      running = false;
      window.cancelAnimationFrame(raf);
    }

    resize();
    if (hasRO) new ResizeObserver(resize).observe(canvas);
    else window.addEventListener("resize", resize);
    if (hasIO) {
      new IntersectionObserver(function (entries) {
        var e = entries[entries.length - 1];
        if (e && e.isIntersecting) start(); else stop();
      }).observe(canvas);
    } else {
      start();
    }
  }

  /* ----------------------------------------------------- live event effects */
  // Falling petals / embers only run while a card or scene is at least 1/3 visible.
  function initLiveCards() {
    var targets = $$(".JvXi-a_rows .JvXi-a_window, .JvXi-a_rows .JvXi-a_card, .JvXi-a_request .JvXi-a_card");
    if (!targets.length) return;
    if (!hasIO) {
      targets.forEach(function (node) { setFlag(node, "data-live", true); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        setFlag(entry.target, "data-live", entry.intersectionRatio >= 1 / 3);
      });
    }, { threshold: 1 / 3 });
    targets.forEach(function (node) { io.observe(node); });
  }

  /* ---------------------------------------------------------------- story act */
  // Port of the story act effect: the temple doors open with the scroll (CSS),
  // while this keeps the scroll length in step with the story text, swings the
  // bells, throws marigold petals through the doorway and lights the diyas.
  var PETAL_HUES = ["#f29a1d", "#f7c331", "#e2572b", "#ffcf4a", "#fff1d6"];

  function initStory() {
    var section = $(".JvXi-a_storyAct");
    if (!section) return;
    var wrap = $("[data-wrap]", section);
    if (!wrap) return;

    var diyaL = $(".JvXi-a_diyaL", wrap);
    var diyaR = $(".JvXi-a_diyaR", wrap);
    var templates = [diyaL && diyaL.cloneNode(true), diyaR && diyaR.cloneNode(true)];
    function rows() {
      return Math.max(3, Math.round(wrap.offsetHeight / (wrap.clientWidth < 460 ? 120 : 140)));
    }
    function syncDiyas() {
      if (!templates[0] || !templates[1]) return;
      var want = rows();
      var have = $$("[data-diya]", wrap);
      if (have.length === want * 2) return;
      have.forEach(detach);
      for (var a = 0; a < want; a++) {
        for (var side = 0; side < 2; side++) {
          var diya = templates[side].cloneNode(true);
          diya.classList.remove("JvXi-a_lit");
          diya.style.top = "calc(40px + (100% - 70px) * " + (want > 1 ? a / (want - 1) : 0) + ")";
          wrap.appendChild(diya);
        }
      }
    }

    if (reduceMotion) {
      syncDiyas();
      if (hasRO) new ResizeObserver(syncDiyas).observe(wrap);
      return;
    }

    var pin = $("[data-pin]", section);
    var gateBox = $("[data-gate]", section);
    var win = $("[data-window]", section);
    var text = $("[data-text]", section);
    var fx = $("[data-fx]", section);
    if (!pin || !gateBox || !win || !text) return;
    var nav = navigator;
    var fxOn = !!fx && (nav.hardwareConcurrency || 8) > 4 && !(nav.connection && nav.connection.saveData);
    if (fx && !fxOn) fx.hidden = true;
    var ctx = fxOn && fx.getContext ? fx.getContext("2d") : null;
    var doorwayY = parseFloat(getComputedStyle(section).getPropertyValue("--doorway-cy")) || 0.58;

    var overflow = 0, land = 1, bells = [], dpr = 1, small = true;
    function measure() {
      overflow = Math.max(0, text.offsetHeight - win.clientHeight);
      var pinH = pin.clientHeight;
      var hold = Math.round(1.5 * overflow);
      section.style.setProperty("--act-hold", hold + "px");
      land = Math.max(1, section.offsetHeight - pinH - hold);
      var travel = Math.max(1, section.offsetHeight - window.innerHeight);
      section.style.setProperty("--act-land", (land / travel * 100).toFixed(3));
      syncDiyas();
      var w = pin.clientWidth, h = pin.clientHeight;
      var gl = gateBox.offsetLeft, gt = gateBox.offsetTop;
      var spots = gl > 140 ? [[0.45 * gl, 0.5 * h], [0.8 * gl, 0.36 * h], [w - 0.8 * gl, 0.36 * h], [w - 0.45 * gl, 0.5 * h]]
        : gt > 70 ? [[0.2 * w, 0.7 * gt], [0.5 * w, 0.88 * gt], [0.8 * w, 0.7 * gt]] : [];
      bells = [];
      $$(".JvXi-a_actBell", section).forEach(function (bell, i) {
        var spot = spots[i];
        bell.hidden = !spot;
        if (!spot) return;
        bell.style.left = spot[0] + "px";
        bell.style.height = spot[1] + "px";
        bells.push({ el: bell, a: 0, v: 0, phase: 1.7 * i, len: spot[1] });
      });
      if (ctx) {
        dpr = Math.min(1.5, window.devicePixelRatio || 1);
        fx.width = Math.round(fx.clientWidth * dpr);
        fx.height = Math.round(fx.clientHeight * dpr);
        small = fx.clientWidth < 600;
      }
    }

    var petals = [], dirty = false;
    function clearFx() {
      if (!ctx || !dirty) return;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, fx.width, fx.height);
      dirty = false;
    }
    function burst() {
      if (!ctx) return;
      var w = fx.clientWidth, h = fx.clientHeight, cx = w / 2;
      var cy = gateBox.offsetTop + gateBox.offsetHeight * doorwayY;
      var n = small ? 36 : 80;
      for (var i = 0; i < n; i++) {
        var angle = Math.random() * Math.PI * 2, speed = 0.5 * Math.random() + 0.15;
        petals.push({
          x: cx + (Math.random() - 0.5) * 40, y: cy + (Math.random() - 0.5) * h * 0.35,
          vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 0.15,
          z: 0.25, vz: 0.0016 * Math.random() + 6e-4, rot: 6.3 * Math.random(), spin: (Math.random() - 0.5) * 0.012,
          hue: PETAL_HUES[i % PETAL_HUES.length], drift: false, sway: 0
        });
      }
    }
    function drawPetals(dt, progress) {
      if (!ctx) return;
      if (!petals.length && progress < 0.32) { clearFx(); return; }
      var w = fx.clientWidth, h = fx.clientHeight;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      dirty = true;
      var maxDrift = small ? 10 : 22;
      var drifting = petals.filter(function (p) { return p.drift; }).length;
      if (progress > 0.48 && drifting < maxDrift && Math.random() < 0.0012 * dt) {
        petals.push({
          x: Math.random() * w, y: -20, vx: (Math.random() - 0.5) * 0.03, vy: 0.04 * Math.random() + 0.03,
          z: Math.random() < 0.3 ? 1.3 : 0.7, vz: 0, rot: 6.3 * Math.random(), spin: (Math.random() - 0.5) * 0.006,
          hue: PETAL_HUES[(4 * Math.random()) | 0], drift: true, sway: 6 * Math.random()
        });
      }
      for (var i = petals.length - 1; i >= 0; i--) {
        var p = petals[i];
        if (p.drift) {
          p.sway += 0.0015 * dt;
          p.x += (p.vx + 0.03 * Math.sin(p.sway)) * dt * p.z;
          p.y += p.vy * dt * p.z;
        } else {
          p.z += p.vz * dt;
          p.x += p.vx * dt * p.z;
          p.y += p.vy * dt * p.z;
          p.vy += 35e-5 * dt;
        }
        p.rot += p.spin * dt;
        if (p.y > h + 40 || p.x < -60 || p.x > w + 60 || p.z > 4) { petals.splice(i, 1); continue; }
        var n = 6 * p.z + 2;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.scale(1, 0.7 * Math.abs(Math.cos(1.3 * p.rot)) + 0.3);
        ctx.globalAlpha = p.drift ? (p.z > 1 ? 0.95 : 0.6) : clamp(1.2 - 0.25 * p.z);
        ctx.fillStyle = p.hue;
        ctx.beginPath();
        ctx.moveTo(0, -n);
        ctx.bezierCurveTo(0.9 * n, -0.5 * n, 0.7 * n, 0.8 * n, 0, n);
        ctx.bezierCurveTo(-0.7 * n, 0.8 * n, -0.9 * n, -0.5 * n, 0, -n);
        ctx.fill();
        ctx.restore();
      }
    }

    var raf = 0, last = 0, lastY = window.scrollY, burstDone = false, shownOffset = -1;
    var lit = false, litCount = 0, litTimers = [];
    function frame(now) {
      raf = window.requestAnimationFrame(frame);
      var dt = last ? Math.min(40, now - last) : 16;
      last = now;
      var scrolled = -section.getBoundingClientRect().top;
      var progress = clamp(scrolled / land);
      if (!burstDone && progress > 0.26) { burstDone = true; burst(); }
      if (burstDone && progress < 0.08) burstDone = false;

      var offset = Math.round(clamp((scrolled - land) / 1.5, 0, overflow));
      if (offset !== shownOffset) {
        text.style.transform = "translate3d(0, " + -offset + "px, 0)";
        shownOffset = offset;
      }

      var landed = scrolled >= land;
      var diyas = $$("[data-diya]", section);
      if (landed !== lit || (landed && diyas.length !== litCount)) {
        lit = landed;
        litCount = diyas.length;
        litTimers.forEach(window.clearTimeout);
        litTimers = [];
        diyas.forEach(function (diya, i) {
          if (landed) litTimers.push(window.setTimeout(function () { diya.classList.add("JvXi-a_lit"); }, 400 + (i >> 1) * 220));
          else diya.classList.remove("JvXi-a_lit");
        });
      }

      var dy = window.scrollY - lastY;
      lastY = window.scrollY;
      bells.forEach(function (b) {
        var k = 175e-7 * (100 / b.len);
        b.v += (-b.a * k - 0.0026 * b.v + 15 * clamp(0.04 * dy, -1, 1) * k) * dt;
        b.a += b.v * dt;
        b.el.style.transform = "rotate(" + (b.a + 0.8 * Math.sin(0.0012 * now + b.phase)).toFixed(2) + "deg)";
      });

      drawPetals(dt, progress);
    }
    function start() {
      if (raf) return;
      last = 0;
      lastY = window.scrollY;
      raf = window.requestAnimationFrame(frame);
    }
    function stop() {
      window.cancelAnimationFrame(raf);
      raf = 0;
      petals = [];
      clearFx();
    }

    var pending = 0;
    function remeasure() {
      window.cancelAnimationFrame(pending);
      pending = window.requestAnimationFrame(measure);
    }
    if (hasRO) {
      var ro = new ResizeObserver(remeasure);
      ro.observe(pin);
      ro.observe(win);
      ro.observe(text);
    }
    window.addEventListener("resize", remeasure);
    measure();
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(remeasure, function () {});

    if (hasIO) {
      new IntersectionObserver(function (entries) {
        if (entries[entries.length - 1].isIntersecting) start(); else stop();
      }, { rootMargin: "100px 0px" }).observe(section);
    } else {
      start();
    }
  }

  /* ------------------------------------------------- gallery, viewer, carousel */
  var viewer = null; // { open(index) }

  function initViewer() {
    var gallery = $(".JvXi-a_gallery");
    var dialog = gallery ? $(".JvXi-a_lightbox", gallery) : null;
    if (!dialog) return;

    // Photos in display order, with captions (only the carousel shows them as text).
    var photos = $$(".JvXi-a_wheelPhoto img", gallery).map(function (img) {
      return { src: img.getAttribute("src"), alt: img.getAttribute("alt") || "Wedding photo", caption: "" };
    });
    var realSlides = $$(".JvXi-a_track > li:not([aria-hidden])");
    realSlides.forEach(function (li, i) {
      var cap = $(".JvXi-a_slideCaption", li);
      if (photos[i] && cap) photos[i].caption = cap.textContent.trim();
    });
    if (!photos.length) return;

    var img = $(".JvXi-a_lightboxFrame img", dialog);
    var figcaption = $(".JvXi-a_lightboxCaption", dialog);
    var spans = figcaption ? $$("span", figcaption) : [];
    var captionSpan = spans.length > 1 ? spans[0] : null;
    var counter = spans.length ? spans[spans.length - 1] : null;
    var index = 0;

    function render() {
      var photo = photos[index];
      if (img) {
        img.setAttribute("loading", "eager");
        img.src = photo.src;
        img.alt = photo.caption || photo.alt;
      }
      if (figcaption) {
        if (photo.caption) {
          if (!captionSpan) {
            captionSpan = doc.createElement("span");
            captionSpan.setAttribute("data-text-slot", "gallery.caption");
          }
          captionSpan.textContent = photo.caption;
          if (!captionSpan.parentNode) figcaption.insertBefore(captionSpan, counter);
        } else {
          detach(captionSpan);
        }
      }
      if (counter) counter.textContent = index + 1 + " / " + photos.length;
    }
    function step(by) {
      index = (index + by + photos.length) % photos.length;
      render();
    }
    function open(i) {
      index = ((i % photos.length) + photos.length) % photos.length;
      render();
      if (dialog.open) return;
      if (typeof dialog.showModal === "function") dialog.showModal();
      else dialog.setAttribute("open", "");
    }
    function close() {
      if (typeof dialog.close === "function") dialog.close();
      else dialog.removeAttribute("open");
    }

    dialog.addEventListener("click", function (event) { if (event.target === dialog) close(); });
    dialog.addEventListener("keydown", function (event) {
      if (event.key === "ArrowRight") step(1);
      else if (event.key === "ArrowLeft") step(-1);
    });
    var closeBtn = $(".JvXi-a_lightboxClose", dialog);
    var prevBtn = $(".JvXi-a_lightboxPrev", dialog);
    var nextBtn = $(".JvXi-a_lightboxNext", dialog);
    if (closeBtn) closeBtn.addEventListener("click", close);
    if (prevBtn) prevBtn.addEventListener("click", function () { step(-1); });
    if (nextBtn) nextBtn.addEventListener("click", function () { step(1); });

    $$(".JvXi-a_wheelPhoto", gallery).forEach(function (button, i) {
      button.addEventListener("click", function () { open(i); });
    });

    viewer = { open: open };
  }

  function initCarousel() {
    var root = $(".JvXi-a_carousel");
    var track = root ? $(".JvXi-a_track", root) : null;
    if (!track) return;
    var slides = Array.prototype.slice.call(track.children);
    var real = slides.filter(function (li) { return !li.hasAttribute("aria-hidden"); }).length;
    if (!real || slides.length < real * 3) return;
    var copies = (slides.length / real - 1) / 2; // copies either side of the real set
    var home = copies * real;
    var count = $(".JvXi-a_carouselCount", root);
    var active = -1;

    function centre(i) {
      var s = slides[i];
      return s.offsetLeft - (track.clientWidth - s.offsetWidth) / 2;
    }
    function setActive(i) {
      if (i === active) return;
      if (active >= 0) slides[active].removeAttribute("data-active");
      active = i;
      slides[i].setAttribute("data-active", "");
      if (count) count.textContent = (i % real) + 1 + " / " + real;
    }
    // Keep the scroll inside the middle copy so the loop never runs out.
    function settle() {
      var period = slides[real].offsetLeft - slides[0].offsetLeft;
      if (!period) return;
      var half = period / real / 2;
      var shift = Math.floor((track.scrollLeft - centre(home) + half) / period);
      if (shift !== 0) track.scrollLeft -= shift * period;
      var best = home;
      for (var i = home; i < home + real; i++) {
        if (Math.abs(centre(i) - track.scrollLeft) < Math.abs(centre(best) - track.scrollLeft)) best = i;
      }
      setActive(best);
    }

    slides.forEach(function (li) { li.removeAttribute("data-active"); });
    track.scrollLeft = centre(home);
    setActive(home);
    if ("onscrollend" in window) {
      track.addEventListener("scrollend", settle);
    } else {
      var idle = 0;
      track.addEventListener("scroll", function () {
        window.clearTimeout(idle);
        idle = window.setTimeout(settle, 150);
      }, { passive: true });
    }
    // Re-centre after layout changes (fonts, rotation, resizing).
    var lastWidth = track.clientWidth;
    window.addEventListener("resize", function () {
      if (track.clientWidth === lastWidth) return;
      lastWidth = track.clientWidth;
      track.scrollLeft = centre(active >= 0 ? active : home);
    });

    var arrows = $$(".JvXi-a_carouselArrow", root);
    function nudge(dir) {
      var first = slides[0];
      var cs = getComputedStyle(first);
      var pitch = first.offsetWidth + parseFloat(cs.marginLeft) + parseFloat(cs.marginRight);
      try { track.scrollBy({ left: dir * pitch, behavior: reduceMotion ? "auto" : "smooth" }); }
      catch (e) { track.scrollLeft += dir * pitch; }
    }
    if (arrows[0]) arrows[0].addEventListener("click", function () { nudge(-1); });
    if (arrows[1]) arrows[1].addEventListener("click", function () { nudge(1); });

    slides.forEach(function (li, i) {
      var button = $(".JvXi-a_slidePhoto", li);
      if (button) button.addEventListener("click", function () { if (viewer) viewer.open(i % real); });
    });

    // Browsers without scroll timelines: scale/fade the slides around the centre.
    if (scrollTimelines || reduceMotion) return;
    var side = parseFloat(getComputedStyle(track).getPropertyValue("--side")) || 0.72;
    slides.forEach(function (li) {
      li.style.transition = "none";
      li.style.scale = String(side);
      li.style.opacity = "0";
    });
    var near = [], queued = 0;
    function paint() {
      queued = 0;
      var pitch = slides[1].offsetLeft - slides[0].offsetLeft;
      if (!pitch) return;
      var mid = track.scrollLeft + track.clientWidth / 2;
      var pos = (mid - slides[0].offsetLeft - slides[0].offsetWidth / 2) / pitch;
      var next = slides.slice(Math.max(0, Math.floor(pos) - 2), Math.ceil(pos) + 3);
      near.forEach(function (li) { if (next.indexOf(li) < 0) li.style.opacity = "0"; });
      next.forEach(function (li) {
        var d = Math.abs(li.offsetLeft + li.offsetWidth / 2 - mid) / pitch;
        li.style.scale = String(d < 1 ? 1 - (1 - side) * d : side);
        li.style.opacity = String(d < 1 ? 1 - 0.4 * d : Math.max(0, 0.6 * (2 - d)));
      });
      near = next;
    }
    function queue() { if (!queued) queued = window.requestAnimationFrame(paint); }
    queue();
    track.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
  }

  /* ------------------------------------------------------------- clipboard */
  function copyText(text) {
    function legacy() {
      return new Promise(function (resolve, reject) {
        var area = doc.createElement("textarea");
        area.value = text;
        area.setAttribute("readonly", "");
        area.style.cssText = "position:fixed;top:-1000px;left:0;opacity:0";
        doc.body.appendChild(area);
        area.select();
        var ok = false;
        try { ok = doc.execCommand("copy"); } catch (e) { ok = false; }
        doc.body.removeChild(area);
        if (ok) resolve(); else reject(new Error("copy failed"));
      });
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).catch(legacy);
    }
    return legacy();
  }

  // Small stand-in for the site's toast notifications.
  function toast(message, ok) {
    var host = doc.getElementById("invite-toasts");
    if (!host) {
      host = doc.createElement("section");
      host.id = "invite-toasts";
      host.setAttribute("aria-live", "polite");
      host.setAttribute("aria-label", "Notifications");
      host.style.cssText = "position:fixed;left:0;right:0;top:calc(16px + env(safe-area-inset-top,0px));z-index:1001;" +
        "display:flex;flex-direction:column;align-items:center;gap:8px;pointer-events:none;padding:0 16px";
      doc.body.appendChild(host);
    }
    var icon = ok
      ? '<svg viewBox="0 0 20 20" width="20" height="20" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" clip-rule="evenodd" d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm3.857-9.809a.75.75 0 0 0-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 1 0-1.06 1.061l2.5 2.5a.75.75 0 0 0 1.137-.089l4-5.5Z"></path></svg>'
      : '<svg viewBox="0 0 20 20" width="20" height="20" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" clip-rule="evenodd" d="M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-8-5a.75.75 0 0 1 .75.75v4.5a.75.75 0 0 1-1.5 0v-4.5A.75.75 0 0 1 10 5Zm0 10a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z"></path></svg>';
    var item = el('<div role="status" style="pointer-events:auto;display:flex;align-items:center;gap:8px;width:min(356px,100%);' +
      "box-sizing:border-box;padding:14px 16px;border-radius:8px;background:#fff;color:#171717;border:1px solid #ededed;" +
      'box-shadow:0 4px 12px rgba(0,0,0,.1);font:500 13px/1.4 ui-sans-serif,system-ui,sans-serif">' + icon + "<span></span></div>");
    item.querySelector("span").textContent = message;
    host.appendChild(item);
    var fade = { duration: 300, easing: EASE, fill: "both" };
    if (item.animate && !reduceMotion) item.animate([{ opacity: 0, transform: "translateY(-8px)" }, { opacity: 1, transform: "none" }], fade);
    window.setTimeout(function () {
      if (!item.animate || reduceMotion) { detach(item); return; }
      item.animate([{ opacity: 1 }, { opacity: 0 }], fade).onfinish = function () { detach(item); };
    }, 3000);
  }

  /* ------------------------------------------------------------------ QR code */
  // Minimal QR Code encoder (byte mode, error correction level M) so the
  // "QR code" share button works without the site's async library.
  var QR = (function () {
    var ECC_PER_BLOCK = [-1, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28];
    var BLOCKS = [-1, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49];
    var FORMAT_ECC_M = 0;

    function utf8(text) {
      var out = [];
      var enc = unescape(encodeURIComponent(text));
      for (var i = 0; i < enc.length; i++) out.push(enc.charCodeAt(i));
      return out;
    }
    function rawModules(ver) {
      var result = (16 * ver + 128) * ver + 64;
      if (ver >= 2) {
        var align = Math.floor(ver / 7) + 2;
        result -= (25 * align - 10) * align - 55;
        if (ver >= 7) result -= 36;
      }
      return result;
    }
    function dataCodewords(ver) {
      return Math.floor(rawModules(ver) / 8) - ECC_PER_BLOCK[ver] * BLOCKS[ver];
    }
    function gfMul(x, y) {
      var z = 0;
      for (var i = 7; i >= 0; i--) {
        z = (z << 1) ^ ((z >>> 7) * 0x11d);
        z ^= ((y >>> i) & 1) * x;
      }
      return z & 0xff;
    }
    function rsDivisor(degree) {
      var result = [];
      for (var i = 0; i < degree - 1; i++) result.push(0);
      result.push(1);
      var root = 1;
      for (var k = 0; k < degree; k++) {
        for (var j = 0; j < result.length; j++) {
          result[j] = gfMul(result[j], root);
          if (j + 1 < result.length) result[j] ^= result[j + 1];
        }
        root = gfMul(root, 0x02);
      }
      return result;
    }
    function rsRemainder(data, divisor) {
      var result = divisor.map(function () { return 0; });
      data.forEach(function (b) {
        var factor = b ^ result.shift();
        result.push(0);
        divisor.forEach(function (coef, i) { result[i] ^= gfMul(coef, factor); });
      });
      return result;
    }
    function bit(x, i) { return ((x >>> i) & 1) !== 0; }

    function encode(text) {
      var bytes = utf8(text);
      var ver = 1;
      for (; ver <= 40; ver++) {
        if (4 + (ver < 10 ? 8 : 16) + bytes.length * 8 <= dataCodewords(ver) * 8) break;
      }
      if (ver > 40) throw new Error("Text too long for a QR code");

      var bits = [];
      function put(value, len) { for (var i = len - 1; i >= 0; i--) bits.push((value >>> i) & 1); }
      put(4, 4);
      put(bytes.length, ver < 10 ? 8 : 16);
      bytes.forEach(function (b) { put(b, 8); });
      var capacity = dataCodewords(ver) * 8;
      put(0, Math.min(4, capacity - bits.length));
      put(0, (8 - bits.length % 8) % 8);
      for (var pad = 0xec; bits.length < capacity; pad ^= 0xec ^ 0x11) put(pad, 8);
      var data = [];
      for (var i = 0; i < bits.length; i += 8) {
        var byte = 0;
        for (var j = 0; j < 8; j++) byte = (byte << 1) | bits[i + j];
        data.push(byte);
      }

      // Split into blocks, add error correction, interleave.
      var numBlocks = BLOCKS[ver], eccLen = ECC_PER_BLOCK[ver];
      var raw = Math.floor(rawModules(ver) / 8);
      var numShort = numBlocks - raw % numBlocks;
      var shortLen = Math.floor(raw / numBlocks);
      var divisor = rsDivisor(eccLen);
      var blocks = [];
      for (var b = 0, k = 0; b < numBlocks; b++) {
        var dat = data.slice(k, k + shortLen - eccLen + (b < numShort ? 0 : 1));
        k += dat.length;
        var ecc = rsRemainder(dat, divisor);
        if (b < numShort) dat.push(0);
        blocks.push(dat.concat(ecc));
      }
      var codewords = [];
      for (var c = 0; c < blocks[0].length; c++) {
        for (var d = 0; d < blocks.length; d++) {
          if (c !== shortLen - eccLen || d >= numShort) codewords.push(blocks[d][c]);
        }
      }

      var size = ver * 4 + 17;
      var modules = [], fn = [];
      for (var y = 0; y < size; y++) {
        modules.push([]);
        fn.push([]);
        for (var x = 0; x < size; x++) { modules[y].push(false); fn[y].push(false); }
      }
      function setFn(x, y, dark) { modules[y][x] = dark; fn[y][x] = true; }

      // Function patterns.
      for (var t = 0; t < size; t++) { setFn(6, t, t % 2 === 0); setFn(t, 6, t % 2 === 0); }
      function finder(cx, cy) {
        for (var dy = -4; dy <= 4; dy++) {
          for (var dx = -4; dx <= 4; dx++) {
            var dist = Math.max(Math.abs(dx), Math.abs(dy)), xx = cx + dx, yy = cy + dy;
            if (xx >= 0 && xx < size && yy >= 0 && yy < size) setFn(xx, yy, dist !== 2 && dist !== 4);
          }
        }
      }
      finder(3, 3);
      finder(size - 4, 3);
      finder(3, size - 4);
      var align = [];
      if (ver > 1) {
        var numAlign = Math.floor(ver / 7) + 2;
        var stepAlign = Math.floor((ver * 8 + numAlign * 3 + 5) / (numAlign * 4 - 4)) * 2;
        align = [6];
        for (var pos = size - 7; align.length < numAlign; pos -= stepAlign) align.splice(1, 0, pos);
      }
      for (var ai = 0; ai < align.length; ai++) {
        for (var aj = 0; aj < align.length; aj++) {
          if ((ai === 0 && aj === 0) || (ai === 0 && aj === align.length - 1) || (ai === align.length - 1 && aj === 0)) continue;
          for (var ady = -2; ady <= 2; ady++) {
            for (var adx = -2; adx <= 2; adx++) setFn(align[ai] + adx, align[aj] + ady, Math.max(Math.abs(adx), Math.abs(ady)) !== 1);
          }
        }
      }
      function formatBits(mask) {
        var value = (FORMAT_ECC_M << 3) | mask;
        var rem = value;
        for (var i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
        var bitsF = ((value << 10) | rem) ^ 0x5412;
        for (var a = 0; a <= 5; a++) setFn(8, a, bit(bitsF, a));
        setFn(8, 7, bit(bitsF, 6));
        setFn(8, 8, bit(bitsF, 7));
        setFn(7, 8, bit(bitsF, 8));
        for (var b2 = 9; b2 < 15; b2++) setFn(14 - b2, 8, bit(bitsF, b2));
        for (var c2 = 0; c2 < 8; c2++) setFn(size - 1 - c2, 8, bit(bitsF, c2));
        for (var d2 = 8; d2 < 15; d2++) setFn(8, size - 15 + d2, bit(bitsF, d2));
        setFn(8, size - 8, true);
      }
      formatBits(0);
      if (ver >= 7) {
        var rv = ver;
        for (var vi = 0; vi < 12; vi++) rv = (rv << 1) ^ ((rv >>> 11) * 0x1f25);
        var vbits = (ver << 12) | rv;
        for (var vb = 0; vb < 18; vb++) {
          var on = bit(vbits, vb), va = size - 11 + vb % 3, vc = Math.floor(vb / 3);
          setFn(va, vc, on);
          setFn(vc, va, on);
        }
      }

      // Data, in the zig-zag order.
      var n = 0;
      for (var right = size - 1; right >= 1; right -= 2) {
        if (right === 6) right = 5;
        for (var vert = 0; vert < size; vert++) {
          for (var jj = 0; jj < 2; jj++) {
            var mx = right - jj;
            var upward = ((right + 1) & 2) === 0;
            var my = upward ? size - 1 - vert : vert;
            if (!fn[my][mx] && n < codewords.length * 8) {
              modules[my][mx] = bit(codewords[n >>> 3], 7 - (n & 7));
              n++;
            }
          }
        }
      }

      function applyMask(mask) {
        for (var yy = 0; yy < size; yy++) {
          for (var xx = 0; xx < size; xx++) {
            var inv;
            switch (mask) {
              case 0: inv = (xx + yy) % 2 === 0; break;
              case 1: inv = yy % 2 === 0; break;
              case 2: inv = xx % 3 === 0; break;
              case 3: inv = (xx + yy) % 3 === 0; break;
              case 4: inv = (Math.floor(xx / 3) + Math.floor(yy / 2)) % 2 === 0; break;
              case 5: inv = (xx * yy) % 2 + (xx * yy) % 3 === 0; break;
              case 6: inv = ((xx * yy) % 2 + (xx * yy) % 3) % 2 === 0; break;
              default: inv = ((xx + yy) % 2 + (xx * yy) % 3) % 2 === 0;
            }
            if (!fn[yy][xx] && inv) modules[yy][xx] = !modules[yy][xx];
          }
        }
      }
      function penalty() {
        var score = 0, dark = 0, i2, j2;
        function lines(get) {
          for (i2 = 0; i2 < size; i2++) {
            var run = 1, line = "";
            for (j2 = 0; j2 < size; j2++) {
              var v = get(i2, j2);
              line += v ? "1" : "0";
              if (j2 > 0) {
                if (v === get(i2, j2 - 1)) { run++; if (run === 5) score += 3; else if (run > 5) score++; }
                else run = 1;
              }
            }
            var re = /(?=(10111010000|00001011101))/g, m;
            while ((m = re.exec(line))) { score += 40; re.lastIndex++; }
          }
        }
        lines(function (r, c) { return modules[r][c]; });
        lines(function (r, c) { return modules[c][r]; });
        for (i2 = 0; i2 < size - 1; i2++) {
          for (j2 = 0; j2 < size - 1; j2++) {
            var v0 = modules[i2][j2];
            if (v0 === modules[i2][j2 + 1] && v0 === modules[i2 + 1][j2] && v0 === modules[i2 + 1][j2 + 1]) score += 3;
          }
        }
        for (i2 = 0; i2 < size; i2++) for (j2 = 0; j2 < size; j2++) if (modules[i2][j2]) dark++;
        var total = size * size;
        score += (Math.ceil(Math.abs(dark * 20 - total * 10) / total) - 1) * 10;
        return score;
      }
      var best = 0, bestScore = Infinity;
      for (var mk = 0; mk < 8; mk++) {
        applyMask(mk);
        formatBits(mk);
        var sc = penalty();
        if (sc < bestScore) { best = mk; bestScore = sc; }
        applyMask(mk);
      }
      applyMask(best);
      formatBits(best);
      return { size: size, modules: modules };
    }

    function toDataURL(text, width, margin) {
      var qr = encode(text);
      var canvas = doc.createElement("canvas");
      canvas.width = canvas.height = width;
      var g = canvas.getContext("2d");
      var image = g.createImageData(width, width);
      var scale = width / (qr.size + margin * 2);
      for (var py = 0; py < width; py++) {
        var my = Math.floor(py / scale) - margin;
        for (var px = 0; px < width; px++) {
          var mx = Math.floor(px / scale) - margin;
          var dark = my >= 0 && mx >= 0 && my < qr.size && mx < qr.size && qr.modules[my][mx];
          var o = (py * width + px) * 4;
          image.data[o] = image.data[o + 1] = image.data[o + 2] = dark ? 0 : 255;
          image.data[o + 3] = 255;
        }
      }
      g.putImageData(image, 0, 0);
      return canvas.toDataURL("image/png");
    }

    return { encode: encode, toDataURL: toDataURL };
  })();

  /* ------------------------------------------------------------ share buttons */
  function initShare() {
    var box = $(".JvXi-a_footerShare");
    var row = box ? $(".flex-wrap", box) : null;
    if (!row) return;
    var column = row.parentNode;
    var buttons = $$("button", row);
    function byText(re) { return buttons.filter(function (b) { return re.test(b.textContent); })[0]; }
    var copyBtn = byText(/Copy link/);
    var nativeBtn = byText(/^\s*Share\s*$/);
    var qrBtn = byText(/QR code/);
    var links = $$("a", row);

    var mail = links.filter(function (a) { return /^mailto:/.test(a.getAttribute("href")); })[0];
    var wa = links.filter(function (a) { return /wa\.me/.test(a.getAttribute("href")); })[0];
    function param(a, name) {
      var m = a && new RegExp("[?&]" + name + "=([^&]*)").exec(a.getAttribute("href"));
      try { return m ? decodeURIComponent(m[1]) : ""; } catch (e) { return ""; }
    }
    var title = param(mail, "subject") || doc.title;
    var message = (param(wa, "text") || "").replace(/\s*#\s*$/, "") || "You're invited to " + title + "!";

    // The demo shares "#". Once the page is hosted, share its real address.
    var hosted = /^https?:$/.test(location.protocol);
    var pageUrl = location.href.split("#")[0];
    if (hosted) {
      var body = encodeURIComponent(message + " " + pageUrl);
      links.forEach(function (a) {
        var href = a.getAttribute("href");
        if (/^https:\/\/wa\.me\//.test(href)) a.setAttribute("href", "https://wa.me/?text=" + body);
        else if (/^sms:/.test(href)) a.setAttribute("href", "sms:?&body=" + body);
        else if (/^mailto:/.test(href)) a.setAttribute("href", "mailto:?subject=" + encodeURIComponent(title) + "&body=" + body);
      });
    }

    if (copyBtn) {
      var copyIcon = copyBtn.querySelector("svg");
      var copyIconHtml = copyIcon ? copyIcon.outerHTML : "";
      var reset = 0;
      copyBtn.addEventListener("click", function () {
        copyText(pageUrl).then(function () {
          var current = copyBtn.querySelector("svg");
          if (current) current.outerHTML = lucide("check", '<path d="M20 6 9 17l-5-5"></path>');
          toast("Link copied", true);
          window.clearTimeout(reset);
          reset = window.setTimeout(function () {
            var now = copyBtn.querySelector("svg");
            if (now && copyIconHtml) now.outerHTML = copyIconHtml;
          }, 2000);
        }, function () { toast("Could not copy the link", false); });
      });
    }

    if (nativeBtn) {
      if (typeof navigator.share !== "function") {
        detach(nativeBtn);
      } else {
        nativeBtn.addEventListener("click", function () {
          navigator.share({ title: title, text: message, url: pageUrl }).catch(function () {});
        });
      }
    }

    if (qrBtn && column) {
      var panel = null;
      qrBtn.addEventListener("click", function () {
        if (panel) {
          detach(panel);
          panel = null;
          qrBtn.setAttribute("aria-expanded", "false");
          return;
        }
        var url;
        try { url = QR.toDataURL(pageUrl, 512, 2); } catch (e) { return; }
        panel = el('<div class="flex flex-col items-center gap-2"><img alt="QR code linking to this invitation" width="180" height="180" ' +
          'class="rounded-lg bg-white p-2 shadow"><a class="text-sm underline underline-offset-4">Download QR</a></div>');
        panel.querySelector("img").src = url;
        var link = panel.querySelector("a");
        link.href = url;
        link.setAttribute("download", (title || "invitation") + "-qr.png");
        column.appendChild(panel);
        qrBtn.setAttribute("aria-expanded", "true");
      });
    }
  }

  /* ------------------------------------------------------------ hashtag stamp */
  function initHashtag() {
    var stage = $(".JvXi-a_htStage");
    if (!stage) return;
    var letters = $(".JvXi-a_htLetters", stage);
    var moving = !reduceMotion && hasIO;

    if (letters) letters.removeAttribute("data-shine");

    function glint() {
      if (!moving || !letters || stage.getAttribute("data-stamp") !== "play") return;
      // Fresh nodes restart the CSS shine animation (React re-keyed the span).
      var fresh = letters.cloneNode(true);
      fresh.setAttribute("data-shine", "true");
      letters.parentNode.replaceChild(fresh, letters);
      letters = fresh;
    }

    if (!moving) {
      stage.setAttribute("data-stamp", "rest");
    } else {
      stage.setAttribute("data-stamp", "armed");
      var arm = new IntersectionObserver(function (entries) {
        if (!entries.some(function (e) { return e.isIntersecting; })) return;
        arm.disconnect();
        stage.setAttribute("data-stamp", "play");
        var visible = true;
        new IntersectionObserver(function (es) {
          visible = es.some(function (e) { return e.isIntersecting; });
        }).observe(stage);
        window.setInterval(function () { if (visible) glint(); }, 6000);
      }, { threshold: 0.5 });
      arm.observe(stage);
    }

    var button = $(".JvXi-a_htCopy", stage);
    var status = $(".JvXi-a_htCopied", stage);
    var label = $(".JvXi-a_htTag .sr-only", stage);
    var tag = label ? label.textContent.trim() : "";
    if (!button || !tag) return;
    var reset = 0;
    button.addEventListener("click", function () {
      copyText(tag).then(function () {
        if (status) status.textContent = "Copied. Paste it under your photos.";
        button.setAttribute("aria-label", "Hashtag copied");
        glint();
        window.clearTimeout(reset);
        reset = window.setTimeout(function () {
          if (status) status.textContent = "";
          button.setAttribute("aria-label", "Copy " + tag);
        }, 2400);
      }, function () { /* clipboard unavailable: nothing to confirm */ });
    });
  }

  /* ------------------------------------------------------ music + butterflies */
  var ICON_PATH_SPEAKER = "M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z";
  var ICON_ON = lucide("volume2", '<path d="' + ICON_PATH_SPEAKER + '"></path><path d="M16 9a5 5 0 0 1 0 6"></path><path d="M19.364 18.364a9 9 0 0 0 0-12.728"></path>');
  var ICON_OFF = lucide("volume-x", '<path d="' + ICON_PATH_SPEAKER + '"></path><line x1="22" x2="16" y1="9" y2="15"></line><line x1="16" x2="22" y1="9" y2="15"></line>');

  function liteDevice() {
    var nav = navigator;
    var saveData = !!(nav.connection && nav.connection.saveData);
    if (saveData || (nav.deviceMemory !== undefined && nav.deviceMemory < 4)) return true;
    var android = /Android/i.test(nav.userAgent || "");
    return android && nav.hardwareConcurrency > 0 && nav.hardwareConcurrency <= 4;
  }

  function wingColors(hex, shift) {
    var h = hex.replace("#", "");
    var r = parseInt(h.slice(0, 2), 16) / 255;
    var g = parseInt(h.slice(2, 4), 16) / 255;
    var b = parseInt(h.slice(4, 6), 16) / 255;
    var max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
    var sat = d === 0 ? 0 : d / (1 - Math.abs((max + min) / 2 * 2 - 1));
    var hue = (d === 0 ? 0 : max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60;
    if (sat < 0.18) hue = 38;
    hue = (hue + shift + 360) % 360;
    var s = Math.round(100 * Math.min(0.92, Math.max(0.68, sat)));
    return {
      light: "hsl(" + (hue + 10) + " " + s + "% 82%)",
      base: "hsl(" + hue + " " + s + "% 62%)",
      deep: "hsl(" + (hue - 8) + " " + s + "% 44%)",
      edge: "hsl(" + hue + " 40% 14%)"
    };
  }

  var WING_DOTS = [[6, 11, 1.4], [9, 7.5, 1.1], [7.5, 16, 1], [12.5, 6, 0.9], [19.5, 66, 1.3], [24.5, 71, 1.1], [30.5, 71.5, 1]];

  function wingMarkup(gradient, edge) {
    var dots = WING_DOTS.map(function (p) {
      return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + p[2] + '" fill="#fff" fill-opacity="0.92"></circle>';
    }).join("");
    return '<path d="M50 40C42 40 28 43 20 51C13 58 14 68 21 72C28 76 37 70 43 61C47 55 49 48 50 44Z" fill="url(#' + gradient + ')" stroke="' + edge + '" stroke-width="1.6"></path>' +
      '<path d="M50 30C44 18 30 6 14 4C6 3 1 8 3 15C5 23 14 32 26 36C36 39 44 39 50 38Z" fill="url(#' + gradient + ')" stroke="' + edge + '" stroke-width="1.6"></path>' +
      '<path d="M14 4C6 3 1 8 3 15C5 20 8 24 12 27C12 20 16 12 24 7C20 5 17 4 14 4Z" fill="' + edge + '"></path>' +
      '<path d="M50 33Q34 22 16 10M50 35Q36 30 20 24M50 37Q40 36 30 35M50 43Q38 50 24 62M50 45Q42 56 34 68" stroke="' + edge + '" stroke-opacity="0.45" stroke-width="0.8" fill="none"></path>' +
      dots;
  }

  function butterflyMarkup(id, size, tilt, dir, c) {
    var h = 0.8 * size;
    var wing = 'viewBox="0 0 50 80" style="width:' + size / 2 + "px;height:" + h + 'px"';
    return '<div class="bf-flap" style="perspective:' + 6 * size + 'px">' +
      '<div class="bf-body" style="width:' + size + "px;height:" + h + "px;transform:rotateX(" + tilt + "deg) rotate(" + 90 * dir + 'deg)">' +
      '<svg class="bf-wing l" ' + wing + ">" + wingMarkup(id, c.edge) + "</svg>" +
      '<svg class="bf-wing r" ' + wing + '><g transform="translate(50 0) scale(-1 1)">' + wingMarkup(id, c.edge) + "</g></svg>" +
      '<svg class="bf-core" viewBox="0 0 100 80" width="' + size + '" height="' + h + '">' +
      '<defs><radialGradient id="' + id + '" gradientUnits="userSpaceOnUse" cx="50" cy="38" r="48">' +
      '<stop offset="0" stop-color="' + c.light + '"></stop><stop offset="0.55" stop-color="' + c.base + '"></stop><stop offset="1" stop-color="' + c.deep + '"></stop>' +
      "</radialGradient></defs>" +
      '<path d="M48 19Q42 8 37 3M52 19Q58 8 63 3" stroke="' + c.edge + '" stroke-width="1.4" stroke-linecap="round" fill="none"></path>' +
      '<circle cx="37" cy="3" r="2" fill="' + c.edge + '"></circle><circle cx="63" cy="3" r="2" fill="' + c.edge + '"></circle>' +
      '<ellipse cx="50" cy="54" rx="3.8" ry="16" fill="' + c.edge + '"></ellipse>' +
      '<path d="M46.6 46h6.8M46.4 52h7.2M46.6 58h6.8M47.2 64h5.6" stroke="' + c.deep + '" stroke-opacity="0.55" stroke-width="0.9" fill="none"></path>' +
      '<ellipse cx="50" cy="32" rx="5.2" ry="7.5" fill="' + c.edge + '"></ellipse>' +
      '<circle cx="50" cy="22" r="4.2" fill="' + c.edge + '"></circle>' +
      '<ellipse cx="48.4" cy="30" rx="1.6" ry="3.6" fill="#fff" fill-opacity="0.18"></ellipse>' +
      '<circle cx="48.6" cy="21" r="1.1" fill="#fff" fill-opacity="0.3"></circle>' +
      "</svg></div></div>";
  }

  function eased(frames) {
    return frames.map(function (f) { f.easing = EASE_IN_OUT; return f; });
  }

  function createAmbience(mobile, lite) {
    var layer = doc.createElement("div");
    layer.className = "invite-ambience";
    layer.setAttribute("aria-hidden", "true");
    var orbAlpha = mobile ? 0.09 : 0.16;
    var peak = mobile ? 0.8 : 0.95;
    var orbs = [
      { x: 12, y: 18, size: 220, delay: 0, dur: 13 },
      { x: 78, y: 68, size: 280, delay: 3, dur: 17 },
      { x: 62, y: 16, size: 180, delay: 6, dur: 15 }
    ];
    var sizes = [22, 12, 34, 16, 28, 14, 30, 19].slice(0, lite ? 2 : mobile ? 5 : 8);
    var html = "";
    orbs.forEach(function (o, n) {
      html += '<span style="left:' + o.x + "%;top:" + o.y + "%;width:" + o.size + "px;height:" + o.size +
        "px;background:radial-gradient(circle, " + rgba(n % 2 === 0 ? PALETTE.accent : PALETTE.primary, orbAlpha) +
        ', transparent 70%)"></span>';
    });
    var flight = sizes.map(function (size, t) {
      var dir = t % 2 === 0 ? 1 : -1;
      var spec = {
        top: 10 + (61.8 * t) % 75,
        delay: 3.5 * t,
        duration: (mobile ? 24 : 40) + (t % 4) * 4,
        flap: 0.3 + 0.01 * size,
        size: size,
        dir: dir,
        tilt: 48 + (t % 3) * 7,
        colors: wingColors(t % 2 === 0 ? PALETTE.accent : PALETTE.primary, ((7 * t) % 5) * 6 - 12)
      };
      html += '<div class="bf" style="top:' + spec.top + "%;left:" + (dir > 0 ? "-6%" : "106%") + ";opacity:0" +
        (lite ? "" : ";filter:drop-shadow(0 3px 4px rgba(0, 0, 0, 0.18))") + '">' +
        butterflyMarkup("invite-bf-" + t, size, spec.tilt, dir, spec.colors) + "</div>";
      return spec;
    });
    layer.innerHTML = html;

    var anims = [];
    function animate(node, frames, opts) {
      if (node && node.animate) anims.push(node.animate(frames, opts));
    }

    animate(layer, [{ opacity: 0 }, { opacity: 1 }], { duration: 1400, easing: "ease-out", fill: "forwards" });

    $$(":scope > span", layer).forEach(function (orb, n) {
      var o = orbs[n];
      animate(orb, eased([
        { transform: "scale(1)", opacity: 0.5 },
        { transform: "scale(1.12)", opacity: 0.9 },
        { transform: "scale(1)", opacity: 0.5 }
      ]), { duration: o.dur * 1000, delay: o.delay * 1000, iterations: Infinity, fill: "backwards" });
    });

    var ys = [0, -40, 18, -28, 36, -12, 10, -22, 0];
    var turns = [0, -14, 10, -12, 14, -6, 6, -10, 0];
    $$(":scope > .bf", layer).forEach(function (node, t) {
      var spec = flight[t];
      var timing = { duration: spec.duration * 1000, delay: spec.delay * 1000, iterations: Infinity, fill: "backwards" };
      animate(node, [
        { left: spec.dir > 0 ? "-6%" : "106%" },
        { left: spec.dir > 0 ? "106%" : "-6%" }
      ], timing);
      animate(node, [
        { opacity: 0, offset: 0 },
        { opacity: peak, offset: 0.06 },
        { opacity: peak, offset: 0.94 },
        { opacity: 0, offset: 1 }
      ], timing);
      animate(node, eased(ys.map(function (y, i) {
        return { transform: "translateY(" + y + "px) rotate(" + turns[i] * spec.dir + "deg)" };
      })), timing);

      var flapTiming = { duration: spec.flap * 1000, iterations: Infinity };
      var bob = spec.size * 0.08;
      animate($(".bf-flap", node), eased([
        { transform: "translateY(" + bob + "px)", offset: 0 },
        { transform: "translateY(" + -bob + "px)", offset: 0.55 },
        { transform: "translateY(" + bob + "px)", offset: 1 }
      ]), flapTiming);
      animate($(".bf-wing.l", node), eased([
        { transform: "rotateY(-12deg)", offset: 0 },
        { transform: "rotateY(70deg)", offset: 0.55 },
        { transform: "rotateY(-12deg)", offset: 1 }
      ]), flapTiming);
      animate($(".bf-wing.r", node), eased([
        { transform: "rotateY(12deg)", offset: 0 },
        { transform: "rotateY(-70deg)", offset: 0.55 },
        { transform: "rotateY(12deg)", offset: 1 }
      ]), flapTiming);
    });

    return {
      el: layer,
      remove: function () {
        var done = function () {
          anims.forEach(function (a) { a.cancel(); });
          detach(layer);
        };
        if (!layer.animate) { done(); return; }
        var current = getComputedStyle(layer).opacity;
        var out = layer.animate([{ opacity: current }, { opacity: 0 }], { duration: 900, easing: "ease-out", fill: "forwards" });
        out.onfinish = done;
      }
    };
  }

  function initMusic() {
    var audio = doc.getElementById("invite-music");
    var wrap = doc.getElementById("invite-music-toggle");
    if (!audio || !wrap) return;
    var button = wrap.querySelector("button");
    if (!button) return;

    var mobileQuery = window.matchMedia ? window.matchMedia("(max-width: 640px)") : null;
    var playing = false;
    var userPaused = false;
    var shown = false;
    var ambience = null;

    audio.loop = true;
    audio.volume = 1;
    audio.muted = false;

    function syncAmbience() {
      var want = playing && !reduceMotion && !!doc.body.animate;
      if (want && !ambience) {
        ambience = createAmbience(!!(mobileQuery && mobileQuery.matches), liteDevice());
        wrap.parentNode.insertBefore(ambience.el, wrap);
      } else if (!want && ambience) {
        ambience.remove();
        ambience = null;
      }
    }

    function setPlaying(on) {
      if (playing === on) return;
      playing = on;
      button.setAttribute("aria-label", on ? "Mute music" : "Play music");
      button.innerHTML = on ? ICON_ON : ICON_OFF;
      button.style.boxShadow = rgba(on ? PALETTE.accent : PALETTE.primary, 0.6) + " 0px 8px 24px -8px";
      syncAmbience();
    }

    function play() {
      if (userPaused) return;
      var attempt;
      try { attempt = audio.play(); } catch (e) { setPlaying(false); return; }
      if (attempt && attempt.then) {
        attempt.then(function () {
          if (userPaused) { audio.pause(); setPlaying(false); return; }
          setPlaying(!(audio.muted || audio.volume === 0));
        }, function (err) {
          if (!err || err.name !== "AbortError") setPlaying(false);
        });
      } else {
        setPlaying(!audio.paused);
      }
    }

    function showToggle() {
      if (shown) return;
      shown = true;
      wrap.hidden = false;
      if (wrap.animate) {
        wrap.animate([
          { opacity: 0, transform: "scale(0.8)" },
          { opacity: 1, transform: "scale(1)" }
        ], { duration: 450, easing: EASE });
      }
    }

    // Browsers only allow sound after a user gesture: the first tap / key press
    // anywhere (normally the tap that unrolls the scroll) starts the music, then
    // the toggle appears (after that click has finished, so the same tap cannot
    // hit the new button).
    var pendingClick = false;
    var showTimer = 0;
    function onClickAfterGesture() {
      window.clearTimeout(showTimer);
      showTimer = window.setTimeout(revealNow, 0);
    }
    function revealNow() {
      pendingClick = false;
      window.clearTimeout(showTimer);
      window.removeEventListener("click", onClickAfterGesture, true);
      showToggle();
    }
    function onGesture(event) {
      var onToggle = event.target instanceof Node && wrap.contains(event.target);
      if (!onToggle && !shown) {
        if (event.type === "keydown") {
          revealNow();
        } else if (!pendingClick) {
          pendingClick = true;
          window.addEventListener("click", onClickAfterGesture, true);
          showTimer = window.setTimeout(revealNow, 1000);
        }
      }
      if (!userPaused) play();
    }
    window.addEventListener("pointerdown", onGesture, true);
    window.addEventListener("touchend", onGesture, true);
    window.addEventListener("keydown", onGesture, true);

    button.addEventListener("click", function () {
      showToggle();
      if (playing) {
        userPaused = true;
        audio.pause();
        setPlaying(false);
        return;
      }
      userPaused = false;
      if (audio.muted || audio.volume === 0) { audio.muted = false; audio.volume = 1; }
      play();
    });

    audio.addEventListener("pause", function () { setPlaying(false); });

    doc.addEventListener("visibilitychange", function () {
      if (doc.hidden && mobileQuery && mobileQuery.matches) {
        audio.pause();
        setPlaying(false);
      }
    });

    if (mobileQuery && mobileQuery.addEventListener) {
      mobileQuery.addEventListener("change", function () {
        if (!ambience) return;
        ambience.remove();
        ambience = null;
        syncAmbience();
      });
    }

    // Start straight away where the browser's autoplay policy allows it (for
    // example after you have interacted with the page and reload it, or with
    // sound allowed in the site settings). Otherwise the first tap starts it.
    var attempt;
    try { attempt = audio.play(); } catch (e) { attempt = null; }
    if (attempt && attempt.then) {
      attempt.then(function () {
        if (userPaused) { audio.pause(); return; }
        setPlaying(!(audio.muted || audio.volume === 0));
        showToggle();
      }, function () { /* blocked until the first gesture */ });
    }
  }

  /* --------------------------------------------- scroll-timeline fallback */
  // Port of the site's fallback: drives --sf-p / --sf-p2 when the browser lacks
  // CSS scroll-driven animations (the layout CSS turns these into paused,
  // negative-delay animations).
  function initScrollFallback() {
    if (scrollTimelines || reduceMotion) return;
    page.setAttribute("data-scroll-fallback", "");

    var COVER = [["cover", 0], ["cover", 100]];
    var tracks = [
      { selector: ".JvXi-a_layer, .JvXi-a_copy, .JvXi-a_heroName", source: ".JvXi-a_stage", range: [["exit-crossing", 0], ["exit-crossing", 100]] },
      { selector: ".JvXi-a_heroName", source: ".JvXi-a_stage", range: [["exit-crossing", 0], ["exit-crossing", "--span"]], property: "--sf-p2" },
      { selector: ".JvXi-a_bloom, .JvXi-a_sceneArt, .JvXi-a_fxLead, .JvXi-a_cardWrap", range: COVER },
      { selector: ".JvXi-a_actTl", source: ".JvXi-a_storyAct", range: [["contain", 0], ["contain", "--act-land"]] },
      { selector: ".JvXi-a_wheel", source: ".JvXi-a_gallery", range: COVER },
      { selector: ".JvXi-a_pond", source: ".JvXi-a_footer", range: [["entry-crossing", 0], ["entry-crossing", 100]] }
    ];

    function rangePoint(name, pct, size, viewport) {
      var lerp = function (a, b) { return a + (b - a) * pct / 100; };
      switch (name) {
        case "cover": return lerp(viewport, -size);
        case "contain": return lerp(Math.max(viewport - size, 0), Math.min(viewport - size, 0));
        case "entry": return lerp(viewport, Math.max(viewport - size, 0));
        case "exit": return lerp(Math.min(viewport - size, 0), -size);
        case "entry-crossing": return lerp(viewport, viewport - size);
        case "exit-crossing": return lerp(0, -size);
      }
      return 0;
    }

    function percent(value, node) {
      if (typeof value === "number") return value;
      var v = parseFloat(getComputedStyle(node).getPropertyValue(value));
      return isFinite(v) ? v : 100;
    }

    function measure(subject, scrollY) {
      if (subject instanceof HTMLElement) {
        var top = 0;
        for (var n = subject; n; n = n.offsetParent) top += n.offsetTop;
        return { top: top - scrollY, height: subject.offsetHeight };
      }
      var box = subject.getBoundingClientRect();
      var shift = parseFloat((getComputedStyle(subject).translate || "0 0").split(" ")[1] || "0") || 0;
      var h = subject.clientHeight || box.height;
      return { top: box.top + box.height / 2 - shift - h / 2, height: h };
    }

    var items = null;
    function collect() {
      var list = [];
      tracks.forEach(function (track) {
        $$(track.selector, page).forEach(function (node) {
          var subject = track.source ? node.closest(track.source) : node;
          if (subject) list.push({ node: node, subject: subject, track: track });
        });
      });
      return list;
    }

    var frame = 0;
    function update() {
      frame = 0;
      if (!items) items = collect();
      var viewport = window.innerHeight;
      var scrollY = window.scrollY;
      var results = items.map(function (item) {
        var r = item.track.range;
        var start = [r[0][0], percent(r[0][1], item.node)];
        var end = [r[1][0], percent(r[1][1], item.node)];
        var box = measure(item.subject, scrollY);
        var from = rangePoint(start[0], start[1], box.height, viewport);
        var to = rangePoint(end[0], end[1], box.height, viewport);
        var p;
        if (!isFinite(box.top) || !isFinite(box.height)) p = 0;
        else if (from === to) p = box.top <= to ? 1 : 0;
        else p = Math.min(1, Math.max(0, (from - box.top) / (from - to)));
        return Math.min(0.9999, p).toFixed(4);
      });
      items.forEach(function (item, i) {
        var prop = item.track.property || "--sf-p";
        if (item.node.style.getPropertyValue(prop) !== results[i]) item.node.style.setProperty(prop, results[i]);
      });
    }
    function schedule() { if (!frame) frame = window.requestAnimationFrame(update); }

    if (hasRO) new ResizeObserver(schedule).observe(page);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    update();
  }

  run("opening scroll", initGate);
  run("opening nudge", initGateNudge);
  run("reveal", initReveal);
  run("countdown", initCountdown);
  run("birds", initBirds);
  run("live cards", initLiveCards);
  run("story", initStory);
  run("photo viewer", initViewer);
  run("carousel", initCarousel);
  run("share", initShare);
  run("hashtag", initHashtag);
  run("music", initMusic);
  run("scroll fallback", initScrollFallback);
})();
