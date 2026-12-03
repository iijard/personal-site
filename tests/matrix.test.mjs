// The unlisted page at /matrix/ and the ways to find it.

import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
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
