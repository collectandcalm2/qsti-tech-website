# Quantum Syntax Technologies Website

Official static website for **Quantum Syntax Technologies, Inc.** (qsti.tech).

Built as a clean, modern, professional site suitable for deployment on **Cloudflare Pages**.

## Pages

- `index.html` — Home / Hero with services overview
- `about.html` — About the company
- `services.html` — Detailed services
- `resources.html` — Resources, including downloads, with a directory sidebar
- `tutorials.html` — Video tutorials and guides
- `cheat-sheets.html` — Linux command and networking references
- `glossary.html` — Glossary and wiki links
- `_redirects` — Sends old /downloads URLs to the Resources page
- `contact.html` — Contact information
- `privacy.html` — Privacy Policy, including California and GDPR rights
- `cookies.html` — Cookie Policy
- `accessibility.html` — Accessibility statement
- `terms.html` — Terms of Service
- `fonts/` — Self-hosted Inter (SIL Open Font License)
- `styles.css` — Shared stylesheet (dark theme)
- `circuit.svg` — Circuit-board silhouette used as the page background

## Deployment on Cloudflare Pages

1. In your Cloudflare dashboard, go to **Workers & Pages** → **Create application** → **Pages** → **Connect to Git**.
2. Authorize and select this repository (`qsti-tech-website`).
3. Build settings: Framework preset = **None**, Build command = (leave empty), Build output directory = `/`.
4. Deploy. Then add the custom domain `qsti.tech` (and `www.qsti.tech` if desired) in the Pages project settings. Since the domain is already on Cloudflare, DNS will be handled automatically.

The site is dark mode, with a circuit-board silhouette in the background, and is fully responsive.