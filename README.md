# Dank Blog

Personal blog for `Macavitymadcap.github.io`, rebuilt as a Hyper-Dank app.

The source app uses Bun, Hono, TypeScript, JSX, HTMX, and the published
`@macavitymadcap/hyper-dank-ui`, `@macavitymadcap/hyper-dank-transport`, and
`@macavitymadcap/hyper-dank-automation` packages. GitHub Pages receives a static
export from `dist/`.

## Commands

- `bun run dev` starts the local Hono app.
- `bun run validate` checks Markdown frontmatter.
- `bun test` runs content, route, export, and compatibility tests.
- `bun run test:hyper-dank` checks the adopted Hyper-Dank package APIs.
- `bun run test:a11y` runs Pa11y against the main pages.
- `bun run export` writes the static site to `dist/`.
- `bun run verify` runs the main release gates.

## Content

Blog posts live in `content/posts` with frontmatter:

```yaml
title: "Why I Built Hyper-Dank"
slug: "why-i-built-hyper-dank"
publishedAt: "2026-05-23"
summary: "Short summary for lists and metadata."
tags:
  - hyper-dank
draft: false
heroImage:
```

Published posts are available at `/posts/:slug`; drafts are validated but excluded from the site.
