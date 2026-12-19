# Deepak Mani — portfolio

A 3D portfolio built with Three.js. A night skyline, a web-slinger swinging between
buildings, and the work below it. No framework, no build step — plain HTML, CSS and ES modules.

## Stack

- **Three.js** (CDN, ES modules) for the city, the hero figure and the web strands
- Plain CSS with a comic-panel design system, mobile-first
- Progressive enhancement: if WebGL is unavailable the page falls back to a CSS night-sky gradient
- Respects `prefers-reduced-motion`

## Structure

```
index.html      markup and all copy
styles.css      design system and responsive layout
hero-scene.js   the 3D scene (city, figure, rope, camera)
app.js          loader, nav, scroll reveals, card tilt, web-shot effect
```

## Local preview

Any static server works:

```bash
npx serve .
```

## Deploy

Served from GitHub Pages, main branch, repository root:
<https://deepakmani2027.github.io/portfolio-3d/>

Any push to `main` rebuilds the site within a minute or so.

## Content

Projects, links and language counts come from the GitHub account
[deepakmani2027](https://github.com/deepakmani2027).
