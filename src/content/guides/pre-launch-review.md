---

title: Pre-Launch Review
summary: One release routine for anything you ship, with fifteen checks every project passes and a track for each kind of software.
audience: Anyone about to release a website, app, command-line tool or game.
color: green
step: 4
order: 6
updated: 2026-12-06
sources:

- title: OWASP Application Security Verification Standard (ASVS)
  url: https://asvs.owasp.org/
- title: OWASP Top 10:2025
  url: https://top10.owasp.org/2025/
- title: OWASP API Security Top 10, 2023
  url: https://api-security.owasp.org/editions/2023/en/0x11-t10/
- title: OWASP Web Security Testing Guide
  url: https://owasp.org/projects/web-security-testing-guide
- title: OWASP Mobile Application Security (MASVS and MASTG)
  url: https://mas.owasp.org/
- title: "RFC 9116: security.txt"
  url: https://www.rfc-editor.org/info/rfc9116/
- title: HSTS preload list submission
  url: https://hstspreload.org/
- title: SLSA, Supply-chain Levels for Software Artifacts
  url: https://slsa.dev/
- title: Sigstore documentation
  url: https://docs.sigstore.dev/
- title: OpenSSF Scorecard
  url: https://scorecard.dev/
- title: "GitHub Docs: secure use of GitHub Actions"
  url: https://docs.github.com/en/actions/reference/security/secure-use
- title: "Trivy security advisory: the March 2026 supply-chain compromise"
  url: https://github.com/aquasecurity/trivy/security/advisories/GHSA-69fq-xp46-6x23
- title: ZAP ownership
  url: https://www.zaproxy.org/docs/zap-ownership/
- title: MDN HTTP Observatory FAQ
  url: https://developer.mozilla.org/en-US/observatory/docs/faq
- title: "OpenAI: Codex Security research preview"
  url: https://openai.com/index/codex-security-now-in-research-preview/
- title: "Claude Code Docs: the Claude Security plugin"
  url: https://code.claude.com/docs/en/claude-security
- title: Cloudflare security-audit skill
  url: https://github.com/cloudflare/security-audit-skill
- title: Betterleaks
  url: https://github.com/betterleaks/betterleaks
- title: Pentest-Tools.com pricing
  url: https://pentest-tools.com/pricing
- title: Apple Developer Program membership details
  url: https://developer.apple.com/programs/whats-included/
- title: Steam Direct fee
  url: https://partner.steamgames.com/doc/gettingstarted/appfee

---

Run this routine once for every release of anything you ship, and keep one finished record per
release. Every project passes the same checks. Only the extra track changes.

## How to use it

1. **Pick your tracks.** Every project does the shared checks. Then add the tracks that fit. A
   site with a sign-in is a website and a web app. A game with a browser build is a game and a
   website.
2. **Work from cheap to expensive.** Local checks first, then code review, then the scanners that
   need a running site or a deployed build.
3. **Tick only with evidence.** A tick means you have a link, a command output or a screenshot,
   dated, for this version.
4. **Apply the go or no-go rule** near the end of this page.
5. **Save the run record** in the project, for example as `RELEASE-CHECK.md`. It is your proof,
   and the starting point for the next release.

<div class="callout security">
<p><b>Only test what you own.</b> ZAP, Nuclei, Burp Suite, sqlmap and online scanners are for your own systems, or ones you have written permission to test. Services that take an upload, such as VirusTotal, can share your file with others, so never upload private builds.</p>
</div>

## Every project: fifteen checks

1. **Tests pass from a clean checkout.** Unit tests, integration tests, lint and type checks run
   in your build service, not only on your computer.
2. **Dependencies are audited.** `npm audit`, `pip-audit` or OSV-Scanner shows no known high or
   critical problem. The lock file is committed and versions are pinned.
3. **The secrets scan is clean.** Scan the files and the whole version history with Gitleaks,
   Betterleaks or TruffleHog. A secret that was ever committed is replaced, not just deleted.
4. **The code scan is clean.** A static analysis tool such as CodeQL or Semgrep finds nothing
   high or critical, or each finding has a written reason.
5. **An AI security review is done and every finding is sorted.** Use at least two different
   tools. A finding is a lead: check it, then fix it or write down why not.
6. **Risky code has a second reviewer.** Anything touching sign-in, payments, files, encryption
   or networking is read by someone, or something, other than its author.
7. **The build and supply chain are locked down.** The main branch is protected and requires
   checks. Third-party build actions are pinned to full commit hashes. The release is built by
   your build service, with a software bill of materials (SBOM, a list of everything inside) and
   a signature or provenance record that you verify.
