const data = window.PORTFOLIO;
const projectsRoot = document.querySelector("#projects");

function createElement(tag, text = "", className = "") {
  const element = document.createElement(tag);

  if (text) element.textContent = text;
  if (className) element.className = className;

  return element;
}

function createProjectCard(project) {
  const isFeatured = Boolean(project.featured || project.actual);
  const card = createElement(
    "article",
    "",
    `project${isFeatured ? " featured" : ""}`
  );

  const figure = createElement("figure");
  const image = createElement("img");

  image.src = project.image;
  image.alt = project.imageAlt || `${project.title} project screenshot`;
  image.loading = "lazy";
  image.decoding = "async";

  image.addEventListener("error", () => {
    image.hidden = true;
    figure.append(
      createElement("div", "Project image could not be loaded.", "image-fallback")
    );
  });

  figure.append(image);

  const caption =
    project.imageCaption ||
    (project.actualScreenshot || project.actual
      ? "ACTUAL PROJECT SCREENSHOT"
      : "");

  if (caption) {
    figure.append(createElement("figcaption", caption));
  }

  const copy = createElement("div", "", "project-copy");
  copy.append(
    createElement("span", project.label || "Project", "project-label"),
    createElement("h3", project.title),
    createElement("p", project.description)
  );

  const tags = createElement("div", "", "tags");
  (project.tags || []).forEach(tag => {
    tags.append(createElement("span", tag));
  });
  copy.append(tags);

  const projectLinks = [
    [project.githubUrl, "View source on GitHub ↗"],
    [project.documentUrl, "View project brief ↗"],
    [project.architectureUrl, "View system overview ↗"]
  ].filter(([url]) => Boolean(url));

  if (projectLinks.length) {
    const actions = createElement("div", "", "project-actions");

    projectLinks.forEach(([url, label]) => {
      const link = createElement("a", label, "project-link");
      link.href = url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      actions.append(link);
    });

    copy.append(actions);
  }

  card.append(figure, copy);
  return card;
}

function renderProjects(filter = "All") {
  if (!projectsRoot || !data || !Array.isArray(data.projects)) return;

  projectsRoot.replaceChildren();

  const visibleProjects = data.projects.filter(
    project => filter === "All" || project.category === filter
  );

  visibleProjects.forEach(project => {
    projectsRoot.append(createProjectCard(project));
  });

  if (!visibleProjects.length) {
    projectsRoot.append(
      createElement("p", "No projects found in this category.", "empty-projects")
    );
  }
}

// Project category filters.
document.querySelectorAll("[data-filter]").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll("[data-filter]").forEach(item => {
      const isActive = item === button;
      item.classList.toggle("active", isActive);
      item.setAttribute("aria-pressed", String(isActive));
    });

    renderProjects(button.dataset.filter);
  });
});

// Dynamic footer year and email address.
const yearElement = document.querySelector("#year");
if (yearElement) {
  yearElement.textContent = new Date().getFullYear();
}

const emailElement = document.querySelector("#email");
if (emailElement && data && data.email) {
  emailElement.textContent = `${data.email} ↗`;
  emailElement.href = `mailto:${data.email}`;
}

renderProjects();
