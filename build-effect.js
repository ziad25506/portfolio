/* ==========================================================================
   First-visit "build" intro for the hero.

   A handful of cursor pointers appear to draw the panel, type the heading,
   place the preview image and pop the project index in. At the end they gather
   around the visitor's cursor and fade out, leaving the page exactly as it is.

   Safety:
   - The page is complete without this file. Hiding rules only apply while
     <html> has .zb-build (set by the inline script in index.html).
   - index.html removes that class on a 3s failsafe if this file never runs,
     and sets window.__zbIntroFailed so a late arrival does nothing.
   - A 9.6s watchdog here reveals everything no matter where the timeline is.
   - Scroll, a real viewport change, Escape, tab hide and Skip all end it at once.
   - Runs at most once per session (sessionStorage, set by the inline script)
     and never at all under prefers-reduced-motion.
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
  var title = document.querySelector(".hero-title");
  var portrait = document.querySelector(".hero-portrait");

  if (reduce || !hero || !panel || !title || !indexList || window.scrollY > 4) {
    root.className = (root.className || "").replace(/\bzb-build\b/g, " ").replace(/\s+/g, " ").trim();
    return;
  }

  var EASE = "cubic-bezier(.19,1,.22,1)";
  var SCALE = 1.12;                    // stretches the whole timeline
  var WATCHDOG = 9600;

  var timers = [];
  var saved = [];
  var parts = [];                      // typed characters, for the cleanup
  var cursors = [];
  var overlay = null;
  var skipButton = null;
  var finished = false;
  var started = false;
  var watchdog = null;
  var pointer = null;                  // last known visitor pointer
  var coarse = !!(window.matchMedia && window.matchMedia("(hover: none)").matches);
  var startWidth = window.innerWidth;

  var copyItems = [].slice.call(hero.querySelectorAll(".hero-copy > .reveal"))
    .filter(function (el) { return el.getBoundingClientRect().top < window.innerHeight; });

  /* ------------------------------------------------------------- utilities */
  function touch(el) {
    for (var i = 0; i < saved.length; i++) if (saved[i][0] === el) return el;
    saved.push([el, el.getAttribute("style") || ""]);
    return el;
  }

  function later(fn, ms) {
    timers.push(window.setTimeout(function () {
      if (finished) return;
      try { fn(); } catch (error) { finish(); }
    }, Math.round(ms * SCALE)));
  }

  function prep(el, y, scale) {
    touch(el);
    el.style.transition = "none";
    el.style.opacity = "0";
    el.style.transform = "translate3d(0," + y + "px,0)" + (scale && scale !== 1 ? " scale(" + scale + ")" : "");
  }

  function play(el, delay, duration) {
    touch(el);
    el.style.transition = "opacity " + duration + "ms " + EASE + " " + delay + "ms, transform " +
      duration + "ms " + EASE + " " + delay + "ms";
    el.style.opacity = "1";
    el.style.transform = "translate3d(0,0,0)";
  }

  function fadeOut(el, delay, duration) {
    touch(el);
    el.style.transition = "opacity " + duration + "ms linear " + delay + "ms";
    el.style.opacity = "0";
  }

  /* ------------------------------------------------------------ the title */
  function splitTitle() {
    var lines = [].slice.call(title.querySelectorAll(".line > span"));
    lines.forEach(function (line) {
      [].slice.call(line.childNodes).forEach(function (node) {
        if (node.nodeType === 3 && node.nodeValue) splitTextNode(node, line);
        else if (node.nodeType === 1) {
          [].slice.call(node.childNodes).forEach(function (inner) {
            if (inner.nodeType === 3 && inner.nodeValue) splitTextNode(inner, node);
          });
        }
      });
    });
  }

  function splitTextNode(node, parent) {
    var text = node.nodeValue;
    var spans = [];
    var fragment = document.createDocumentFragment();
    for (var i = 0; i < text.length; i++) {
      var span = document.createElement("span");
      span.className = "zb-ch";
      span.textContent = text.charAt(i);
      fragment.appendChild(span);
      spans.push(span);
    }
    parts.push({ node: node, parent: parent, next: node.nextSibling, spans: spans });
    parent.replaceChild(fragment, node);
  }

  function typeTitle() {
    var step = 0;
    var chars = 0;
    parts.forEach(function (part) {
      part.spans.forEach(function (span) {
        span.style.transition = "opacity 90ms linear " + Math.round(chars * 26) + "ms";
        span.style.opacity = "1";
        chars += 1;
      });
      step = chars;
      chars += 2;                      // a beat between the two lines
    });
    return step * 26 + 140;
  }

  /* --------------------------------------------------------- drawn frames */
  function drawFrame(rect, edgeMs, fadeAt) {
    var box = document.createElement("div");
    box.className = "zb-frame";
    box.style.left = rect.left + "px";
    box.style.top = rect.top + "px";
    box.style.width = rect.width + "px";
    box.style.height = rect.height + "px";
    overlay.appendChild(box);

    ["top", "right", "bottom", "left"].forEach(function (side, i) {
      var edge = document.createElement("i");
      edge.className = "zb-edge " + side;
      box.appendChild(edge);
      later(function () {
        edge.style.transition = "transform " + edgeMs + "ms linear";
        edge.style.transform = side === "top" || side === "bottom" ? "scaleX(1)" : "scaleY(1)";
      }, i * edgeMs);
    });

    if (fadeAt !== null && fadeAt !== undefined) {
      later(function () { fadeOut(box, 0, 300); }, fadeAt);
    }
    return box;
  }

  /* -------------------------------------------------------------- cursors */
  var CURSOR_COLORS = ["#c9f94d", "#e6f2d6", "#a7d92f", "#9aa99d", "#e6f2d6"];

  function makeCursor(color) {
    var el = document.createElement("div");
    el.className = "zb-cursor";
    el.style.color = color;
    el.innerHTML =
      '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">' +
      '<path d="M5 2.6 5 18.7 9.5 14.5 12.5 21.4 15.4 20.1 12.5 13.4 19.1 13.2Z" ' +
      'fill="currentColor" stroke="rgba(6,10,7,.9)" stroke-width="1.2" stroke-linejoin="round"/></svg>' +
      '<span class="zb-click"></span>';
    overlay.appendChild(el);
    return el;
  }

  function moveTo(el, x, y, ms) {
    el.style.transition = "transform " + Math.round(ms * SCALE) + "ms cubic-bezier(.45,.05,.15,1), opacity 300ms linear";
    el.style.transform = "translate3d(" + Math.round(x) + "px," + Math.round(y) + "px,0)";
  }

  function clickAt(el) {
    var ring = el.querySelector(".zb-click");
    if (!ring) return;
    ring.style.animation = "none";
    void ring.offsetWidth;
    ring.style.animation = "zb-ring 520ms ease-out";
  }

  function mid(rect) {
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  }

  /* --------------------------------------------------------------- events */
  function onPointer(event) {
    pointer = { x: event.clientX, y: event.clientY };
  }

  function onScroll() {
    if (window.scrollY > 4) finish();
  }

  function onResize() {
    /* phones fire resize when the browser chrome collapses; only a real
       viewport change (rotation, desktop resize) should end the intro */
    if (Math.abs(window.innerWidth - startWidth) > 40) finish();
  }

  function onKey(event) {
    if (event.key === "Escape") finish();
  }

  function onVisibility() {
    if (document.hidden) finish();
  }

  /* -------------------------------------------------------------- cleanup */
  function finish() {
    if (finished) return;
    finished = true;

    timers.forEach(function (id) { window.clearTimeout(id); });
    timers.length = 0;
    if (watchdog) window.clearTimeout(watchdog);
    if (window.__zbIntroFailsafe) window.clearTimeout(window.__zbIntroFailsafe);

    window.removeEventListener("pointermove", onPointer, true);
    window.removeEventListener("pointerdown", onPointer, true);
    window.removeEventListener("scroll", onScroll, true);
    window.removeEventListener("resize", onResize);
    window.removeEventListener("keydown", onKey);
    document.removeEventListener("visibilitychange", onVisibility);

    parts.forEach(function (part) {
      part.spans.forEach(function (span) {
        if (span.parentNode) span.parentNode.removeChild(span);
      });
      var next = part.next && part.next.parentNode === part.parent ? part.next : null;
      part.parent.insertBefore(part.node, next);
    });
    parts.length = 0;

    saved.forEach(function (entry) {
      if (entry[1]) entry[0].setAttribute("style", entry[1]);
      else entry[0].removeAttribute("style");
    });
    saved.length = 0;

    if (overlay && overlay.parentNode) overlay.parentNode.removeChild(overlay);
    if (skipButton && skipButton.parentNode) skipButton.parentNode.removeChild(skipButton);
    overlay = null;
    skipButton = null;

    copyItems.forEach(function (el) { el.classList.add("is-visible"); });
    root.className = (root.className || "").replace(/\bzb-build\b/g, " ").replace(/\s+/g, " ").trim();
  }

  window.__zbIntroAbort = finish;

  /* ------------------------------------------------------------ the intro */
  function begin() {
    if (started || finished) return;
    started = true;

    var panelRect = panel.getBoundingClientRect();
    var stageRect = stage ? stage.getBoundingClientRect() : panelRect;
    var listRect = indexList.getBoundingClientRect();
    var titleRect = title.getBoundingClientRect();
    var panelInView = panelRect.top < window.innerHeight - 220;
    var rowsInView = listRect.top < window.innerHeight - 40;
    var viewportW = window.innerWidth;
    var viewportH = window.innerHeight;

    overlay = document.createElement("div");
    overlay.className = "zb-layer";
    overlay.setAttribute("aria-hidden", "true");
    document.body.appendChild(overlay);

    CURSOR_COLORS.forEach(function (color, i) {
      var el = makeCursor(color);
      el.style.transform = "translate3d(" + Math.round(viewportW * (0.18 + i * 0.16)) + "px," +
        Math.round(viewportH * (0.62 + (i % 2) * 0.1)) + "px,0)";
      cursors.push(el);
      later(function () { el.classList.add("is-on"); }, 40 + i * 70);
    });

    skipButton = document.createElement("button");
    skipButton.type = "button";
    skipButton.className = "zb-skip";
    skipButton.textContent = "Skip";
    skipButton.setAttribute("aria-label", "Skip the intro animation");
    skipButton.addEventListener("click", finish);
    document.body.appendChild(skipButton);

    splitTitle();
    prep(title, 0);
    prep(panel, 0);

    /* --- 1. cursors arrive, one draws the panel outline ------------------ */
    later(function () {
      moveTo(cursors[0], panelRect.left - 6, panelRect.top - 6, 620);
    }, 300);

    if (panelInView) {
      later(function () { drawFrame(panelRect, 200, 800); }, 720);
      later(function () { play(panel, 0, 360); }, 1530);

      /* --- 2. the preview image is placed ------------------------------ */
      later(function () {
        var point = mid(stageRect);
        moveTo(cursors[2], point.x - 40, point.y - 20, 560);
      }, 1650);

      later(function () { drawFrame(stageRect, 160, 640); }, 1750);

      later(function () { clickAt(cursors[2]); }, 2050);

      later(function () {
        play(stage, 0, 520);
        var top = panel.querySelector(".panel-top");
        if (top) play(top, 40, 420);
      }, 2150);

      /* --- 3. the project index pops in -------------------------------- */
      var rows = [].slice.call(indexList.children);
      if (rowsInView) {
        later(function () {
          rows.forEach(function (row, i) {
            play(row, i * 60, 340);
            if (i % 3 === 1) moveTo(cursors[3], row.getBoundingClientRect().left + 60,
              row.getBoundingClientRect().top + 8, 380);
          });
        }, 2450);
      } else {
        later(function () {
          rows.forEach(function (row) { play(row, 0, 300); });
        }, 2350);
      }

      later(function () {
        var note = panel.querySelector(".panel-note");
        if (note) play(note, 0, 400);
      }, 3250);
    } else {
      later(function () {
        play(panel, 0, 320);
        [].slice.call(panel.querySelectorAll(".panel-top, .panel-stage, .index-list li, .panel-note"))
          .forEach(function (el) { play(el, 60, 400); });
      }, 1450);
    }

    /* --- 4. the portrait is placed, then the heading is typed ----------- */
    if (portrait) {
      var portraitRect = portrait.getBoundingClientRect();
      later(function () {
        var point = mid(portraitRect);
        moveTo(cursors[1], point.x - 26, point.y + 6, 520);
      }, 950);

      later(function () {
        clickAt(cursors[1]);
        play(portrait, 0, 460);
      }, 1180);
    }

    later(function () {
      var point = mid(titleRect);
      moveTo(cursors[1], titleRect.left + titleRect.width * 0.3, point.y, 600);
    }, 1450);

    later(function () {
      title.style.opacity = "1";
      var typing = typeTitle();
      later(function () { clickAt(cursors[1]); }, typing);
    }, 1720);

    /* --- 5. the copy fills in ------------------------------------------- */
    later(function () {
      copyItems.forEach(function (el, i) { play(el, i * 90, 480); });
    }, 2950);

    /* --- 6. the cursors gather around the visitor and leave -------------- */
    later(function () {
      var centerX = viewportW / 2;
      var centerY = viewportH * 0.86;
      if (!coarse) {
        centerX = pointer ? pointer.x : viewportW * 0.5;
        centerY = pointer ? pointer.y : viewportH * 0.5;
      }
      var radius = coarse ? 30 : 46;
      cursors.forEach(function (el, i) {
        var angle = (-90 + i * 72) * Math.PI / 180;
        moveTo(el, centerX + Math.cos(angle) * radius, centerY + Math.sin(angle) * radius, 700);
      });
    }, 3800);

    later(function () {
      cursors.forEach(function (el, i) {
        later(function () { el.classList.add("is-gone"); }, i * 45);
      });
    }, 4600);

    later(finish, 5050);
  }

  /* prep before paint so nothing flashes, then wait a moment for the fonts */
  [].slice.call(panel.querySelectorAll(".panel-top, .panel-stage, .index-list li, .panel-note"))
    .forEach(function (el) {
      if (el.classList.contains("panel-stage")) prep(el, 0, 0.97);
      else prep(el, 10);
    });
  copyItems.forEach(function (el) { prep(el, 14); });
  if (portrait) prep(portrait, 0, 0.88);
  touch(panel);
  panel.style.pointerEvents = "none";

  window.addEventListener("pointermove", onPointer, true);
  window.addEventListener("pointerdown", onPointer, true);
  window.addEventListener("scroll", onScroll, true);
  window.addEventListener("resize", onResize);
  window.addEventListener("keydown", onKey);
  document.addEventListener("visibilitychange", onVisibility);

  if (window.__zbIntroFailsafe) window.clearTimeout(window.__zbIntroFailsafe);
  watchdog = window.setTimeout(finish, WATCHDOG);

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(begin);
    later(begin, 350);
  } else {
    begin();
  }
})();
