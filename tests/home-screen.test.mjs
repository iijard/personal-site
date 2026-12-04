// What a phone uses when the site is added to its home screen.

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const read = (path) => readFileSync(new URL(path, import.meta.url));

test("the icon is a 180px square PNG with no transparency", () => {
  const png = read("../public/apple-touch-icon.png");
  assert.equal(png.subarray(1, 4).toString(), "PNG");
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [180, 180]);
  assert.ok([2, 3].includes(png[25]), "truecolour or palette, not an alpha colour type");
  assert.ok(!png.includes("tRNS"), "no transparent palette entries");
});

test("every page head names the icon and opens from the home screen without browser bars", () => {
  for (const file of ["../src/layouts/Base.astro", "../src/pages/matrix.astro"]) {
    const head = read(file).toString();
    assert.match(head, /<link rel="apple-touch-icon" href="\/apple-touch-icon\.png" \/>/, file);
    assert.match(head, /<meta name="apple-mobile-web-app-capable" content="yes" \/>/, file);
    assert.match(head, /<meta name="mobile-web-app-capable" content="yes" \/>/, file);
  }
});

test("the web app manifest names the site, its own window and icons that are the sizes they claim", () => {
  const manifest = JSON.parse(read("../public/site.webmanifest"));
  assert.equal(manifest.name, "JD");
  assert.equal(manifest.display, "standalone");
  assert.equal(manifest.start_url, "/");
  assert.ok(manifest.icons.some((icon) => icon.purpose === "maskable"));
  for (const size of ["192x192", "512x512"]) {
    assert.ok(
      manifest.icons.some((icon) => icon.purpose === "any" && icon.sizes === size),
      size,
    );
  }
  for (const icon of manifest.icons) {
    assert.match(icon.src, /^\/[\w-]+\.png$/, "on this site");
    const png = read(`../public${icon.src}`);
    assert.equal(`${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`, icon.sizes, icon.src);
  }
});

test("both page heads link the manifest, the policy lets only this site supply it, and it revalidates", () => {
  for (const file of ["../src/layouts/Base.astro", "../src/pages/matrix.astro"]) {
    assert.match(
      read(file).toString(),
      /<link rel="manifest" href="\/site\.webmanifest" \/>/,
      file,
    );
  }
  const headers = read("../public/_headers").toString().replaceAll("\r", "");
  assert.match(headers, /; manifest-src 'self';/);
  assert.match(headers, /\n\/site\.webmanifest\n {2}Cache-Control: no-cache\n/);
});
