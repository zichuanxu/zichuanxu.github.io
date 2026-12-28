# AGENTS.md

Guidance for coding agents working in this repository. `CLAUDE.md` (local, not tracked) imports this file.

## What this is

Zichuan Xu's personal homepage, https://zichuanxu.me: a small Jekyll site with hand-written HTML, CSS, and JavaScript. It started from the Academic Pages template, but the template's theme, collections, CV generator, and talk map are gone. There is no JavaScript build step, test suite, or linter.

**Pushing to `master` publishes the live site.** GitHub Pages builds the branch itself, in safe mode, and takes about a minute. Commit or push only when asked.

## Commands

```bash
bundle exec jekyll serve -l -H localhost      # http://localhost:4000, reloads on edit
bundle exec jekyll build --safe -d /tmp/site  # build the way GitHub Pages does
node --check assets/js/site-2026.js           # syntax check after editing the script
```

Restart the server after editing `_config.yml`. `Gemfile.lock` is not tracked.

## Layout

- `_pages/`: `about.html` is the homepage (`/`); also `blog.html`, `news.html`, `404.html`, and `feed.xml`. Each uses `layout: null` and builds its own document from the includes.
- `_layouts/post.html`: the only layout, for blog posts.
- `_posts/`: posts, published at `/blog/<title>/`.
- `_data/news.yml`: news, newest first. The homepage shows the first four and `/news/` shows all. Link homepage sections as `/#id`, so the link also works from `/news/`.
- `_includes/site-2026/`: document head, header bar, footer, scripts, theme setup, and the news and post rows.
- `_includes/pubs/`: one inline SVG result graphic per paper. `_includes/posts/<post>/`: figures for a post.
- `assets/css/site-2026.css`: all styles. `assets/js/site-2026.js`: all interactions. `assets/js/ascii-ocean.js`: the whales in the page margins.
- `files/`: PDFs linked from the site.
- `images/tech/`: technology icons. `images/*-mark.*`: small emblems cropped from the full logos. `images/og/`: share cards.

## Conventions

- **Colour tokens are declared three times** in the CSS: light, `[data-theme="dark"]`, and the system dark media query. Change all three together, and check both themes.
- **Keep the content column at 840px** (`--wrap`). The whales swim just outside it, and `ascii-ocean.js` has the same width as `COL_WIDTH`.
- **Motion:** `theme-init.html` sets `.has-js`. The scripts treat reduced motion, a missing `.has-js`, and `?still` in the URL as "show the page at rest"; use `?still` for screenshots. Pages must stay readable without JavaScript.
- **Canvas drawings** read their colours from the CSS tokens and redraw on the `themechange` event.
- **Header links** in `bar.html` must follow the order of the homepage sections, or the scroll highlight is wrong.
- **Hero topics** are the tabs in `about.html`. `data-form` names a form in `site-2026.js`; `data-from` and `data-to` are the result, in percent.
- **Logos** sit straight on the page, with no plate, so they need transparent backgrounds. In dark mode, `class="deep"` lightens a logo; SVG logos can carry their own `prefers-color-scheme: dark` colours, which also follow the theme button.
- **Technology icons** with near-black brand colours need `class="mono"`, so they stay visible on hover in dark mode.
- **Cache:** CSS and JS links carry `?v=<build time>`, so there are no version numbers to bump.

## Content

- **Post front matter:** `title` and `description` are required. Optional: `math`, `image` (share card), `minutes`, `updated`, `lang`.
- **Claims:** check every number against the paper or post it comes from, and keep its qualifiers (model, setup, subset).
- **URLs:** `permalink` and `redirect_from` values are public. Changing them breaks inbound links.
- **Plugins:** GitHub Pages allows only its own list. This site uses `jekyll-sitemap` and `jekyll-redirect-from`.