8. **Accounts and tokens are safe.** Two-factor sign-in on every account that can publish: domain
   registrar, host, code repository, app store and package registry. Tokens have only the rights
   they need, and their expiry dates are in your calendar.
9. **Licences are checked.** The licences of your dependencies and assets fit how you ship, and
   required notices are included.
10. **Privacy is reviewed.** You can list what data is collected, where it is stored and which
    third-party scripts or libraries can see it. No personal data goes into logs.
11. **A threat model is written.** Half a page: what you protect, who might attack it, and what
    you do not defend against.
12. **A backup has been restored once, and rollback rehearsed.** A backup you have never restored
    is a guess. You know how to undo the release in minutes.
13. **Monitoring is on.** Uptime or crash reporting is running, and alerts reach a place you
    read.
14. **There is a security contact and an incident plan.** A `SECURITY.md` file or a
    `security.txt` file says how to report a problem. You know what you would do first.
15. **A stranger can build, run and check it from the README.** Include a changelog and how to
    verify a release signature.

## Track: website

For a static site, a marketing site, a portfolio or documentation.

- **Speed budget.** Lighthouse meets your targets on mobile and desktop. Run it three times on
  the built site and take the middle result.
- **PageSpeed Insights on the live address.** It adds data from real visitors once there is
  enough traffic.
- **Security headers.** A strong Content Security Policy (the browser rule for what a page may
  load), without `unsafe-inline` or `unsafe-eval` unless you can say why. Also set framing,
  referrer, permissions and content-type headers. securityheaders.com grades them.
- **MDN HTTP Observatory.** It checks headers only, not the encryption setup, and anyone can see
  a domain's scan history.
- **Encryption setup.** SSL Labs grades it. Aim for A or better: TLS 1.2 or newer, a complete
  certificate chain and no weak ciphers. Add a CAA record, which says who may issue
  certificates for your domain.
- **Strict transport security (HSTS).** A lifetime of at least a year, covering subdomains. Join
  the browser preload list last, because leaving it is slow.
- **Domain and email records.** SPF, DKIM and DMARC set to quarantine or reject, DNSSEC where
  your registrar offers it, and no forgotten subdomains pointing nowhere.
- **Accessibility.** An automated checker shows no violations. Also use the site with only a
  keyboard, at 200% zoom and in every colour theme.
- **Works everywhere it should.** With JavaScript off, in three browsers, at phone width, with no
  console errors.
- **Links and discovery.** No broken links; a sitemap, a robots file, titles, descriptions and a
  real "not found" page.
- **Outside requests.** List every third-party request and cookie. Each is intended or removed.
- **Nothing leaks from the server.** No exposed `.git` folder, `.env` file, backup, source map or
  directory listing.
- **Host settings.** Review your host's security report, turn on two-factor sign-in and lock the
  domain against transfer.

## Track: web app or API

For anything with accounts, a database or a programming interface.

- **Walk through OWASP ASVS**, a checklist of security requirements. Level 1 for everything,
  level 2 if the app holds sensitive data. Map findings to the OWASP Top 10.
- **Sign-in is sound.** Passwords are stored with Argon2 or bcrypt, multi-factor sign-in is
  offered, repeated guesses are limited, session cookies are `Secure`, `HttpOnly` and
  `SameSite`, and signing out really ends the session.
- **Test permissions as someone else.** Call every endpoint as another user and as nobody,
  including admin pages. Reaching another person's record by changing an ID is a common flaw.
- **Test input and output.** SQL injection, cross-site scripting, server-side request forgery,
  path traversal and file upload limits.
- **API checks.** Use the OWASP API Security Top 10, test with generated input (for example
  Schemathesis), limit request rates and page sizes, and send no extra fields in responses.
- **Dynamic scan.** An authenticated ZAP scan on a test copy, plus a manual pass with Burp Suite
  on sign-in and anything involving money.
- **Browser protections and errors.** Check cross-origin rules, request forgery protection and
  the content policy. Error pages never show internal details.
- **Secrets.** Keep them in server settings, never in code sent to the browser, and test that you
  can replace them.
- **Load test.** For example with k6, at twice the expected peak.
- **Data safety.** Database changes can be reversed, data is encrypted in transit and at rest,
  and restoring a backup has been tested.
- **Logging.** Record sign-ins and permission failures, never secrets, and alert on repeated
  failures.
- **Containers and servers.** Scan images and infrastructure files (Trivy, Grype or Checkov) and
  harden the server (Lynis or a CIS Benchmark).

## Track: mobile app

- Choose a level of the OWASP mobile standard (MASVS) and run its tests (MASTG). Write down what
  does not apply.
- Scan the packaged app, for example with MobSF, and fix or explain high findings.
- Store no secrets in plain text. Use the system's protected key store and keep sensitive data
  out of backups.
