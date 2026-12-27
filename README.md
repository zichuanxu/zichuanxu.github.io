# zichuanxu.me

The source of my homepage, [zichuanxu.me](https://zichuanxu.me): research on LLM agents, publications, blog, and experience. It is a Jekyll site. GitHub Pages builds it from `master`, so a push to `master` publishes it.

![The homepage's share card](images/og/site.png)

## Run it locally

You need Ruby and Bundler.

```bash
bundle install
bundle exec jekyll serve -l -H localhost
```

Open <http://localhost:4000>. Pages reload as you edit. Restart the server after changing `_config.yml`.

If you would rather not install Ruby, `docker compose up` serves the same address.

## Where things are

| To change | Edit |
|---|---|
| Homepage: hero, About me, publications, experience, education, honors | `_pages/about.html` |
| News, on the homepage and `/news/` | `_data/news.yml` |
| Blog posts | `_posts/YYYY-MM-DD-title.md` |
| Colours, type, and layout | `assets/css/site-2026.css` |
| Hero forms, heading ornaments, and other interactions | `assets/js/site-2026.js` |
| Whales in the margins | `assets/js/ascii-ocean.js` |
| Header, footer, and other shared parts | `_includes/site-2026/` |
| Result graphics beside each paper | `_includes/pubs/` |

[AGENTS.md](AGENTS.md) covers the conventions in more detail.

## Credits

The site grew out of [Academic Pages](https://github.com/academicpages/academicpages.github.io), a fork of [Minimal Mistakes](https://github.com/mmistakes/minimal-mistakes) by Michael Rose, under the [MIT License](LICENSE). Company, school, and technology logos belong to their owners.
