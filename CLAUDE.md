# CLAUDE.md

Owen Peterson's portfolio: a static Jekyll site (Jekyll 3.10 via the `github-pages` gem) published by GitHub Pages at https://owenp33.github.io. Pages: About, Experience (+ per-job pages), Projects, Media. Day-to-day work happens on the `dev` branch.

## Working rules

**Workflow**
- Never run git commands (not even `status`, `diff`, or `pull`) unless Owen asks for that specific command. Never commit or push.
- One change at a time. Make one logical change, verify it, then stop with a **"Summary for your commit"**: the files touched and what changed in each. If a request has several parts, do the first and list the rest as next steps.
- When a request is ambiguous (what "wrapping" means, which page, which size), ask before building.
- Verify visual changes in a real browser at desktop and phone widths before reporting them (see *Verifying changes*).
- Test scripts, screenshots, and other scratch output go outside the repo. Everything under the repo root can get published.

**Code organization.** Organization is a priority. Every change should leave the code as modular and current as it found it, or better.
- **One source of truth.** A style, value, or behavior is defined once. Before adding CSS, markup, or JS, look for an existing rule, include, or variable to reuse or extend. Don't copy it.
- **Shared patterns live in shared places.** Anything used on more than one page (section headings, card grids, cards) belongs in `main.css` or an include, not copied into page stylesheets.
- **Remove what's dead.** Delete unused files, CSS rules and properties, data fields, includes, libraries, commented-out code, and debug comments as you find them. The only exception is deliberately parked code listed under *Parked code*. If removal is outside the current change, flag it instead.
- **Replace what's outdated or incompatible.** Prefer native browser features and inline SVG over adding dependencies. Any external library must be pinned to an exact version, in one place.
- **Content in data, pages thin.** New content goes in `_data/*.yml` or a collection and is rendered by an include. Page files only arrange includes.
- **Names describe purpose, not position or looks.** For example `.site-nav`, not `.nav-right`. Use kebab-case for classes.
- **Comments explain why, never what.** Remove stale comments when the code they describe changes.
- **Keep this file current.** Any change to structure, data fields, conventions, or tooling updates CLAUDE.md in the same change.

## Structure

| Path | Role |
| --- | --- |
| `_config.yml` | Site settings, the `work` collection, front-matter defaults for `_work/`, publish excludes, dev-server no-cache headers |
| `_layouts/default.html` | Page shell: head, header, `<main>`, footer, `nav.js`, then the page's `scripts` |
| `_layouts/work.html` | Template for a single job page (back link, title/dates/org, Markdown body) |
| `_includes/head.html`, `header.html`, `footer.html` | Site chrome |
| `_includes/project-card.html`, `document-item.html`, `gallery-item.html`, `role-item.html` | One card per data entry |
| `index.html`, `experience.html`, `projects.html`, `media.html` | The four pages |
| `_data/` | Site content (schemas below) |
| `_work/` | One Markdown file per job, published at `/experience/<filename>/` |
| `assets/css/` | `main.css` (global: reset, color variables, font, header/nav, layout, footer) plus one stylesheet per page |
| `assets/js/` | Small vanilla-JS modules (below) |
| `assets/images/`, `assets/documents/`, `assets/fonts/` | Media. Ranade font with its license (`FFL-LICENSE.txt`, which must ship with the font) |

**Page front matter:** `layout`, `title`, `permalink`, plus optional lists:
- `styles`: CSS files loaded after `main.css`.
- `scripts`: JS files loaded at the end of the body.

Local paths get a `?v=<build time>` suffix so browsers never use stale files; full `https://` URLs are left as-is.

**Stylesheets by page:**
- `home.css`: About.
- `experience.css`: Experience, and every `_work/` page via `_config.yml` defaults.
- `projects.css`: Projects. Also loaded on About for the featured cards.
- `media.css`: photo grid and lightbox. Also loaded on About.

**Scripts:**
- `nav.js`, every page:
  - the sliding nav underline (0.25 s, then navigates);
  - clicking the current page's button scrolls to top instead of reloading;
  - the narrow-screen nav scrolls sideways, and the current page's button is scrolled into view.
- `lightbox.js`, Media and About: click a photo to view it large with its caption. Esc, a click, or × closes it.
- `doc-preview.js` with pdf.js 2.16.105 from cdnjs, Experience: draws the first page of each PDF document as its thumbnail. The pdf.js version appears in both `experience.html` and `doc-preview.js`.
- `course-tooltip.js`, Experience: one shared tooltip for coursework codes, clamped to stay on screen.

**Layout constants:** content max width 1072px with 24px side padding; one breakpoint at 900px (smaller nav text, About photo hidden), plus 720px for About text size.

