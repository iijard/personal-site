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
