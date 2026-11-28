# Shayan Mirzaie — Personal Portfolio

> A Frontend Lead’s portfolio built with **zero frameworks, zero bundlers, and zero `node_modules`**.  
> Yes, I know. I also felt weird not installing 1,428 npm packages to render some text and a few animations.

🌐 **Live Site:** [shayan1998.github.io/shayan-mirzaie](https://shayan1998.github.io/shayan-mirzaie/)

---

## Architecture Decision Record (ADR-001)
- **Considered:** Next.js + Turborepo + Micro-Frontends + Kubernetes + 3 Redis clusters + a custom AI agent to serve my email address.
- **Chosen:** `index.html`, two CSS files, two tiny JS files, and a Service Worker.
- **Consequence:** Loads faster than you can say *"let’s upgrade Webpack"*, works offline, and will still run cleanly in 2035 without `npm audit fix --force`.

## What’s Actually Inside
- **Three Perspectives:** Switch between *Overview*, *Engineering Lead*, and *Hands-on Architect* depending on whether you want to talk about teams, code, or both.
- **Interactive Systems:** Clickable snapshots of my work on multi-team architecture, AI tooling, and `namespaced-storage`.
- **Self-Updating Articles:** Pulls my latest posts from Dev.to automatically so I don’t have to pretend I’ll remember to update my site manually.
- **Offline-First:** Cached via `sw.js` — because if my Wi-Fi drops, my portfolio shouldn’t.
- **`⌘K` Command Palette:** Because no senior engineer is allowed to touch a mouse twice in a row.

## Running Locally
Double-click `index.html`.  
*(Or `python3 -m http.server 8000` if you want the Service Worker to feel important.)*

---

Built by [Shayan Mirzaie](https://www.linkedin.com/in/shayan-mirzaie-268508154/) · [Dev.to](https://dev.to/leopold2) · [Medium](https://medium.com/@shayan.mirzaie1998)
