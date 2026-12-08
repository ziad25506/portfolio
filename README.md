# Ziad Bassem Gamil — Portfolio

A responsive, static portfolio website built with plain HTML, CSS, and JavaScript. It is designed for GitHub Pages and does not require Node.js, npm, a framework, or a backend.

## Files

- `index.html` — page structure and content sections.
- `styles.css` — responsive layout, colors, typography, and components.
- `content.js` — profile details, skills, certificates, and project data.
- `app.js` — project cards, category filters, project detail dialog, and mobile navigation.
- `assets/` — project screenshots, CV, and favicon.
- `START-HERE-AR.md` — Arabic setup and publishing guide.

## Run locally

From this folder, run:

```powershell
py -m http.server 5500
```

Then open `http://127.0.0.1:5500` in your browser. Press `Ctrl + C` in the terminal to stop the local server.

If the `py` command is unavailable, try:

```powershell
python -m http.server 5500
```

## Edit portfolio content

Update `content.js` to change:

- Profile contact links and education.
- Skills and tools.
- Certificates.
- Project descriptions, categories, tags, screenshots, and GitHub links.

Put new images inside `assets/` and reference them with a relative path such as `assets/new-project.webp`.

## Deploy to GitHub Pages

This project is intended to be placed at the repository root (not inside a nested `dist` directory). In the GitHub repository, open **Settings → Pages**, choose **Deploy from a branch**, select `main` and `/ (root)`, then save. Pushes to `main` will update the site.

Expected project-page URL: `https://ziad25506.github.io/portfolio/`.
