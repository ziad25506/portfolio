(() => {
  "use strict";

  const data = window.PORTFOLIO;
  if (!data) {
    console.error("Portfolio data was not found. Check that content.js loads before app.js.");
    return;
  }

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
  const pad = value => String(value).padStart(2, "0");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const make = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  };

  const projects = data.projects || [];

  /* ---------------------------------------------------------------- images */
  function addImage(parent, src, alt, className = "") {
    const image = make("img", className);
    image.src = src;
    image.alt = alt || "";
    image.loading = "lazy";
    image.decoding = "async";
    image.addEventListener("error", () => {
      image.remove();
      if (!parent.querySelector(".media-fallback")) {
        parent.append(make("div", "media-fallback", "Image unavailable"));
      }
    }, { once: true });
    parent.append(image);
    return image;
  }

  function addExternalLink(parent, url, label, className = "card-link") {
    if (!url) return;
    const link = make("a", className, label);
    link.href = url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    parent.append(link);
  }

  /* ------------------------------------------------------------ hero panel */
  const stageFrame = $("#stage-frame");
  const stageCaption = $("#stage-caption");
  const stageBadge = $("#stage-badge");
  const indexList = $("#hero-index");
  const heroPanel = $("#hero-panel");
  const stageImages = [];
  let activeIndex = 0;
  let autoplayTimer = null;
  let heroVisible = true;

  if (stageFrame && indexList) {
    projects.forEach((project, index) => {
      const image = make("img");
      image.alt = "";
      image.dataset.src = project.image;
      image.decoding = "async";
      image.addEventListener("error", () => {
        image.classList.remove("is-active");
      }, { once: true });
      stageFrame.append(image);
      stageImages.push(image);

      const item = make("li");
      const button = make("button", "index-item");
      button.type = "button";
      button.dataset.index = String(index);
      button.setAttribute("aria-label", `Preview ${project.title}`);
      button.append(make("span", "idx", pad(index + 1)));
      button.append(make("span", "name", project.title));
      button.append(make("span", "cat", project.category));
      button.addEventListener("mouseenter", () => selectProject(index, false));
      button.addEventListener("focus", () => selectProject(index, false));
      button.addEventListener("click", () => openProject(index));
      item.append(button);
      indexList.append(item);
    });

    selectProject(0, true);
    startAutoplay();
    preloadStageImages();

    if (heroPanel) {
      ["mouseenter", "pointerdown", "focusin"].forEach(type => {
        heroPanel.addEventListener(type, stopAutoplay, { passive: true });
      });
    }

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(entries => {
        heroVisible = entries[0].isIntersecting;
      }, { threshold: 0.15 }).observe($(".hero") || heroPanel);
    }
  }

  function stageReady(image) {
    return image.complete && image.naturalWidth > 0;
  }

  function activateStage(image) {
    stageImages.forEach(other => {
      other.classList.toggle("is-active", other === image);
    });
    if (stageFrame) stageFrame.classList.add("has-image");
  }

  function selectProject(index, load = true) {
    if (!stageImages[index]) return;
    activeIndex = index;
    const target = stageImages[index];
    if (!target.src) target.src = target.dataset.src;
    // Hold whatever is on screen until the incoming image is actually ready,
    // then swap. Never clear the panel in between.
    const tryActivate = () => {
      if (activeIndex !== index) return true;
      if (!stageReady(target)) return false;
      activateStage(target);
      return true;
    };
    if (!tryActivate()) {
      let settled = false;
      const finish = () => {
        settled = true;
        tryActivate();
      };
      target.addEventListener("load", finish);
      target.addEventListener("error", () => { settled = true; });
      if (typeof target.decode === "function") target.decode().then(finish).catch(() => {});
      const started = performance.now();
      const tick = () => {
        if (activeIndex !== index) return;
        if (stageReady(target)) {
          activateStage(target);
          return;
        }
        if (settled || performance.now() - started > 10000) return;
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
    const project = projects[index];
    if (stageCaption) stageCaption.textContent = project.imageCaption || project.title.toUpperCase();
    if (stageBadge) stageBadge.textContent = pad(index + 1);
    $$(".index-item", indexList).forEach((button, i) => {
      button.classList.toggle("is-active", i === index);
    });
  }

  function preloadStageImages() {
    const warm = () => {
      stageImages.forEach((image, index) => {
        if (image.src) return;
        const src = image.dataset.src;
        if (!src) return;
        const loader = new Image();
        loader.decoding = "async";
        loader.src = src;
        if (typeof loader.decode === "function") {
          loader.decode().then(() => {
            if (!image.src) image.src = src;
          }).catch(() => {
            if (!image.src) image.src = src;
          });
        } else {
          loader.addEventListener("load", () => {
            if (!image.src) image.src = src;
          }, { once: true });
        }
      });
    };
    if ("requestIdleCallback" in window) {
      window.requestIdleCallback(warm, { timeout: 2500 });
    } else {
      window.setTimeout(warm, 1200);
    }
  }

  function startAutoplay() {
    if (reduceMotion || projects.length < 2) return;
    stopAutoplay();
    autoplayTimer = window.setInterval(() => {
      if (!heroVisible || document.hidden) return;
      selectProject((activeIndex + 1) % projects.length, true);
    }, 4200);
  }

  function stopAutoplay() {
    if (autoplayTimer) window.clearInterval(autoplayTimer);
    autoplayTimer = null;
  }

  /* -------------------------------------------------------------- projects */
  const projectsRoot = $("#projects");

  function createCard(project, index) {
    const card = make("article", `card${project.featured ? " card--featured" : ""}`);
    card.style.setProperty("--d", `${Math.min(index * 0.06, 0.42)}s`);

    const inner = make("div", "card-inner");

    const media = make("button", "card-media");
    media.type = "button";
    media.setAttribute("aria-label", `Open ${project.title}`);
    const image = addImage(media, project.image, project.imageAlt, "card-img");
    if (image) {
      image.loading = index < 2 ? "eager" : "lazy";
    }
    const openBadge = make("span", "card-open", "↗");
    openBadge.setAttribute("aria-hidden", "true");
    media.append(openBadge);
    media.addEventListener("click", () => openProject(projects.indexOf(project)));

    const body = make("div", "card-body");
    const label = make("p", "card-label");
    label.append(make("span", "card-num", pad(projects.indexOf(project) + 1)));
    label.append(make("span", "", project.label || project.category));
    body.append(label);

    const title = make("h3", "card-title");
    const titleButton = make("button", "", project.title);
    titleButton.type = "button";
    titleButton.addEventListener("click", () => openProject(projects.indexOf(project)));
    title.append(titleButton);
    body.append(title);

    body.append(make("p", "card-desc", project.description));

    const tags = make("div", "card-tags");
    (project.tags || []).slice(0, 6).forEach(tag => tags.append(make("span", "tag", tag)));
    body.append(tags);

    const foot = make("div", "card-foot");
    const cta = make("button", "card-cta", "Open case ");
    const ctaArrow = make("span", "", "↗");
    ctaArrow.setAttribute("aria-hidden", "true");
    cta.append(ctaArrow);
    cta.type = "button";
    cta.addEventListener("click", () => openProject(projects.indexOf(project)));
    foot.append(cta);

    const links = make("div", "card-links");
    addExternalLink(links, project.liveUrl, "Live demo ↗");
    addExternalLink(links, project.githubUrl, "Source ↗");
    foot.append(links);
    body.append(foot);

    inner.append(media, body);
    card.append(inner);

    card.addEventListener("pointermove", event => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${event.clientX - rect.left}px`);
      card.style.setProperty("--my", `${event.clientY - rect.top}px`);
    });

    return card;
  }

  function renderProjects(filter = "All") {
    if (!projectsRoot) return;
    projectsRoot.replaceChildren();
    const visible = projects.filter(project => filter === "All" || project.category === filter);
    visible.forEach((project, index) => projectsRoot.append(createCard(project, index)));
    if (!visible.length) {
      projectsRoot.append(make("p", "empty-state", "No projects in this category yet."));
    }
  }

  $$("[data-filter]").forEach(button => {
    const filter = button.dataset.filter;
    const count = filter === "All" ? projects.length : projects.filter(project => project.category === filter).length;
    const badge = make("span", "count", String(count));
    badge.setAttribute("aria-hidden", "true");
    button.append(badge);
    button.addEventListener("click", () => {
      $$("[data-filter]").forEach(other => {
        const active = other === button;
        other.classList.toggle("is-active", active);
        other.setAttribute("aria-pressed", String(active));
      });
      renderProjects(filter);
    });
  });

  /* ---------------------------------------------------------------- dialog */
  const dialog = $("#project-dialog");
  const dialogContent = $("#dialog-content");
  const dialogScroll = $("#dialog-scroll");
  const dialogCount = $("#dialog-count");
  let dialogIndex = 0;
  let lastFocused = null;

  function openProject(index) {
    if (!dialog || !dialogContent) return;
    if (!projects[index]) return;
    lastFocused = document.activeElement;
    dialogIndex = index;
    renderDialog();
    if (typeof dialog.showModal === "function") {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute("open", "open");
    }
    // Land focus on the dialog itself so the close button isn't pre-lit.
    if (typeof dialog.focus === "function") dialog.focus({ preventScroll: true });
    document.body.classList.add("is-locked");
  }

  function renderDialog() {
    const project = projects[dialogIndex];
    if (!project) return;
    dialogContent.replaceChildren();

    const head = make("div", "dialog-head");
    head.append(make("p", "eyebrow", project.category));
    const title = make("h2", "dialog-title", project.title);
    title.id = "dialog-title";
    head.append(title);
    if (project.label) head.append(make("p", "dialog-label", project.label));
    dialogContent.append(head);

    const figure = make("figure", "dialog-figure");
    addImage(figure, project.image, project.imageAlt, "dialog-img");
    if (project.imageCaption) figure.append(make("figcaption", "", project.imageCaption));
    dialogContent.append(figure);

    if (project.architectureUrl) {
      const second = make("figure", "dialog-figure");
      addImage(second, project.architectureUrl, project.architectureAlt || `${project.title} system overview`, "dialog-img");
      second.append(make("figcaption", "", "System overview"));
      dialogContent.append(second);
    }

    const body = make("div", "dialog-body");

    const text = make("div", "dialog-text");
    const paragraphs = project.details && project.details.length ? project.details : [project.description];
    paragraphs.forEach(paragraph => text.append(make("p", "", paragraph)));
    body.append(text);

    const meta = make("div", "dialog-meta");
    if (project.role) {
      const block = make("div", "meta-block");
      block.append(make("span", "card-kicker", "My contribution"));
      block.append(make("p", "", project.role));
      meta.append(block);
    }
    const stack = make("div", "meta-block");
    stack.append(make("span", "card-kicker", "Stack"));
    const tags = make("div", "card-tags dialog-tags");
    (project.tags || []).forEach(tag => tags.append(make("span", "tag", tag)));
    stack.append(tags);
    meta.append(stack);

    if (project.liveUrl || project.githubUrl) {
      const actions = make("div", "dialog-actions");
      if (project.liveUrl) addExternalLink(actions, project.liveUrl, "Open live demo ↗", "btn btn-primary");
      if (project.githubUrl) addExternalLink(actions, project.githubUrl, "View source on GitHub ↗", "btn btn-ghost");
      meta.append(actions);
    }
    body.append(meta);
    dialogContent.append(body);

    if (dialogCount) dialogCount.textContent = `${pad(dialogIndex + 1)} / ${pad(projects.length)}`;
    if (dialogScroll) dialogScroll.scrollTop = 0;
  }

  function stepDialog(direction) {
    dialogIndex = (dialogIndex + direction + projects.length) % projects.length;
    renderDialog();
  }

  if (dialog) {
    $("#dialog-close")?.addEventListener("click", () => dialog.close());
    $("#dialog-prev")?.addEventListener("click", () => stepDialog(-1));
    $("#dialog-next")?.addEventListener("click", () => stepDialog(1));
    dialog.addEventListener("click", event => {
      if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener("close", () => {
      document.body.classList.remove("is-locked");
      if (lastFocused && typeof lastFocused.focus === "function") lastFocused.focus();
    });
    dialog.addEventListener("keydown", event => {
      if (event.key === "ArrowRight") { event.preventDefault(); stepDialog(1); }
      if (event.key === "ArrowLeft") { event.preventDefault(); stepDialog(-1); }
    });
  }

  /* ---------------------------------------------------------------- skills */
  const skillsRoot = $("#skills-grid");
  if (skillsRoot) {
    (data.skills || []).forEach((group, index) => {
      const card = make("article", "skill-card reveal");
      card.style.setProperty("--d", `${index * 0.07}s`);
      const top = make("div", "skill-top");
      top.append(make("span", "skill-number", pad(index + 1)));
      top.append(make("span", "skill-mark", "✳"));
      card.append(top);
      card.append(make("h3", "skill-title", group.group));
      if (group.note) card.append(make("p", "skill-note", group.note));
      const chips = make("div", "skill-chips");
      (group.items || []).forEach(item => chips.append(make("span", "skill-chip", item)));
      card.append(chips);
      skillsRoot.append(card);
    });
  }

  /* ---------------------------------------------------------- certificates */
  const certsRoot = $("#certificates-grid");
  if (certsRoot) {
    (data.certificates || []).forEach((certificate, index) => {
      const row = make("li", "cert-row reveal");
      row.style.setProperty("--d", `${index * 0.05}s`);
      row.append(make("span", "cert-num", pad(index + 1)));
      const copy = make("div", "cert-copy");
      copy.append(make("h3", "cert-title", certificate.title));
      copy.append(make("p", "cert-issuer", certificate.issuer));
      row.append(copy);
      if (certificate.highlight) {
        row.append(make("span", "cert-badge", "NTI"));
      } else {
        row.append(make("span", ""));
      }
      const arrow = make("span", "cert-arrow", "↗");
      arrow.setAttribute("aria-hidden", "true");
      row.append(arrow);
      certsRoot.append(row);
    });
  }

  /* ----------------------------------------------------------------- reveal */
  const revealItems = $$(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    revealItems.forEach(item => observer.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add("is-visible"));
  }

  /* --------------------------------------------------------------- counters */
  function animateCount(element) {
    const target = Number(element.dataset.count);
    if (!Number.isFinite(target) || reduceMotion) {
      element.textContent = pad(target);
      return;
    }
    const start = performance.now();
    const duration = 1100;
    const tick = now => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      element.textContent = pad(Math.round(target * eased));
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  const counters = $$("[data-count]");
  if ("IntersectionObserver" in window) {
    const countObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });
    counters.forEach(counter => countObserver.observe(counter));
  } else {
    counters.forEach(animateCount);
  }

  /* ------------------------------------------------------- scroll behaviour */
  const header = $("#site-header");
  const progressBar = $("#scroll-progress-bar");
  const navLinks = $$("[data-nav]");
  const sections = navLinks
    .map(link => document.getElementById(link.dataset.nav))
    .filter(Boolean);

  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const scrolled = window.scrollY;
      if (header) header.classList.toggle("is-stuck", scrolled > 24);
      if (heroPanel && !reduceMotion && scrolled < window.innerHeight * 1.2) {
        heroPanel.style.setProperty("--shift", `${(scrolled * 0.05).toFixed(1)}px`);
      }
      if (progressBar) {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const ratio = max > 0 ? Math.min(scrolled / max, 1) : 0;
        progressBar.style.transform = `scaleX(${ratio})`;
      }
      ticking = false;
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if ("IntersectionObserver" in window && sections.length) {
    const navObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        navLinks.forEach(link => {
          link.classList.toggle("is-current", link.dataset.nav === entry.target.id);
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach(section => navObserver.observe(section));
    const contactSection = document.getElementById("contact");
    if (contactSection) navObserver.observe(contactSection);
  }

  /* ------------------------------------------------------------ mobile nav */
  const menuToggle = $("#menu-toggle");
  const nav = $("#primary-nav");
  const closeNav = () => {
    if (!menuToggle || !nav) return;
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
    nav.classList.remove("is-open");
  };
  if (menuToggle && nav) {
    menuToggle.addEventListener("click", () => {
      const expanded = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!expanded));
      menuToggle.setAttribute("aria-label", expanded ? "Open navigation" : "Close navigation");
      nav.classList.toggle("is-open", !expanded);
    });
    nav.querySelectorAll("a").forEach(link => link.addEventListener("click", closeNav));
    document.addEventListener("keydown", event => {
      if (event.key === "Escape") closeNav();
    });
  }

  /* ------------------------------------------------------------- spotlight */
  const spotlight = $("#spotlight");
  if (spotlight && window.matchMedia("(pointer: fine)").matches && !reduceMotion) {
    let pointerX = 0;
    let pointerY = 0;
    let raf = null;
    window.addEventListener("pointermove", event => {
      pointerX = event.clientX;
      pointerY = event.clientY;
      spotlight.classList.add("is-on");
      if (raf) return;
      raf = requestAnimationFrame(() => {
        spotlight.style.transform = `translate3d(${pointerX}px, ${pointerY}px, 0)`;
        raf = null;
      });
    }, { passive: true });
    document.addEventListener("pointerleave", () => spotlight.classList.remove("is-on"));
  }

  /* ----------------------------------------------------------- panel tilt */
  if (heroPanel && window.matchMedia("(pointer: fine)").matches && !reduceMotion) {
    heroPanel.addEventListener("pointermove", event => {
      const rect = heroPanel.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      heroPanel.style.transform = `perspective(1200px) rotateX(${(-y * 4).toFixed(2)}deg) rotateY(${(x * 5).toFixed(2)}deg)`;
    });
    heroPanel.addEventListener("pointerleave", () => {
      heroPanel.style.transform = "";
    });
  }

  /* --------------------------------------------------------------- contact */
  const emailLink = $("#email-link");
  if (emailLink && data.email) {
    emailLink.href = `mailto:${data.email}`;
    emailLink.textContent = data.email;
  }
  const githubLink = $("#github-link");
  if (githubLink && data.github) githubLink.href = data.github;
  const linkedinLink = $("#linkedin-link");
  if (linkedinLink && data.linkedin) linkedinLink.href = data.linkedin;

  const toast = $("#toast");
  let toastTimer = null;
  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-on");
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("is-on"), 2200);
  }

  const copyButton = $("#copy-email");
  if (copyButton) {
    copyButton.addEventListener("click", async () => {
      const email = copyButton.dataset.email || data.email;
      try {
        await navigator.clipboard.writeText(email);
        copyButton.classList.add("is-done");
        $(".copy-label", copyButton).textContent = "Copied";
        showToast("Email copied to clipboard");
        window.setTimeout(() => {
          copyButton.classList.remove("is-done");
          $(".copy-label", copyButton).textContent = "Copy";
        }, 2000);
      } catch (error) {
        const field = make("textarea", "");
        field.value = email;
        field.setAttribute("readonly", "");
        field.style.position = "fixed";
        field.style.opacity = "0";
        document.body.append(field);
        field.select();
        let copied = false;
        try { copied = document.execCommand("copy"); } catch (err) { copied = false; }
        field.remove();
        showToast(copied ? "Email copied to clipboard" : `Email: ${email}`);
      }
    });
  }

  /* ----------------------------------------------------------------- footer */
  const year = $("#year");
  if (year) year.textContent = String(new Date().getFullYear());

  const localTime = $("#local-time");
  if (localTime) {
    const format = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Africa/Cairo",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false
    });
    const update = () => { localTime.textContent = `Cairo · ${format.format(new Date())}`; };
    update();
    window.setInterval(update, 30000);
  }

  /* ------------------------------------------------------------------ boot */
  renderProjects();
  requestAnimationFrame(() => document.body.classList.add("is-ready"));
})();
