/* ==========================================================================
   Build intro for the homepage.

   Every page load the hero assembles itself, then each section below builds the
   first time it scrolls into view: cursor pointers draw a frame, type the
   heading, place the images and pop the cards in. Sections end with the cursors
   gathering around the visitor's pointer; the hero ends with them orbiting the
   portrait twice before they fade. Fast scrolling or landing mid-page shows
   sections already finished.

   Safety:
   - The page is complete without this file. The hero is only hidden while
     <html> has .zb-build (set by the inline script in index.html); any other
     section is hidden only at the moment its build starts, off-screen.
   - index.html removes that class on a 3s failsafe if this file never runs, and
     sets window.__zbIntroFailed so a late arrival does nothing.
   - Every build has a watchdog that reveals its section.
   - Skip ends everything at once for the rest of the page view.
   - Never runs under prefers-reduced-motion.
   ========================================================================== */
(function () {
  "use strict";

  var root = document.documentElement;
  if (!/(^|\s)zb-build(\s|$)/.test(root.className || "")) return;
  if (window.__zbIntroFailed) return;

  var reduce = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var hero = document.getElementById("top");
  var panel = document.getElementById("hero-panel");
  var stage = document.getElementById("hero-stage");
  var indexList = document.getElementById("hero-index");
  var heroTitle = document.querySelector(".hero-title");
  var portrait = document.querySelector(".hero-portrait");

  function strip(cls) {
    return (cls || "").replace(/\bzb-build\b/g, " ").replace(/\s+/g, " ").trim();
  }
  function unbuild() { root.className = strip(root.className); }

  if (reduce || !hero || !panel || !heroTitle || !indexList) { unbuild(); return; }

  var EASE = "cubic-bezier(.19,1,.22,1)";
  var HERO_SCALE = 1;
  var HERO_WATCHDOG = 15000;      /* a ceiling, never the timing */
  var SECTION_WATCHDOG = 6500;
  var FAST_SCROLL = 1500;              // px/s; above this, sections just appear

  var builds = [];
  var killed = false;
  var skipButton = null;
  var skipHideTimer = null;
  var pointer = null;
  var coarse = !!(window.matchMedia && window.matchMedia("(hover: none)").matches);

  /* ------------------------------------------------------------- sections */
  var SECTIONS = [
    {
      key: "stats", sel: ".stats",
      items: ".stat"
    },
    {
      key: "work", sel: "#work",
      title: ".section-title",
      lead: [".section-head .eyebrow", ".section-intro", ".filters"],
      frame: "#projects .card",
      items: "#projects .card",
      tail: ".section-tail"
    },
    {
      key: "about", sel: "#about",
      title: ".section-title",
      lead: [".about-head .eyebrow", ".about-copy > p"],
      frame: ".education-card",
      items: [".education-card"]
    },
    {
      key: "skills", sel: "#skills",
      title: ".section-title",
      lead: [".section-head .eyebrow", ".section-intro"],
      frame: ".skill-card",
      items: ".skill-card"
    },
    {
      key: "learning", sel: "#learning",
      title: ".section-title",
      lead: [".section-head .eyebrow", ".section-intro"],
      frame: ".cert-row",
      items: ".cert-row"
    },
    {
      key: "contact", sel: "#contact",
      title: ".contact-title",
      lead: [".contact .eyebrow", ".contact-note"],
      items: [".contact-actions", ".social-links"]
    }
  ];
  var CONFIG = {};
  SECTIONS.forEach(function (config) { CONFIG[config.key] = config; });

  var CURSOR_COLORS = ["#c9f94d", "#e6f2d6", "#a7d92f", "#9aa99d", "#e6f2d6"];

  /* the inline failsafe in index.html calls this if anything here stalls */
  window.__zbIntroAbort = function () {
    killed = true;
    builds.slice().forEach(function (b) { finishBuild(b); });
    unbuild();
  };

  /* -------------------------------------------------------- build object */
  function makeBuild(section, scale, watchdogMs) {
    var b = {
      section: section,
      scale: scale || 1,
      timers: [],
      saved: [],
      parts: [],
      reveal: [],
      keep: [],
      overlay: null,
      cursors: [],
      orbitRaf: null,
      finished: false,
      watchdog: window.setTimeout(function () { finishBuild(b); }, watchdogMs)
    };
    builds.push(b);
    updateSkip();
    return b;
  }

  function later(b, fn, ms) {
    b.timers.push(window.setTimeout(function () {
      if (b.finished) return;
      try { fn(); } catch (error) { finishBuild(b); }
    }, Math.round(ms * b.scale)));
  }

  function touch(b, el) {
    for (var i = 0; i < b.saved.length; i++) if (b.saved[i][0] === el) return el;
    b.saved.push([el, el.getAttribute("style") || ""]);
    if (el.classList.contains("reveal")) b.reveal.push(el);
    return el;
  }

  function prep(b, el, y, scale) {
    touch(b, el);
    el.style.transition = "none";
    el.style.opacity = "0";
    el.style.transform = "translate3d(0," + (y || 0) + "px,0)" +
      (scale && scale !== 1 ? " scale(" + scale + ")" : "");
    if (el.classList.contains("card")) {
      /* project cards run a CSS entry animation of their own; stop it so the
         inline state wins, and neutralise it again on cleanup */
      el.style.animation = "none";
      if (b.keep.indexOf(el) === -1) b.keep.push(el);
    }
  }

  function play(b, el, delay, duration) {
    touch(b, el);
    el.style.transition = "opacity " + duration + "ms " + EASE + " " + (delay || 0) + "ms, transform " +
      duration + "ms " + EASE + " " + (delay || 0) + "ms";
    el.style.opacity = "1";
    el.style.transform = "translate3d(0,0,0)";
  }

  function fadeOut(b, el, delay, duration) {
    touch(b, el);
    el.style.transition = "opacity " + duration + "ms linear " + (delay || 0) + "ms";
    el.style.opacity = "0";
  }

  /* -------------------------------------------------------------- overlay */
  /* anchored to the document, so drawn frames and cursors scroll with the
     content they are working on */
  function overlayFor(b) {
    if (b.overlay) return b.overlay;
    var layer = document.createElement("div");
    layer.className = "zb-layer";
    layer.setAttribute("aria-hidden", "true");
    document.body.appendChild(layer);
    b.overlay = layer;
    return layer;
  }

  function makeCursor(b, color) {
    var el = document.createElement("div");
    el.className = "zb-cursor";
    el.style.color = color;
    el.innerHTML =
      '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">' +
      '<path d="M5 2.6 5 18.7 9.5 14.5 12.5 21.4 15.4 20.1 12.5 13.4 19.1 13.2Z" ' +
      'fill="currentColor" stroke="rgba(6,10,7,.9)" stroke-width="1.2" stroke-linejoin="round"/></svg>' +
      '<span class="zb-click"></span>';
    overlayFor(b).appendChild(el);
    b.cursors.push(el);
    return el;
  }

  function moveTo(b, el, x, y, ms) {
    el.style.transition = "transform " + Math.round(ms * b.scale) + "ms cubic-bezier(.45,.05,.15,1), opacity 300ms linear";
    el.style.transform = "translate3d(" + Math.round(x) + "px," + Math.round(y) + "px,0)";
  }

  function clickAt(el) {
    var ring = el.querySelector(".zb-click");
    if (!ring) return;
    ring.style.animation = "none";
    void ring.offsetWidth;
    ring.style.animation = "zb-ring 520ms ease-out";
  }

  /* document-space box for a rect measured in the viewport */
  function docRect(rect) {
    return {
      left: rect.left + window.pageXOffset,
      top: rect.top + window.pageYOffset,
      width: rect.width,
      height: rect.height
    };
  }

  function drawFrame(b, rect, edgeMs, fadeAt) {
    var box = document.createElement("div");
    box.className = "zb-frame";
    box.style.left = rect.left + "px";
    box.style.top = rect.top + "px";
    box.style.width = rect.width + "px";
    box.style.height = rect.height + "px";
    overlayFor(b).appendChild(box);

    ["top", "right", "bottom", "left"].forEach(function (side, i) {
      var edge = document.createElement("i");
      edge.className = "zb-edge " + side;
      box.appendChild(edge);
      later(b, function () {
        edge.style.transition = "transform " + edgeMs + "ms linear";
        edge.style.transform = side === "top" || side === "bottom" ? "scaleX(1)" : "scaleY(1)";
      }, i * edgeMs);
    });

    if (fadeAt !== null && fadeAt !== undefined) {
      later(b, function () { fadeOut(b, box, 0, 300); }, fadeAt);
    }
    return box;
  }

  /* --------------------------------------------------------------- typing */
  function splitText(b, el) {
    var parts = [];
    (function walk(parent) {
      [].slice.call(parent.childNodes).forEach(function (node) {
        if (node.nodeType === 3 && node.nodeValue && node.nodeValue.trim()) {
          var spans = [];
          var fragment = document.createDocumentFragment();
          for (var i = 0; i < node.nodeValue.length; i++) {
            var span = document.createElement("span");
            span.className = "zb-ch";
            span.textContent = node.nodeValue.charAt(i);
            fragment.appendChild(span);
            spans.push(span);
          }
          var part = { node: node, parent: parent, next: node.nextSibling, spans: spans };
          parent.replaceChild(fragment, node);
          b.parts.push(part);
          parts.push(part);
        } else if (node.nodeType === 1) {
          walk(node);
        }
      });
    })(el);
    return parts;
  }

  function typeParts(parts, step) {
    var count = 0;
    parts.forEach(function (part) {
      part.spans.forEach(function (span) {
        span.style.transition = "opacity 90ms linear " + Math.round(count * step) + "ms";
        span.style.opacity = "1";
        count += 1;
      });
      count += 2;
    });
    return count * step + 120;
  }

  /* --------------------------------------------------------------- finish */
  function finishBuild(b) {
    if (b.finished) return;
    b.finished = true;

    b.timers.forEach(function (id) { window.clearTimeout(id); });
    b.timers.length = 0;
    if (b.watchdog) window.clearTimeout(b.watchdog);

    b.parts.forEach(function (part) {
      part.spans.forEach(function (span) {
        if (span.parentNode) span.parentNode.removeChild(span);
      });
      var next = part.next && part.next.parentNode === part.parent ? part.next : null;
      part.parent.insertBefore(part.node, next);
    });
    b.parts.length = 0;

    b.saved.forEach(function (entry) {
      if (entry[1]) entry[0].setAttribute("style", entry[1]);
      else entry[0].removeAttribute("style");
    });
    b.saved.length = 0;

    b.keep.forEach(function (el) {
      el.style.animation = "none";
      el.style.opacity = "1";
    });
    b.keep.length = 0;

    b.reveal.forEach(function (el) { el.classList.add("is-visible"); });
    b.reveal.length = 0;

    if (b.overlay && b.overlay.parentNode) b.overlay.parentNode.removeChild(b.overlay);
    b.overlay = null;
    b.cursors.length = 0;
    if (b.orbitRaf) { window.cancelAnimationFrame(b.orbitRaf); b.orbitRaf = null; }

    var index = builds.indexOf(b);
    if (index !== -1) builds.splice(index, 1);
    updateSkip();
  }

  /* ---------------------------------------------------------- skip button */
  function showSkip() {
    if (skipHideTimer) { window.clearTimeout(skipHideTimer); skipHideTimer = null; }
    if (skipButton) return;
    skipButton = document.createElement("button");
    skipButton.type = "button";
    skipButton.className = "zb-skip";
    skipButton.textContent = "Skip";
    skipButton.setAttribute("aria-label", "Skip the intro animation");
    skipButton.addEventListener("click", killAll);
    document.body.appendChild(skipButton);
  }

  function hideSkip() {
    if (!skipButton) return;
    var button = skipButton;
    skipButton = null;
    button.removeEventListener("click", killAll);
    if (button.parentNode) button.parentNode.removeChild(button);
  }

  function updateSkip() {
    if (killed) { hideSkip(); return; }
    if (builds.length) {
      showSkip();
      return;
    }
    if (skipHideTimer) window.clearTimeout(skipHideTimer);
    skipHideTimer = window.setTimeout(function () { skipHideTimer = null; hideSkip(); }, 900);
  }

  function killAll() {
    if (killed) return;
    killed = true;
    if (observer) observer.disconnect();
    builds.slice().forEach(function (b) { finishBuild(b); });
    hideSkip();
    window.removeEventListener("pointermove", onPointer, true);
    window.removeEventListener("pointerdown", onPointer, true);
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onResize);
    window.removeEventListener("keydown", onKey);
    document.removeEventListener("visibilitychange", onVisibility);
  }

  /* --------------------------------------------------------------- events */
  function onPointer(event) { pointer = { x: event.clientX, y: event.clientY }; }

  function onKey(event) { if (event.key === "Escape") killAll(); }

  function onVisibility() { if (document.hidden) killAll(); }

  function onResize() {
    if (Math.abs(window.innerWidth - startWidth) > 40) killAll();
  }

  /* gather point: the visitor's pointer, else the middle / bottom centre */
  function gatherPoint() {
    var point = (!coarse && pointer)
      ? { x: pointer.x, y: pointer.y }
      : { x: window.innerWidth / 2, y: window.innerHeight * (coarse ? 0.86 : 0.5) };
    return { x: point.x + window.pageXOffset, y: point.y + window.pageYOffset };
  }

  function converge(b, delay, fadeDelay) {
    later(b, function () {
      var point = gatherPoint();
      var radius = coarse ? 30 : 46;
      var step = 360 / Math.max(b.cursors.length, 1);
      b.cursors.forEach(function (el, i) {
        var angle = (-90 + i * step) * Math.PI / 180;
        moveTo(b, el, point.x + Math.cos(angle) * radius, point.y + Math.sin(angle) * radius, 620);
      });
    }, delay);

    later(b, function () {
      b.cursors.forEach(function (el, i) {
        later(b, function () { el.classList.add("is-gone"); }, i * 45);
      });
    }, fadeDelay);
  }

  /* the hero ends with the cursors circling the portrait: fly to the ring,
     two turns on a slightly tilted ellipse, then fade out together */
  function arcLengths(rx, ry) {
    var steps = 240, table = [0], total = 0, px = rx, py = 0;
    for (var i = 1; i <= steps; i++) {
      var a = (i / steps) * Math.PI * 2;
      var x = Math.cos(a) * rx, y = Math.sin(a) * ry;
      total += Math.sqrt((x - px) * (x - px) + (y - py) * (y - py));
      table.push(total);
      px = x; py = y;
    }
    return { table: table, total: total, steps: steps };
  }

  function angleAtArc(arc, fraction) {
    var target = ((fraction % 1) + 1) % 1 * arc.total;
    var lo = 0, hi = arc.steps;
    while (lo < hi) {
      var mid = (lo + hi) >> 1;
      if (arc.table[mid] < target) lo = mid + 1; else hi = mid;
    }
    var i = Math.max(lo, 1);
    var span = arc.table[i] - arc.table[i - 1] || 1;
    var f = (target - arc.table[i - 1]) / span;
    return ((i - 1 + f) / arc.steps) * Math.PI * 2;
  }

  function orbitPortrait(b, startDelay, turns, duration) {
    var fly = 700;
    var head = -10;                       /* centre the 20px glyph on its point */

    later(b, function () {
      if (!portrait) return;
      var rect = docRect(portrait.getBoundingClientRect());
      var cx = rect.left + rect.width / 2;
      var cy = rect.top + rect.height / 2;
      /* a ring just outside the portrait, scaled down if the screen is too
         small for it, so it never runs off the edge or over the name */
      var rx = rect.width / 2 + 24;
      var ry = rect.height / 2 + 6;
      var roomX = Math.min(cx - 12, window.innerWidth - cx - 12);
      var roomY = Math.min(cy - 8, window.innerHeight - cy - 8);
      var k = Math.min(1, roomX / rx, roomY / ry);
      rx *= k; ry *= k;
      var tilt = -0.21;                   /* about -12deg, so it reads as an orbit */
      var cosT = Math.cos(tilt), sinT = Math.sin(tilt);
      var n = Math.max(b.cursors.length, 1);
      var arc = arcLengths(rx, ry);

      /* even spacing by distance travelled, not by raw angle, so the ring
         looks evenly spread on a flattened ellipse */
      function pointAt(i, p) {
        var angle = angleAtArc(arc, (i / n + p * turns) % 1);
        var ox = Math.cos(angle) * rx;
        var oy = Math.sin(angle) * ry;
        return { x: cx + ox * cosT - oy * sinT, y: cy + ox * sinT + oy * cosT };
      }

      b.cursors.forEach(function (el, i) {
        var start = pointAt(i, 0);
        moveTo(b, el, start.x + head, start.y + head, fly);
      });

      later(b, function () {
        var startedAt = null;
        b.cursors.forEach(function (el) { el.style.transition = "none"; });
        function frame(now) {
          if (b.finished) return;
          if (startedAt === null) startedAt = now;
          var p = Math.min((now - startedAt) / duration, 1);
          b.cursors.forEach(function (el, i) {
            var q = pointAt(i, p);
            el.style.transform = "translate3d(" + Math.round(q.x + head) + "px," +
              Math.round(q.y + head) + "px,0)";
          });
          b.orbitRaf = p < 1 ? window.requestAnimationFrame(frame) : null;
        }
        b.orbitRaf = window.requestAnimationFrame(frame);
      }, fly);
    }, startDelay);

    later(b, function () {
      if (b.orbitRaf) { window.cancelAnimationFrame(b.orbitRaf); b.orbitRaf = null; }
      b.cursors.forEach(function (el) {
        el.style.transition = "opacity 350ms linear";
        el.classList.add("is-gone");
      });
    }, startDelay + fly + duration);

    later(b, function () { finishBuild(b); }, startDelay + fly + duration + 380);
  }

  /* ------------------------------------------------------------ hero build */
  function buildHero() {
    var b = makeBuild(hero, HERO_SCALE, HERO_WATCHDOG);
    var scrollX = window.pageXOffset;
    var scrollY = window.pageYOffset;
    var panelRect = docRect(panel.getBoundingClientRect());
    var stageRect = docRect((stage || panel).getBoundingClientRect());
    var listRect = indexList.getBoundingClientRect();
    var titleRect = docRect(heroTitle.getBoundingClientRect());
    var panelInView = panel.getBoundingClientRect().top < window.innerHeight - 220;
    var rowsInView = listRect.top < window.innerHeight - 40;
    var viewportW = window.innerWidth;
    var viewportH = window.innerHeight;

    var copyItems = [].slice.call(hero.querySelectorAll(".hero-copy > .reveal"))
      .filter(function (el) { return el.getBoundingClientRect().top < viewportH; });

    var heroParts = splitText(b, heroTitle);
    prep(b, heroTitle, 0);
    prep(b, panel, 0);
    if (portrait) prep(b, portrait, 0, 0.88);
    [].slice.call(panel.querySelectorAll(".panel-top, .panel-stage, .index-list li, .panel-note"))
      .forEach(function (el) {
        if (el.classList.contains("panel-stage")) prep(b, el, 0, 0.97);
        else prep(b, el, 10);
      });
    copyItems.forEach(function (el) { prep(b, el, 14); });
    touch(b, panel);
    panel.style.pointerEvents = "none";

    CURSOR_COLORS.forEach(function (color, i) {
      var el = makeCursor(b, color);
      el.style.transform = "translate3d(" + Math.round(viewportW * (0.18 + i * 0.16) + scrollX) + "px," +
        Math.round(viewportH * (0.62 + (i % 2) * 0.1) + scrollY) + "px,0)";
      later(b, function () { el.classList.add("is-on"); }, 60 + i * 90);
    });

    /* 1. one cursor draws the panel outline */
    later(b, function () {
      moveTo(b, b.cursors[0], panelRect.left - 6, panelRect.top - 6, 900);
    }, 500);

    if (panelInView) {
      later(b, function () { drawFrame(b, panelRect, 300, 1500); }, 1250);
      later(b, function () { play(b, panel, 0, 480); }, 2200);

      /* 2. the preview image is placed */
      later(b, function () {
        moveTo(b, b.cursors[2], stageRect.left + stageRect.width / 2 - 40,
          stageRect.top + stageRect.height / 2 - 20, 700);
      }, 2350);

      later(b, function () { drawFrame(b, stageRect, 240, 1400); }, 2450);
      later(b, function () { clickAt(b.cursors[2]); }, 2900);

      later(b, function () {
        play(b, stage, 0, 520);
        var top = panel.querySelector(".panel-top");
        if (top) play(b, top, 60, 460);
      }, 3000);

      /* 3. the project index pops in */
      var rows = [].slice.call(indexList.children);
      if (rowsInView) {
        later(b, function () {
          rows.forEach(function (row, i) {
            play(b, row, i * 110, 360);
            if (i % 3 === 1) {
              var rect = docRect(row.getBoundingClientRect());
              moveTo(b, b.cursors[3], rect.left + 60, rect.top + 8, 380);
            }
          });
        }, 3250);
      } else {
        later(b, function () {
          rows.forEach(function (row) { play(b, row, 0, 340); });
        }, 3100);
      }

      later(b, function () {
        var note = panel.querySelector(".panel-note");
        if (note) play(b, note, 0, 440);
      }, 4300);
    } else {
      later(b, function () {
        play(b, panel, 0, 320);
        [].slice.call(panel.querySelectorAll(".panel-top, .panel-stage, .index-list li, .panel-note"))
          .forEach(function (el) { play(b, el, 80, 440); });
      }, 2200);
    }

    /* 4. the portrait is placed, then the heading is typed */
    if (portrait) {
      var portraitRect = docRect(portrait.getBoundingClientRect());
      later(b, function () {
        moveTo(b, b.cursors[1], portraitRect.left + portraitRect.width / 2 - 26,
          portraitRect.top + portraitRect.height / 2 + 6, 800);
      }, 1300);

      later(b, function () {
        clickAt(b.cursors[1]);
        play(b, portrait, 0, 520);
      }, 1900);
    }

    later(b, function () {
      moveTo(b, b.cursors[1], titleRect.left + titleRect.width * 0.3,
        titleRect.top + titleRect.height / 2, 700);
    }, 4450);

    later(b, function () {
      heroTitle.style.opacity = "1";
      var typing = typeParts(heroParts, 48);
      later(b, function () { clickAt(b.cursors[1]); }, typing);
    }, 4700);

    /* 5. the copy fills in */
    later(b, function () {
      copyItems.forEach(function (el, i) { play(b, el, i * 160, 520); });
    }, 6250);

    /* 6. the cursors circle the portrait, then leave */
    orbitPortrait(b, 6900, 2, 1800);
  }

  /* --------------------------------------------------------- section build */
  function buildSection(section) {
    var config = CONFIG[section.dataset.zbBuild];
    if (!config) return;

    var b = makeBuild(section, 1, SECTION_WATCHDOG);
    var title = config.title ? section.querySelector(config.title) : null;
    var frameEl = config.frame ? section.querySelector(config.frame) : null;
    var items = config.items ? [].slice.call(section.querySelectorAll(config.items)) : [];
    var lead = [];
    (config.lead || []).forEach(function (selector) {
      [].slice.call(section.querySelectorAll(selector)).forEach(function (el) { lead.push(el); });
    });
    if (config.tail) {
      [].slice.call(section.querySelectorAll(config.tail)).forEach(function (el) { lead.push(el); });
    }

    /* hide the parts before the section is actually on screen */
    var parts = null;
    if (title) {
      parts = splitText(b, title);
      prep(b, title, 0);
    }
    lead.forEach(function (el) { prep(b, el, 14); });
    items.forEach(function (el) { prep(b, el, 16); });

    var rect = section.getBoundingClientRect();
    var startY = Math.min(Math.max(rect.top + 90, 90), window.innerHeight - 90) + window.pageYOffset;
    var leftX = window.pageXOffset + window.innerWidth * 0.1;
    var rightX = window.pageXOffset + window.innerWidth * 0.9;

    var a = makeCursor(b, CURSOR_COLORS[0]);
    var c = makeCursor(b, CURSOR_COLORS[1]);
    a.style.transform = "translate3d(" + Math.round(leftX) + "px," + Math.round(startY) + "px,0)";
    c.style.transform = "translate3d(" + Math.round(rightX) + "px," + Math.round(startY + 40) + "px,0)";
    later(b, function () { a.classList.add("is-on"); }, 60);
    later(b, function () { c.classList.add("is-on"); }, 200);

    /* a cursor draws a frame around the first thing that gets placed */
    if (frameEl) {
      var frameRect = docRect(frameEl.getBoundingClientRect());
      later(b, function () {
        moveTo(b, c, frameRect.left + frameRect.width * 0.5, frameRect.top - 6, 620);
      }, 200);
      later(b, function () { drawFrame(b, frameRect, 200, 1500); }, 450);
    }

    /* the heading is typed */
    if (title && parts && parts.length) {
      var titleRect = docRect(title.getBoundingClientRect());
      later(b, function () {
        moveTo(b, a, titleRect.left + Math.min(titleRect.width * 0.3, 220), titleRect.top + 18, 620);
      }, 250);

      later(b, function () {
        title.style.opacity = "1";
        var typing = typeParts(parts, 30);
        later(b, function () { clickAt(a); }, typing);
      }, 900);
    }

    /* the supporting copy */
    if (lead.length) {
      later(b, function () {
        lead.forEach(function (el, i) { play(b, el, i * 110, 480); });
      }, 1150);
    }

    /* the cards and rows */
    if (items.length) {
      later(b, function () {
        items.forEach(function (el, i) {
          play(b, el, i * 80, 380);
          if (i % 2 === 0 && i < 8) {
            var box = docRect(el.getBoundingClientRect());
            moveTo(b, c, box.left + Math.min(box.width * 0.5, 220), box.top + 24, 380);
          }
        });
      }, 1450);
    }

    converge(b, 2900, 3400);
    later(b, function () { finishBuild(b); }, 3950);
  }

  /* --------------------------------------------------------------- scroll */
  var lastY = window.scrollY;
  var lastT = performance.now();
  var velocity = 0;
  var startWidth = window.innerWidth;

  function isFastScroll() {
    if (performance.now() - lastT > 220) return false;
    return velocity > FAST_SCROLL;
  }

  function onScroll() {
    var y = window.scrollY;
    var t = performance.now();
    var dt = t - lastT;
    if (dt > 0) {
      var v = Math.abs(y - lastY) / dt * 1000;
      velocity = velocity * 0.55 + v * 0.45;
    }
    lastY = y;
    lastT = t;

    for (var i = builds.length - 1; i >= 0; i--) {
      var b = builds[i];
      /* the hero owns the first screen: once the visitor scrolls away, stop */
      if (b.section === hero) {
        if (y > 90) finishBuild(b);
        continue;
      }
      if (b.section.getBoundingClientRect().bottom < -40) finishBuild(b);
    }
  }

  /* ---------------------------------------------------------- the observer */
  var observer = null;

  function collect(section, config) {
    var elements = [];
    [config.title].concat(config.lead || [], config.tail || []).forEach(function (selector) {
      if (!selector) return;
      [].slice.call(section.querySelectorAll(selector)).forEach(function (el) { elements.push(el); });
    });
    if (config.items) {
      [].slice.call(section.querySelectorAll(config.items)).forEach(function (el) { elements.push(el); });
    }
    return elements;
  }

  function finishSectionNow(section, config) {
    collect(section, config).forEach(function (el) {
      el.classList.add("is-visible");
      if (el.classList.contains("card")) {
        el.style.animation = "none";
        el.style.opacity = "1";
      }
    });
  }

  function startSection(section, config) {
    if (killed) return;
    var rect = section.getBoundingClientRect();
    /* already well on screen (jump, restored scroll) or a fast flick: show it
       finished rather than build behind the visitor */
    if (isFastScroll() || rect.top < window.innerHeight * 0.35) {
      finishSectionNow(section, config);
      return;
    }
    buildSection(section);
  }

  if ("IntersectionObserver" in window) {
    observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        var config = CONFIG[entry.target.dataset.zbBuild];
        if (config) startSection(entry.target, config);
      });
    }, { threshold: 0, rootMargin: "0px 0px -60px 0px" });

    SECTIONS.forEach(function (config) {
      var section = document.querySelector(config.sel);
      if (!section) return;
      section.dataset.zbBuild = config.key;
      observer.observe(section);
    });
  }

  window.addEventListener("pointermove", onPointer, true);
  window.addEventListener("pointerdown", onPointer, true);
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onResize);
  window.addEventListener("keydown", onKey);
  document.addEventListener("visibilitychange", onVisibility);

  function disarm() {
    if (window.__zbIntroFailsafe) {
      window.clearTimeout(window.__zbIntroFailsafe);
      window.__zbIntroFailsafe = null;
    }
  }

  /* a reload always starts at the top and plays, whatever scroll position or
     section hash the browser carried over; a fresh visit keeps its anchor */
  var reloaded = false;
  try { reloaded = (performance.getEntriesByType("navigation")[0] || {}).type === "reload"; } catch (error) {}
  if (reloaded || (window.scrollY > 4 && !location.hash)) {
    window.scrollTo(0, 0);
  }

  /* the hero builds now unless the page opened scrolled or in a hidden tab */
  if (window.scrollY > 4 || (location.hash && location.hash !== "#top" && !reloaded) || document.hidden) {
    unbuild();
    disarm();
  } else {
    var started = false;
    var begin = function () {
      if (started || killed) return;
      started = true;
      unbuild();
      disarm();
      try {
        buildHero();
      } catch (error) {
        unbuild();
      }
    };
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(begin);
      window.setTimeout(begin, 400);
    } else {
      begin();
    }
  }
})();
