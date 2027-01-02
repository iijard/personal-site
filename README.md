# jarrettd.com

[![CI](https://github.com/iijard/personal-site/actions/workflows/ci.yml/badge.svg)](https://github.com/iijard/personal-site/actions/workflows/ci.yml) [![OpenSSF Scorecard](https://api.scorecard.dev/projects/github.com/iijard/personal-site/badge)](https://scorecard.dev/viewer/?uri=github.com/iijard/personal-site)

Source for [jarrettd.com](https://jarrettd.com): a static, hardened personal portfolio built with Astro and hosted at the edge. No server code, no third-party requests at runtime, and a strict Content Security Policy.

Releases are versioned `1.N.0`, where N is the number of commits on `main`; each one is on the [Releases page](https://github.com/iijard/personal-site/releases) with its signed build and SBOM.

Rules, commands and build checks are in [CONTRIBUTING.md](CONTRIBUTING.md). The short version:

```
npm ci --ignore-scripts
npm run verify
```

## Licence

The code is under the [MIT licence](LICENSE). The writing, pictures, name and likeness on the site (the writeups, page text, the ASCII face and the JD mark) are not covered by it and stay all rights reserved. The two fonts keep their own SIL Open Font License, with the licence files in `public/fonts/`.

Built, tested, and hardened with help from Claude Code and Codex.
