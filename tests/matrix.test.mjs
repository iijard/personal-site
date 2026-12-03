// The unlisted page at /matrix/ and the ways to find it.

import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { glowAt, glyphAt, levelAt, RAMP, rainStreaks, streaks } from "../src/lib/waterfall.ts";
import { initRain } from "../src/scripts/arcade.ts";
import { initEgg } from "../src/scripts/egg.ts";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const page = read("../src/pages/matrix.astro");
const egg = read("../src/scripts/egg.ts");
const footer = read("../src/components/Footer.astro");
const css = read("../src/styles/global.css");
const arcade = read("../src/scripts/arcade.ts");
// The rain page's own part of the lazy file.
const rain = arcade.slice(
  arcade.indexOf("export function initRain"),
  arcade.indexOf("function initGame"),
);

const NETWORK =
  /\b(fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon|importScripts)\b|https?:|new Image|\.src\s*=/;
const HANDLER = /\son[a-z]+\s*=|setAttribute\(\s*["']on/i;

const CODE = [
  "ArrowUp",
  "ArrowUp",
  "ArrowDown",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "ArrowLeft",
  "ArrowRight",
  "b",
  "a",
];

/** A fake browser with just what the egg script touches. */
function install(t) {
  const saved = new Map();
  const set = (name, value) => {
    saved.set(name, Object.getOwnPropertyDescriptor(globalThis, name));
    Object.defineProperty(globalThis, name, { value, configurable: true, writable: true });
  };
  const listeners = [];
  const went = [];
  set("addEventListener", (name, fn) => listeners.push({ name, fn }));
  set("location", { assign: (to) => went.push(to) });
  const logged = t.mock.method(console, "log", () => {});
  t.after(() => {
    for (const [name, descriptor] of saved) {
      if (descriptor) Object.defineProperty(globalThis, name, descriptor);
      else delete globalThis[name];
    }
  });
  initEgg();
  return {
    listeners,
    went,
    logged,
    type: (...keys) => {
      for (const key of keys) listeners[0].fn({ key });
    },
  };
}

test("the egg script adds one keydown listener and logs the console clue", (t) => {
  const dom = install(t);
  assert.deepEqual(
    dom.listeners.map((l) => l.name),
    ["keydown"],
  );
  assert.deepEqual(
    dom.logged.mock.calls.map((call) => call.arguments),
    [["Wake up... /humans.txt"]],
  );
});

test("the full Konami code goes to /matrix/, and nowhere else", (t) => {
  const dom = install(t);
  dom.type(...CODE);
  assert.deepEqual(dom.went, ["/matrix/"]);
});

test("it works with Caps Lock, and after stray or repeated keys", (t) => {
  const dom = install(t);
  dom.type("x", "ArrowUp", ...CODE.slice(0, 8), "B", "A");
  assert.deepEqual(dom.went, ["/matrix/"]);
});

test("a partial or broken sequence goes nowhere, and a key event with no key is harmless", (t) => {
  const dom = install(t);
  dom.type(...CODE.slice(0, 9));
  dom.type("x", "a");
  dom.type(...CODE.slice(1));
  dom.type(undefined);
  assert.deepEqual(dom.went, []);
});

test("the egg script makes no network calls, uses no inline handlers and only goes to the egg page", () => {
  assert.doesNotMatch(egg, NETWORK);
  assert.doesNotMatch(egg, HANDLER);
  assert.deepEqual(
    [...egg.matchAll(/location\.\w+\(([^)]*)\)/g)].map((m) => m[1]),
    ['"/matrix/"'],
  );
});

test("the page script starts the egg routes on every page", () => {
  assert.match(read("../src/scripts/interactive.ts"), /^initEgg\(\);$/m);
});

test("the egg page is noindex, has no inline handlers, styles or scripts, and has a way back", () => {
  assert.match(page, /<meta name="robots" content="noindex"/);
  assert.doesNotMatch(page, HANDLER);
  assert.doesNotMatch(page, /\sstyle=|<style/i);
  // The layout loads the very same component, so the build keeps the page script one file.
  assert.doesNotMatch(page, /<script\s*>/i);
  assert.match(page, /<SiteScript \/>/);
  assert.match(read("../src/layouts/Base.astro"), /<SiteScript \/>/);
  assert.match(
    read("../src/components/SiteScript.astro"),
    /import "\.\.\/scripts\/interactive\.ts";/,
  );
  assert.match(page, /<a class="rain-back" href="\/">back to site<\/a>/);
  assert.match(page, /<div class="waterfall" aria-hidden="true"><\/div>/);
  assert.doesNotMatch(page, /<(Header|Footer|Base|Page)\b/);
});

test("the egg page's script reuses the footer rain and makes no network calls", () => {
  assert.ok(rain.length > 0);
  assert.match(rain, /initWaterfall\(/);
  assert.doesNotMatch(rain, NETWORK);
  assert.doesNotMatch(rain, HANDLER);
  assert.deepEqual(
    [...rain.matchAll(/location\.\w+\(([^)]*)\)/g)].map((m) => m[1]),
    ['"/"'],
  );
  // Reduced motion, like the Motion switch, leaves one still frame.
  assert.match(rain, /ambient: mode\.fades/);
});

test("the shared footer holds a real link to the egg page, labelled and visible on focus", () => {
  const link = footer.match(/<a class="rabbit"[^>]*>/)?.[0] ?? "";
  assert.match(link, /href="\/matrix\/"/);
  assert.match(link, /aria-label="Follow the white rabbit \(hidden page\)"/);
  assert.doesNotMatch(footer, /\{game && [^}]*rabbit/, "it is on every page, not only home");
  assert.match(css, /\.rabbit:focus-visible[^{]*\{\s*opacity: 1;/);
  for (const layout of ["Base"]) {
    assert.match(read(`../src/layouts/${layout}.astro`), /<Footer game=\{home\} \/>/);
  }
});

test("the egg path is in no sitemap and no navigation", () => {
  assert.doesNotMatch(read("../src/pages/sitemap.xml.ts"), /matrix/);
  assert.doesNotMatch(read("../src/components/Header.astro"), /matrix/);
  const components = readdirSync(new URL("../src/components/", import.meta.url));
  for (const name of components.filter((n) => n !== "Footer.astro")) {
    assert.doesNotMatch(read(`../src/components/${name}`), /\/matrix/, name);
  }
});

test("humans.txt carries the clue", () => {
  assert.ok(existsSync(new URL("../public/humans.txt", import.meta.url)));
  assert.equal(
    read("../public/humans.txt").replaceAll("\r", ""),
    "Wake up. Follow the white rabbit: /matrix/\n",
  );
});

/** The rain page in a fake browser: the page element, its back link and the rain's mount (absent). */
function rainPage() {
  const on = new Map();
  const classes = new Set();
  const shows = [];
  const link = {
    animate: (frames, ms) => {
      const show = { frames, ms, cancelled: false, cancel: () => (show.cancelled = true) };
      shows.push(show);
      return show;
    },
  };
  const page = {
    classList: { add: (name) => classes.add(name) },
    querySelector: (selector) => (selector === ".rain-back" ? link : null),
    addEventListener: (name, fn) => on.set(name, fn),
  };
  return { page, on, classes, shows };
}

test("the way back shows on arrival, then again whenever the pointer moves", (t) => {
  const saved = Object.getOwnPropertyDescriptor(globalThis, "addEventListener");
  globalThis.addEventListener = () => {};
  t.after(() =>
    Object.defineProperty(
      globalThis,
      "addEventListener",
      saved ?? { value: undefined, configurable: true, writable: true },
    ),
  );
  const { page, on, classes, shows } = rainPage();
  initRain(page, () => {});
  assert.deepEqual([...classes], ["hush"]);
  assert.equal(shows.length, 1, "shown once on arrival");
  assert.equal(shows[0].frames.at(-1).opacity, 0, "and it fades away");
  on.get("pointermove")();
  assert.equal(shows.length, 2);
  assert.ok(shows[0].cancelled, "only one fade runs at a time");
  assert.ok(!shows[1].cancelled);
});

test("the way back is hidden only once the script runs, and shows on hover and focus", () => {
  assert.match(css, /\.rain-page\.hush \.rain-back \{\s*opacity: 0;/);
  assert.match(
    css,
    /\.rain-page\.hush \.rain-back:hover,\s*\.rain-page\.hush \.rain-back:focus-visible \{\s*opacity: 1;/,
  );
  assert.doesNotMatch(
    css,
    /\n\.rain-back \{[^}]*opacity: 0/,
    "without JavaScript it stays visible",
  );
});

test("the rain page's symbols are the site's own, and each cell flickers between them", () => {
  const seen = new Set();
  for (let t = 0; t < 20; t += 0.25) seen.add(glyphAt(3, 7, t));
  assert.ok(seen.size > 3, "one cell changes over time");
  // The ramp without its space, with a 9 where the 8 is.
  const all = new Set();
  for (let row = 0; row < 500; row++) all.add(glyphAt(1, row, 0));
  assert.deepEqual([...all].sort(), [...RAMP.slice(1).replace("8", "9")].sort());
  for (const glyph of seen) assert.ok(all.has(glyph), glyph);
});

test("a stream has one bright head and a trail that only gets fainter behind it", () => {
  const column = [{ speed: 1, tail: 10, period: 100, phase: 20 }];
  assert.equal(glowAt(column, 20, 0), 1);
  assert.equal(glowAt(column, 21, 0), 0, "nothing ahead of the head");
  assert.equal(glowAt(column, 10, 0), 0, "nothing past the tail");
  const trail = [19, 18, 17, 16, 15, 14, 13, 12, 11].map((row) => glowAt(column, row, 0));
  for (const [i, glow] of trail.entries())
    assert.ok(glow > 0 && glow < (trail[i - 1] ?? 1), `${i}`);
});

test("the rain page is fuller than the footer strip but still calm; the strip keeps its look", () => {
  const rows = 60;
  const filled = (make, at) => {
    let n = 0;
    for (let col = 0; col < 80; col++) {
      const column = make(col, rows);
      for (let row = 0; row < rows; row++) if (at(column, row, 6)) n++;
    }
    return n / (80 * rows);
  };
  const full = filled(rainStreaks, glowAt);
  assert.ok(full > 0.15 && full < 0.35, `${full}`);
  assert.ok(full > 1.5 * filled(streaks, levelAt));
  for (const s of rainStreaks(5, rows)) assert.ok(s.speed >= 4 && s.speed <= 12);
  assert.match(rain, /initWaterfall\([\s\S]*?\},\s*true,?\s*\);/);
  assert.match(arcade, /initWaterfall\(env\);/, "the footer strip is still the plain one");
});
