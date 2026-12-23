# Rachana Kumari — Teaching Portfolio

A storybook-style portfolio for **Rachana Kumari**, Hindi and primary (Mother) teacher with 13+ years in classrooms across Bihar, Haryana and Punjab.

It opens like a picture book, then walks through her story, strengths, a timeline of the seven schools she has taught at, her qualifications on a bookshelf, and a live mini Hindi lesson you can trace on a chalkboard. The whole site switches between English and Hindi.

## Run it locally

It is a plain static site (HTML, CSS and JavaScript, no build step). From this folder:

```bash
python -m http.server 5173
```

then open <http://localhost:5173>. Add `?intro` to the address to replay the opening book.

## Publish with GitHub Pages

1. Push this folder to a GitHub repository.
2. In the repository, open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, pick `main` and `/ (root)`, and save.
4. After a minute the site is live at `https://<your-username>.github.io/<repository-name>/`.

## What's inside

| Path | What it is |
| --- | --- |
| `index.html` | The page |
| `css/style.css` | Layout, colours and the watercolour look |
| `css/motion.css` | Animations and the phone layout |
| `js/main.js` | Intro, timeline, bookshelf, chalkboard lesson, language switch |
| `js/motion.js` | Scroll effects, phone menu, smooth scrolling, contact cards |
| `assets/` | Her photo and the downloadable résumé |

Fonts come from Google Fonts and smooth scrolling from [Lenis](https://github.com/darkroomengineering/lenis) (loaded from unpkg). Everything else is hand-written.
