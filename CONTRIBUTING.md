# Personal site (JD)

Static, hardened, edge-hosted personal portfolio for jarrettd.com. The plan (stack, hardening, phases) is kept outside this repo in the "Portfolio Site Roadmap" sheet; if you need it, ask the owner for the file. The look-and-feel prototype is a separate project, `personal-prototype`, in the same parent folder.

## Hard rules

- Static output only. No server code, database, login, admin panel, forms or analytics.
- No third-party requests at runtime: self-host fonts, no CDNs, no embeds, no trackers, no cookies.
- The Content Security Policy stays strict: no inline scripts or styles, no `eval`, `script-src 'self'`. If a change needs a CSP exception, stop and ask.
- Inline `style` attributes in markup are forbidden (they need `style-src 'unsafe-inline'`). Setting a property through the CSSOM from an external script, such as `el.style.setProperty("--x", "1")`, is allowed: the CSP does not restrict it.
- No new dependency without asking. Pin exact versions, commit the lockfile, install with `npm ci --ignore-scripts`.
- Never commit secrets, tokens, real IP addresses, personal file paths or graded USD coursework. Never read or print `.env*` files.
- No write-ups of active Hack The Box machines.
- Budget: home page HTML under 14 KB, total first load under 106 KB, Lighthouse 100.
- Accessibility: everything reachable by keyboard, visible focus, honour `prefers-reduced-motion`, and the page works with JavaScript off (the ASCII hero ships as a static frame first).

## Design

Tokyo Night. Dark background `#16161e` / `#1a1b26`, one accent purple `#bb9af7`. Light mode uses Tokyo Night Day with accent `#9854f1`. IBM Plex Sans for text, JetBrains Mono for labels and code, both self-hosted.
Original code only. openclaw.ai is inspiration; do not copy its code, mascot or layout.

## Workflow

- One branch per task. `main` is protected and changes go in through a pull request.
- Every change is reviewed before it merges, and only one person edits a branch at a time.
- Small commits with clear messages.
- Run the checks (build, lint, tests, header check) before saying a task is done.
- Commit only after `npm run verify` exits 0. Chain commit after verify with `&&`.
- Run npm run verify bare, never piped or tailed, so its exit code is real.

## Commands

Needs Node `>=22.23.4` and Python 3 (standard library only). Run everything from the repo root.

| Command                   | What it does                                                                                                |
| ------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `npm ci --ignore-scripts` | Install from the lockfile. Never plain `npm install`, and ask before adding a dependency.                   |
| `npm run dev`             | Dev server at `http://localhost:4321`.                                                                      |
| `npm run check`           | `astro check`: types for `.astro` files and the content schemas.                                            |
| `npm run lint`            | `biome ci .`: lint and format check, fails on any diff.                                                     |
| `npm run format`          | `biome format --write .`: apply the formatting.                                                             |
| `npm test`                | `node --test tests/*.test.mjs`: unit tests and the check scripts on fixtures.                               |
| `npm run build`           | Static build into `dist/`.                                                                                  |
| `npm run check:dist`      | `check_dist.py` (rules and budgets on `dist/`), then `check_headers.py` (see below).                        |
| `npm run preview`         | Serve `dist/` locally. It ignores `_headers`.                                                               |
| `npm run check:ci`        | `check_workflows.py`: the GitHub Actions and Dependabot rules (see CI below).                               |
| `npm run verify`          | `check`, `lint`, `test`, `build`, `check:dist`, `check:ci` in order. Run this before saying a task is done. |

Notes:

- Run local binaries as `npx --no-install <tool>`, never bare `npx`, so nothing is fetched from the network.
- Set `ASTRO_TELEMETRY_DISABLED=1` in your shell so Astro sends no telemetry.
- `check:dist` fails on inline script or style, `style=` and `on*=` attributes, forms and embeds, `data:` URLs, any `.js` that mentions `eval`, `Function` (the bare word, so aliases and `Function?.(` trip too), `fetch`, `XMLHttpRequest`, `WebSocket`, `sendBeacon`, `document.cookie` (also `document["cookie"]`), `createElement("script")`, `innerHTML`/`outerHTML`/`insertAdjacentHTML`, `document.write`, an absolute `http(s)://` URL or a protocol-relative `//host` URL (no allowlist), or contains the word `import` (except `import.meta` and the one lazy-load form below) or the word `export` (except in a lazy file, see below), off-site or missing resources, a home page over 14 KB (decimal), a first load over 106 KB (it follows CSS `@import`/`url()` chains, counting each file once), all JS over 35,000 bytes or all CSS over 37,000 bytes (built, uncompressed, totals), and a sitemap that lists the 404 page, lists an unbuilt page or omits a built one (the unlisted page at `/matrix/` is the exception: it must be `noindex` and must not be listed). The word "placeholder" in a page is a failure, so unfinished content cannot ship.
- The JS checks in `check:dist` are a tripwire, not a sandbox. They are regular expressions over the built text, with no parser, so obfuscated or computed-member tricks (string concatenation, `window["fe"+"tch"]`) are out of scope. The CSP is the real enforcement. If a build trips a pattern, change the code, not the list.
- Built JS is single-file, with no imports and no exports, with two exceptions. The first is lazy loading (Phase 3c): a page script may say `import("./name.js")` exactly, a quoted string with no spaces or comments naming a built `.js` file in its own folder. The named file is a lazy script: it may say `export` but never `import` and never re-export (no `from` followed by a quote, so no `export * from "x"`), so the graph is one level deep, and it is scanned by every other rule like any script. Only a script a page loads with `<script src>` can make a file lazy (a string or comment elsewhere that says `import("./x.js")` grants nothing), a page script cannot also be lazy, and the name must match the built file's letter case exactly. It counts toward the JS total but not the first load, because only a visitor action requests it (`src/scripts/lazy.ts`). A lazy file therefore cannot share code with the page script through the bundler; anything it needs is passed in as an argument. A dynamic import of anything else, or of a file that was not built, fails the import rule. The bundler also adds a small preload helper to the page script when it sees a dynamic import (about 2 KB built); that is why the JS limit went from 12,000 to 22,000. It is 26,000 since the face and JD pictures, which ship as a page script of their own on the Me and Contact pages only (about 4 KB), so the first load and every other page are unchanged. It went to 33,500 on 2026-11-25 because an astro patch release grew the built runtime by 96 bytes; a limit change is a reviewed pull request, never a silent one. It went to 31,500 (and the CSS limit from 17,500 to 20,000) on 2026-11-26, once the home page game and strip came back and the OSINT page gained its All tools tab and tabs; the OSINT page's three scripts are one entry (`src/scripts/osint.ts`) so they share state without a shared chunk. On the same day, with the shareable trails, tool links and filters, the limits went to 33,500 for JS and 20,500 for CSS (CSS was later raised to 26,000). The unlisted rain page and the ways to it took them to 34,500 and 26,500. The film-like rain and the self-hiding way back took JS to 35,000. The rain page's controls took CSS to 27,000. On 2026-12-06 the look of the guide pages (contents sidebar, part badges, cards, callouts, flow steps, tables and code blocks, in one stylesheet that only those pages load) took CSS to 33,000. The same day, giving each sheet its own Tokyo Night accent and a heading block took it to 35,000. Drawing the Networking guide's ten diagrams (flow charts, sequence diagrams, the layer map and the speed and privacy chart, as inline SVG coloured by the guide's palette) took it to 37,000. The second exception is `public/theme-init.js`: a tiny classic script in the head that adds the `js` class to `<html>` and applies a saved light theme, both before first paint, because the CSP forbids the inline script that would normally do it. The `js` class is what lets the CSS hide the header on scroll, so without JavaScript the header is always visible. It is a second file, but it is self-contained, follows every rule below and counts toward the JS total. It is copied unhashed, so the Phase 5 headers must make it revalidate. Both rules are about the word, not the syntax: any whole-word `import` in built JS fails, except `import.meta`, and any whole-word `export` fails, except in a lazy file. They do not try to read binding names or tell a static import from a dynamic `import(` or a re-export, so Unicode names (`import π from "./m.js"`), `export * from "./m.js"`, `export default`, comments, line breaks and odd spacing cannot slip past. They also cannot tell a statement from a string, comment, object key or property, so anything that merely says either word fails too (`const help = 'Use import "./x.js";'`, `// export the data`, `{ import: 1 }`, `o.export`); reword it. Words that only contain the letters (`important`, `reimport`, `imports`, `exports`, `reexport`, `_export`) pass. Outside a lazy file there is no separate re-export rule: a re-export has to say `export`. So apart from the one lazy-load form each script is one self-contained file, the first load has no JS module graph to follow, and the checker does not follow one. Anything wider than the one lazy-load form needs a real tokenizer first.
- There is no lazy file today. The footer game and the falling-symbols strip were the only one, and they were removed on 2026-11-25 to make room in the CSS budget for the OSINT pivot map. The lazy-load form above is still allowed for the next one.
- Home screen: `public/apple-touch-icon.png` (180px, opaque) is the icon, and the `mobile-web-app-capable` metas in both page heads open the site without browser bars. That is the only full screen an iPhone gets. `public/site.webmanifest` lets Chrome install the site as an app (Dock, taskbar) with `icon-192.png`, `icon-512.png` (rounded tiles) and `icon-maskable-512.png` (full bleed); the CSP allows it with `manifest-src 'self'`. Only the home page links the manifest: its `start_url` would otherwise win over the page a visitor adds, so every other page (`/matrix/` included) is saved at its own address. There is no service worker, so no offline use.
- `/matrix/` is a deliberately unlisted page: `noindex`, no header or footer, and out of the sitemap and navigation (`check:dist` names it in `UNLISTED`). It runs the footer strip's rain full screen (`initRain` in `arcade.ts`), which it loads at once, unlike every other page. Like the other effects it follows the Motion switch, not reduced motion: the switch off leaves a still frame. Only the back link or Escape leaves (a tap does not). The back link and the full-screen button stay hidden until the bottom left corner is hovered, tapped or tabbed into; the button shows only where the browser supports full screen. It is reached by its address (hinted in `public/humans.txt`, which a console line points to), an invisible link in the bottom left corner of the home page's strip, or the Konami code (`src/scripts/egg.ts`, folded into the page script).
- Tests are plain `.mjs` on purpose: `@types/node` is not installed, so they are not type-checked.
- The response headers live in `public/_headers`, and `scripts/check_headers.py` holds the build to them: the exact Content-Security-Policy, HSTS with `preload`, the other security headers, caching set per path and never on `/*` (Cloudflare joins a header that several rules set), and `.well-known/security.txt`, which fails the build once its `Expires` date has passed. Renew `Expires` each year, at most a year ahead. It checks the file, not a live site: `--url` runs the same rules against the deployed site (see CI below).

## CI and supply chain (Phase 5)

Nothing here runs until the repo is on GitHub. Every workflow is in `.github/workflows/` and `scripts/check_workflows.py` (part of `verify`) fails the build if one breaks these rules:

- Every action is pinned to a full commit SHA with a `# vX.Y.Z` comment. Dependabot opens the update pull requests, with a 7-day cooldown on new releases.
- Each workflow starts with `permissions: {}`. A job asks for the one permission it needs, and write permissions live on jobs only.
- `actions/checkout` sets `persist-credentials: false`. No `pull_request_target`.
- `npm ci --ignore-scripts` only, never `npm install`. `npx` is allowed in CI only at an exact version. Lighthouse is a pinned dev dependency, so CI runs it from `node_modules/.bin` and it comes from the lockfile like everything else.

What runs:

| Workflow        | When                   | What it does                                                                                                                                                                                                                                           |
| --------------- | ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `ci.yml`        | push to main, every PR | `npm run verify`, then Lighthouse on nine pages (the five main pages, the Guides hub and three guides) (three runs each, the median judged) held to the budgets in `check_lighthouse.py`.                                                              |
| `codeql.yml`    | push, PR, weekly       | CodeQL for the workflows, JavaScript/TypeScript and Python.                                                                                                                                                                                            |
| `scorecard.yml` | push, weekly           | OpenSSF Scorecard, published for the badge in the README.                                                                                                                                                                                              |
| `release.yml`   | push to main           | Builds and verifies, writes an SBOM (CycloneDX), signs the site tarball (build provenance and SBOM attestations), then deploys that tarball to Cloudflare, checks the live headers, and publishes a GitHub Release with the tarball and SBOM attached. |

Check the deployed site with `python scripts/check_headers.py --url https://jarrettd.com`. It requests the live pages and holds the headers it really sends to the same rules as `dist/_headers`. With only `--url` it does not need a build. Plain http is refused except for localhost.

Settings that are not files, so they are switched on in the repo's Settings on GitHub: secret scanning with push protection, Dependabot alerts and security updates, branch protection on `main` that requires the `Verify` and `Lighthouse budgets` checks, and, if CodeQL's default setup is on, turn it off so it does not clash with `codeql.yml`.

## Deploying (Phase 6)

The site is an assets-only Cloudflare Worker (`wrangler.jsonc`): the `dist/` folder, a custom 404 page, no script. There is no `workers.dev` address and no preview URLs, so the only way in is `jarrettd.com`. `release.yml` deploys on every push to `main`, from the `production` environment. Before shipping, the deploy job runs `gh attestation verify` on the tarball it downloaded, for both the provenance and the SBOM attestation, so nothing that was not built and signed by this workflow can be deployed.

One-time setup, done in the dashboards and not stored in the repo:

1. In Cloudflare, create an API token for this one Worker (edit Workers, plus the custom-domain permission on the `jarrettd.com` zone). Put it in the repo's `production` environment as `CLOUDFLARE_API_TOKEN`, with the account ID as `CLOUDFLARE_ACCOUNT_ID`.
2. In the repo's `production` environment, require a reviewer if you want to approve each deploy, and limit it to the `main` branch.
3. A custom domain cannot be made on a name that already has a CNAME record. The apex must not have one. `www` needs a redirect rule to the apex plus a proxied DNS record.
4. After the first deploy, `python scripts/check_headers.py --url https://jarrettd.com` must pass. The job runs it itself and retries for about two minutes.

## Versions and releases

The site is versioned `1.N.0`, where N is the number of commits on `main`. Every merge is squashed into one commit, so every merge ships one new version: the first one counted, v1.51.0, was commit 8973b40 on 2026-12-06. `release.yml` works the number out and publishes the GitHub Release itself, with the signed site tarball and the SBOM attached, after the deploy succeeds; nobody picks a number or tags by hand. The version lives only in the tag and the release, not in `package.json` (which stays `0.0.0`), so a merge never has to edit a file to bump it. `RELEASE-CHECK.md` records the version each run was done against. To see the current one: `git rev-list --count main`.

## Guides

`/guides/` lists the guides in `src/content/guides/`, grouped by `step` and ordered by `order`; the step names are in `src/lib/guides.ts`. Each file needs `title`, `summary`, `audience`, `step`, `order`, `updated` and at least one entry in `sources`. Code blocks are not syntax highlighted, because highlighting writes `style` attributes. Guides are public: write them for any reader, with no names, machines, personal paths or course references (`tests/guides.test.mjs` fails on a Windows user path, and on any word listed one per line in `info/guides-banned.txt` inside the Git directory; that list is private, so it is never committed, and a checkout without it, such as CI, skips that check), claim only what a listed source or your own testing supports, and set `updated` when you recheck them.

The look of a guide page is in `src/styles/guides.css`. The contents sidebar is built from the guide's `##` and `###` headings, with static links and no script. Plain Markdown covers headings, lists, code and tables; an ordered list shows as numbered step cards. The rest is a few hand-written HTML blocks, each starting at the left edge with a blank line around it: `<div class="tw" tabindex="0" role="region" aria-label="Table: ...">` around a pipe table so a wide table scrolls and can be reached by keyboard, `<div class="def">` for a definition, `<div class="callout security|good|note">` (no class for a tip), `<div class="terms">` for a grid of short terms, and `<div class="flow">` (add `plain` to drop the arrows) inside a `<figure>` with a `<figcaption>`. Raw HTML in a block is not read as Markdown, so write `<b>` and `<code>` there. No `style` attributes and no images from other hosts.

## Dependency overrides

`package.json` pins `css-select`, `css-what` and `domutils` to versions without known security issues, because `svgo` (used by Astro) still asks for older ones. Remove the `overrides` block once a newer `svgo` or Astro no longer needs it, and check `npm audit` after.

## OSINT pivot map data

The pivot map on `/projects/osint-field-guide/` is built from `src/data/osint-pivot-map.json`, a vendored copy of `docs/pivot-map.json` in the public OSINT Field Guide repository (github.com/iijard/osint-field-guide). The site never fetches it at runtime, so the Content Security Policy stays closed, and the counts on the page are read from the file.

To refresh it when the guide changes:

1. Copy `docs/pivot-map.json` from the guide's `main` branch over `src/data/osint-pivot-map.json`.
2. Run `npm run verify`. `tests/pivot-map.test.mjs` checks that every pivot points at a known type, every tool link is an https link into the guide, and the data names no gated tier.
3. Commit it on a branch and open a pull request, like any other change.

## OSINT tool list data

The "All tools" tab on the same page is built from `src/data/osint-tools.json`, a vendored copy of `docs/tools.json` in the same repository. It is read at build time and never fetched, and the counts on the page come from the file.

To refresh it when the guide changes:

1. Copy `docs/tools.json` from the guide's `main` branch over `src/data/osint-tools.json`.
2. Run `npm run verify`. `tests/osint-tools.test.mjs` checks that the counts match the tools, every "Reach from" type exists in the pivot map, and a gated tool carries only its name, section, tier and link. Gated tools are named on the page with one fixed line and nothing else, and never appear in the pivot map.
3. Commit it on a branch and open a pull request, like any other change.