- Use only encrypted connections with certificate checks, and record your decision on certificate
  pinning.
- Ask for the fewest permissions, and make the store's privacy form match what the app does.
- Ship with debugging off and no secrets in logs.
- Check that crafted links from another app cannot trigger actions.
- Test on real devices, including the slowest one you support, offline and with an interrupted
  install.
- Back up signing keys and read the store rules.
- The server behind the app also passes the web app track.

## Track: desktop or command-line software

- **Sign releases.** Code signing on Windows, signing and notarization on macOS, and a tool such
  as cosign, minisign or GPG on Linux. Verify on a clean computer.
- **Updates are safe.** Signed, sent over an encrypted connection, no silent downgrade, and a way
  back.
- **The installer behaves.** It installs and removes cleanly on a fresh virtual machine, asks for
  administrator rights only if needed and leaves nothing running.
- **Antivirus false alarms are checked**, and reported to the vendors.
- **List what you ship**: an SBOM and a dependency audit.
- **Fuzz and sanitize** anything that reads files or network data: AFL++, libFuzzer or
  cargo-fuzz, with AddressSanitizer or Valgrind.
- **Use the least privilege.** Safe temporary files, no folders anyone can write to, no commands
  built from raw input, and no secrets in command arguments or logs.
- **Network.** Listen only on your own computer unless you must, and require authentication on
  local ports.
- **Usage data is opt-in and documented.**
- **Publish checksums** and say in the README how to check them.

## Track: game

- Edited save or settings files cannot crash the game or grant exploits. Saves are versioned and
  backed up.
- Never trust the player's copy. With leaderboards or multiplayer, the server checks everything.
- Measure frame time, including the slowest 1% of frames, on the weakest computer you support.
  Run it for an hour to catch memory growth.
- Add crash reporting, keep analytics opt-in and collect no personal data.
- Review third-party libraries and keep licences for art, fonts and music.
- Complete the platform's release checklist, age rating and privacy forms.
- Check key rebinding, controllers, colour-blind options, subtitles and flashing-light warnings.
- Playtest on a clean computer: install, first run, offline, unusual resolutions, switching
  windows, save and quit.
- If you ship native code or mods, fuzz the code and wall off the mod loader.
- A browser build also passes the website track.

## Go or no-go

<div class="tw" tabindex="0" role="region" aria-label="Table: Finding, Rule, Evidence to keep">

| Finding                      | Rule                                                                            | Evidence to keep           |
| ---------------------------- | ------------------------------------------------------------------------------- | -------------------------- |
| Critical or high, still open | No-go. Fix it, then run the tool that found it again.                           | The scan before and after  |
| Medium                       | Fix it, or write a dated acceptance that says why and when you will look again. | The note in the run record |
| Low or informational         | Log it. Fix it when convenient.                                                 | One line                   |
| A tool could not run         | Say so. A gap you wrote down is better than a pass you did not earn.            | "Not run: reason"          |

</div>

### Reviewing the reviewers

- Two different tools beat one tool run twice. Pair a classic code scanner with an AI reviewer.
- Reproduce a finding, or read the code, before you change anything.
- For risky code, the reviewer should not be the author.
- Run the checks again after every fix.
- Never paste secrets into a scanner or an AI tool. If one leaks, replace it.
- Pin your tools too. In March 2026 attackers rewrote version tags of Trivy's build action to
  point at malicious code. Pinning to a full commit hash protects you, as long as the commit you
  pin is a good one.

## After launch

Within a day of going live, run the online scanners again on the real address, load every main page, use the main feature and confirm that monitoring sees it. Tag the release and save the run record. Then keep to a rhythm:

<div class="tw" tabindex="0" role="region" aria-label="Table: When, What">

| When               | What                                                                                       |
| ------------------ | ------------------------------------------------------------------------------------------ |
| Weekly             | Review or merge dependency update pull requests.                                           |
| Monthly            | Repeat the header and encryption checks and look at uptime history.                        |
| Quarterly          | Run the whole routine again, including the AI reviews, and restore a backup.               |
| Before they expire | Access tokens, `security.txt`, certificates, domain registration and signing certificates. |
| After any incident | Replace what was exposed, write down what happened and add the missing check.              |

</div>

## The tools

Costs and licences were noted in late 2026. Check them again before relying on one.

<div class="tw" tabindex="0" role="region" aria-label="Table: Tool, Tests, Track, Cost and licence">