## Data schemas

- **`_data/projects.yml`**
  - Required: `title`, `category`, `subtitle`.
  - `category` groups the Projects page; the categories appear in file order.
  - `image` is optional; without one, the card shows a Font Awesome `icon` (default `fa-code`).
  - `url` is optional; with one, the card links there in a new tab.
  - `featured: true` also shows the project on About.
  - `date` is currently not displayed.
- **`_data/media.yml`**
  - `file` is a filename in `assets/images/gallery/`, with exact capitalization (GitHub Pages is case-sensitive). Quote names that contain spaces.
  - `caption` is shown in the lightbox and is also the image's alt text.
  - `featured: true` shows the photo on About. File order is display order.
- **`_data/documents.yml`**
  - `title` is required.
  - `category` is shown as the card's subtitle.
  - `type` is `pdf` (first-page preview), `image`, or anything else (generic icon).
  - `url` is a local path or a full URL.
  - `date` is currently not displayed.
- **`_data/experience.yml`**: Education and Honors entries.
  - Each entry has `title`, `category`, `date`, and `org`.
  - `category` must be exactly `Education` or `Honors & Accolades`, the strings `experience.html` filters on.
  - The Significant Coursework list lives directly in `experience.html`. Each code is wrapped as `<span class="course" data-tooltip="Course name">`.
- **`_work/*.md`**: front matter `title`, `org`, `dates`, `order`, `linked`; the Markdown body becomes the job's page.
  - Use `dates`, not `date`: Jekyll treats `date` in collection files as a real date and rejects ranges.
  - `order` sets list position.
  - The Experience card links to the page only when `linked: true`.

## Design conventions

- Dark theme only. Colors come from the variables in `main.css`. Font is Ranade only; condensed fonts were tried and rejected.
- **Hover:** a lighter background or glow, never an underline. **Selected nav item:** underlined, and it stays underlined while also hovered. Gold (`--accent-hover`) is for small accents only.
- **Motion:** fast and subtle. Page content fades in over 0.1 s; the nav underline slides over 0.25 s. Respect `prefers-reduced-motion`.
- **Section headings:** bold, 24px, 2px dotted underline, 12px gap below.
- **Cards and photo grids:** 160px minimum tile with at least two per row on phones. About's featured rows use a 140px minimum.
- **Titles in cards:** one line, truncated with "…".
- Hide unfinished content rather than shipping placeholders.

## Parked code (keep on purpose)

- `_includes/header.html`: the profile-image brand link is in a Liquid comment, with its `.brand`/`.brand-logo` styles in `main.css`. It may replace the About nav button.
- `_includes/role-item.html`: the arrow SVG on linked job cards is commented out, with its `.role-arrow` styles in `experience.css`. It comes back once job pages are filled in.
- `_work/*.md`: placeholder body text, unpublished from the Experience page via `linked: false`.

## Gotchas

- The `underline` class is shared by nav links and footer links. Nav-only styling must be scoped to `.nav-right`.
- Changes to `_config.yml` need a container restart; content changes rebuild automatically.
- Liquid comments (`{% comment %}`) keep markup out of the built site. HTML `<!-- -->` comments ship to visitors.
- New root-level files that shouldn't be published must be added to `exclude` in `_config.yml`.

## Local preview

Docker container `owen-portfolio-preview` (image `jekyll/jekyll`, gems cached in volume `owen-portfolio-bundle`), serving http://localhost:4000 with live reload on port 35729.
- Start it with `docker start owen-portfolio-preview`.
- Run `docker` commands with volume mounts from PowerShell; Git Bash mangles the `/srv/jekyll` path.
- The server runs `bundle exec jekyll serve --host 0.0.0.0 --livereload --livereload-port 35729 --force_polling`. `--force_polling` is needed because Windows bind mounts don't deliver file-change events.
- If Docker reports "Virtualization is disabled in firmware", enable SVM Mode in the BIOS (ASUS B550 board).

## Verifying changes

Use headless Edge (`C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe --headless=new --remote-debugging-port=9998 --user-data-dir=<fresh temp dir>`) driven by a small Node script over the DevTools protocol. Node 24 has a built-in `WebSocket`.
- Use a **fresh profile every run**. A reused profile served stale CSS and produced false bugs.
- Set the viewport with `Emulation.setDeviceMetricsOverride`; `--window-size` is unreliable.
- Screenshot clips use page coordinates, so add `scrollY`.
- Check at least 1100px and 390px, and confirm no horizontal page overflow and no JS errors.
- Afterwards, close Edge and delete the temp profile.
