# InkWise Showcase Website (GitHub Pages Ready)

A Notewise-inspired, zero-build static landing page for **InkWise** showcasing how InkWise unlocks **Pro note-taking & PDF studio features 100% free on Windows** — ready to host on **GitHub Pages**.

## Files

- `index.html` — Centered editorial hero + interactive live-ink canvas & Study Tape demo, Bento Pro-features showcase, Free-vs-Paid comparison, Microsoft Store CTA banner, Updates changelog, and Feedback section.
- `styles.css` — Airy light-first aesthetic (with Dark Mode toggle), glass pill header, bento grid, and responsive layout.
- `data.js` — **Single file to edit** whenever you ship a new InkWise version or set your live Microsoft Store listing link / GitHub repo / support email.
- `app.js` — Live interactive HTML5 drawing canvas, clickable Study Tape active-recall demo, tab switching, changelog category filtering, theme toggle, and feedback form.
- `privacy.html` — Standalone Privacy Policy page ready for GitHub Pages and Microsoft Store.
- `assets/icon.svg` — InkWise vector logo.

## Preview Locally or Host on GitHub Pages

1. Push all files from this folder to a GitHub repository (`main` branch).
2. In GitHub, open **Settings → Pages → Build and deployment → Deploy from a branch** (`main` / `root`).
3. Once your Microsoft Store submission finishes certification, paste your exact `https://apps.microsoft.com/detail/...` URL into `microsoftStoreUrl` in `data.js`.
