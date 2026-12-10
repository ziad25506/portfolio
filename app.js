(() => {
  "use strict";

  const data = window.PORTFOLIO;
  if (!data) {
    console.error("Portfolio data was not found. Check that content.js loads before app.js.");
    return;
  }

  const projectsRoot = document.querySelector("#projects");
  const skillsRoot = document.querySelector("#skills-grid");
  const certificatesRoot = document.querySelector("#certificates-grid");
  const dialog = document.querySelector("#project-dialog");
  const dialogContent = document.querySelector("#dialog-content");

  const make = (tag, className, text) => {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined && text !== null) element.textContent = text;
    return element;
  };

  const addImage = (parent, src, alt, className = "") => {
    const image = make("img", className);
    image.src = src;
    image.alt = alt || "Project image";
    image.loading = "lazy";
    image.decoding = "async";
    image.addEventListener("error", () => {
      image.hidden = true;
      const fallback = make("div", "media-fallback", "Project image unavailable");
      parent.append(fallback);
    }, { once: true });
    parent.append(image);
    return image;
  };

  const addExternalLink = (parent, url, label, className = "project-link") => {
    if (!url) return;
    const link = make("a", className, label);
    link.href = url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    parent.append(link);
  };

  function createProjectCard(project) {
    const card = make("article", `project-card${project.featured ? " project-card--featured" : ""}`);
    const media = make("div", "project-media");
    addImage(media, project.image, project.imageAlt, "project-image");
    if (project.imageCaption) media.append(make("span", "image-caption", project.imageCaption));

    const body = make("div", "project-body");
    const topLine = make("div", "project-topline");
    topLine.append(make("span", "project-category", project.category));
    topLine.append(make("span", "project-index", String(data.projects.indexOf(project) + 1).padStart(2, "0")));
    body.append(topLine);
    body.append(make("p", "project-label", project.label));
    body.append(make("h3", "project-title", project.title));
    body.append(make("p", "project-description", project.description));

    const tags = make("div", "project-tags");
    (project.tags || []).forEach(tag => tags.append(make("span", "tag", tag)));
    body.append(tags);

    const actions = make("div", "project-actions");
    const details = make("button", "project-details-button", "Explore project ↗");
    details.type = "button";
    details.addEventListener("click", () => openProject(project));
    actions.append(details);
    if (project.liveUrl) addExternalLink(actions, project.liveUrl, "Live demo ↗", "project-source-link");
    if (project.githubUrl) addExternalLink(actions, project.githubUrl, "Source code ↗", "project-source-link");
    body.append(actions);

    card.append(media, body);
    return card;
  }

  function renderProjects(filter = "All") {
    if (!projectsRoot) return;
    projectsRoot.replaceChildren();
    const visible = data.projects.filter(project => filter === "All" || project.category === filter);
    visible.forEach(project => projectsRoot.append(createProjectCard(project)));
    if (!visible.length) projectsRoot.append(make("p", "empty-state", "No projects in this category yet."));
  }

  function openProject(project) {
    if (!dialog || !dialogContent) return;
    dialogContent.replaceChildren();

    const header = make("div", "dialog-heading");
    header.append(make("p", "eyebrow", project.category));
    header.append(make("h2", "dialog-title", project.title));
    header.append(make("p", "dialog-label", project.label || "Project"));
    dialogContent.append(header);

    const gallery = make("div", "dialog-gallery");
    const primaryFigure = make("figure", "dialog-figure");
    addImage(primaryFigure, project.image, project.imageAlt, "dialog-image");
    if (project.imageCaption) primaryFigure.append(make("figcaption", "image-caption-static", project.imageCaption));
    gallery.append(primaryFigure);

    if (project.architectureUrl) {
      const secondaryFigure = make("figure", "dialog-figure");
      addImage(secondaryFigure, project.architectureUrl, project.architectureAlt || `${project.title} system overview`, "dialog-image");
      secondaryFigure.append(make("figcaption", "image-caption-static", "SYSTEM OVERVIEW"));
      gallery.append(secondaryFigure);
    }
    dialogContent.append(gallery);

    const details = make("div", "dialog-details");
    const paragraphs = project.details && project.details.length ? project.details : [project.description];
    paragraphs.forEach(text => details.append(make("p", "dialog-description", text)));
    if (project.role) {
      const role = make("div", "role-note");
      role.append(make("span", "card-kicker", "MY CONTRIBUTION"));
      role.append(make("p", "", project.role));
      details.append(role);
    }
    const tags = make("div", "project-tags dialog-tags");
    (project.tags || []).forEach(tag => tags.append(make("span", "tag", tag)));
    details.append(tags);
    if (project.githubUrl || project.liveUrl) {
      const links = make("div", "dialog-actions");
      if (project.liveUrl) addExternalLink(links, project.liveUrl, "Open live demo ↗", "button button-primary");
      if (project.githubUrl) addExternalLink(links, project.githubUrl, "View source on GitHub ↗", "button button-primary");
      details.append(links);
    }
    dialogContent.append(details);

    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "open");
  }

  function renderSkills() {
    if (!skillsRoot) return;
    skillsRoot.replaceChildren();
    (data.skills || []).forEach((group, index) => {
      const card = make("article", "skill-card");
      const top = make("div", "skill-card-top");
      top.append(make("span", "skill-number", String(index + 1).padStart(2, "0")));
      top.append(make("span", "skill-mark", "＋"));
      card.append(top);
      card.append(make("h3", "skill-title", group.group));
      card.append(make("p", "skill-note", group.note || ""));
      const chips = make("div", "skill-chips");
      (group.items || []).forEach(item => chips.append(make("span", "skill-chip", item)));
      card.append(chips);
      skillsRoot.append(card);
    });
  }

  function renderCertificates() {
    if (!certificatesRoot) return;
    certificatesRoot.replaceChildren();
    (data.certificates || []).forEach((certificate, index) => {
      const item = make("article", `certificate-card${certificate.highlight ? " certificate-card--highlight" : ""}`);
      item.append(make("span", "certificate-number", String(index + 1).padStart(2, "0")));
      const copy = make("div", "certificate-copy");
      copy.append(make("h3", "certificate-title", certificate.title));
      copy.append(make("p", "certificate-issuer", certificate.issuer));
      item.append(copy);
      if (certificate.highlight) item.append(make("span", "certificate-badge", "NTI"));
      certificatesRoot.append(item);
    });
  }

  // Project filters.
  document.querySelectorAll("[data-filter]").forEach(button => {
    button.addEventListener("click", () => {
      document.querySelectorAll("[data-filter]").forEach(other => {
        const active = other === button;
        other.classList.toggle("is-active", active);
        other.setAttribute("aria-pressed", String(active));
      });
      renderProjects(button.dataset.filter);
    });
  });

  // Mobile navigation.
  const menuToggle = document.querySelector(".menu-toggle");
  const mainNav = document.querySelector("#primary-nav");
  if (menuToggle && mainNav) {
    menuToggle.addEventListener("click", () => {
      const expanded = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!expanded));
      menuToggle.setAttribute("aria-label", expanded ? "Open navigation" : "Close navigation");
      mainNav.classList.toggle("is-open", !expanded);
    });
    mainNav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open navigation");
      mainNav.classList.remove("is-open");
    }));
  }

  // Dialog controls.
  document.querySelectorAll("[data-dialog-close]").forEach(button => {
    button.addEventListener("click", () => dialog?.close());
  });
  if (dialog) {
    dialog.addEventListener("click", event => {
      if (event.target === dialog) dialog.close();
    });
  }

  // Contact details and page metadata.
  const emailLink = document.querySelector("#email-link");
  if (emailLink && data.email) {
    emailLink.href = `mailto:${data.email}`;
    emailLink.textContent = `${data.email} ↗`;
  }
  const githubLink = document.querySelector("#github-link");
  if (githubLink && data.github) githubLink.href = data.github;
  const linkedinLink = document.querySelector("#linkedin-link");
  if (linkedinLink && data.linkedin) linkedinLink.href = data.linkedin;
  const year = document.querySelector("#year");
  if (year) year.textContent = new Date().getFullYear();
  const projectCount = document.querySelector("#project-count");
  if (projectCount) projectCount.textContent = String(data.projects.length).padStart(2, "0");
  const certificateCount = document.querySelector("#certificate-count");
  if (certificateCount) certificateCount.textContent = String(data.certificates.length).padStart(2, "0");

  renderProjects();
  renderSkills();
  renderCertificates();
})();