| Tool                                       | Tests                                                       | Track         | Cost and licence                                                                             |
| ------------------------------------------ | ----------------------------------------------------------- | ------------- | -------------------------------------------------------------------------------------------- |
| Lighthouse                                 | Speed, accessibility, SEO, best practices                   | Website       | Free, open source                                                                            |
| PageSpeed Insights                         | Lighthouse plus real-visitor data                           | Website       | Free, closed service                                                                         |
| Security Headers (securityheaders.com)     | HTTP header grade                                           | Website       | Free, closed service                                                                         |
| MDN HTTP Observatory                       | Header checks only. It replaced Mozilla Observatory in 2024 | Website       | Free                                                                                         |
| SSL Labs Server Test                       | Encryption setup and certificate                            | Website       | Free, closed service                                                                         |
| axe, Pa11y, WAVE                           | Accessibility                                               | Website, app  | Free (the WAVE programming interface is paid)                                                |
| ZAP by Checkmarx                           | Dynamic scan: proxy and scanner                             | Website, app  | Free, open source (left OWASP in 2023)                                                       |
| Nuclei                                     | Template-based exposure and vulnerability checks            | Website, app  | Free, open source; your own targets only                                                     |
| Pentest-Tools.com                          | Cloud website scanner                                       | Website, app  | Free plan: 5 assets a month, account needed; commercial, closed; your own targets only       |
| Burp Suite Community                       | Manual web testing proxy                                    | App           | Free, closed; no automated scanner                                                           |
| Schemathesis                               | API fuzzing from an OpenAPI file                            | App           | Free, open source                                                                            |
| OWASP ASVS, Top 10 and API Top 10          | Checklists to test against                                  | App           | Free                                                                                         |
| k6                                         | Load testing                                                | App           | Free, open source (AGPL)                                                                     |
| npm audit, pip-audit, OSV-Scanner          | Known-vulnerable dependencies                               | All           | Free, open source                                                                            |
| Gitleaks, Betterleaks, TruffleHog          | Secrets in code and history                                 | All           | Free. Betterleaks comes from the author of Gitleaks. TruffleHog is AGPL                      |
| CodeQL                                     | Static code analysis                                        | All           | Free for public repositories; paid for private                                               |
| Semgrep CE                                 | Static code analysis                                        | All           | Engine open source (LGPL); the bundled rules are for internal use only                       |
| OpenSSF Scorecard                          | Repository security habits                                  | All           | Free, open source                                                                            |
| Syft and Grype                             | An SBOM, and vulnerabilities found from it                  | All           | Free, open source                                                                            |
| Sigstore cosign and SLSA provenance        | Signed builds you can verify                                | All           | Free, open                                                                                   |
| Trivy, Checkov                             | Containers and infrastructure files                         | App, desktop  | Free, open source. Trivy's build action was compromised in March 2026, so pin a safe version |
| Claude Security (plugin)                   | AI scan of a repository or diff, drafts patches             | All           | Needs a paid plan or API access; closed; counts toward usage                                 |
| Codex Security (formerly Aardvark)         | AI code scan from OpenAI                                    | All           | Closed; research preview on paid plans                                                       |
| Cloudflare security-audit skill            | Six-phase AI audit run in your coding agent                 | All           | Free skill (MIT); you pay for model use                                                      |
| Hardenize                                  | Encryption, DNS and email monitoring                        | Website       | Paid plans only; closed                                                                      |
| MobSF                                      | Static and dynamic mobile scan                              | Mobile        | Free, open source (GPL); your own apps                                                       |
| OWASP MASVS and MASTG                      | Mobile standard and test guide                              | Mobile        | Free                                                                                         |
| Frida, objection                           | Runtime testing of mobile apps                              | Mobile        | Free, open source; your own apps only                                                        |
| VirusTotal                                 | Many antivirus engines at once                              | Desktop       | Free; uploads are shared, so never upload private builds                                     |
| signtool, Apple notarization               | Code signing                                                | Desktop       | Tool free; certificate paid; Apple Developer Program $99 a year                              |
| AFL++, libFuzzer, ASan, Valgrind           | Fuzzing and memory errors                                   | Desktop, game | Free, open source                                                                            |
| Unity Profiler, Unreal Insights, RenderDoc | Game performance                                            | Game          | Free tiers                                                                                   |
| Steamworks pre-release checklist           | Store and build requirements                                | Game          | Free; $100 fee per game                                                                      |
| Lynis, CIS Benchmarks                      | Server hardening audit                                      | App           | Lynis free (GPL); CIS documents free with registration                                       |

</div>

## The run record

Copy this into your project and fill it in for each release.

```text
Release check
Project:
Version or commit:
Date:
Reviewer:
Tracks:

Check                       Pass / fail / not run    Evidence
Tests
Dependencies
Secrets
Code scan
AI review
...

Open findings (severity, decision, review date):

Decision: go / no-go / go with accepted risks
```
