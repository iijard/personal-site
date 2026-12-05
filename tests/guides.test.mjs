import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const dir = new URL("../src/content/guides/", import.meta.url);
const files = readdirSync(dir).filter((name) => name.endsWith(".md"));

// The guides are rewritten from private notes. Personal paths must never ship, and that is checked
// everywhere. The other words to keep out are private themselves, so they are not in this
// repository: list them one per line in info/guides-banned.txt inside the Git directory, which is
// never pushed. A checkout without that file, such as CI, skips them. Matching ignores letter case.
const paths = ["C:\\Users"];

function privateWords() {
  try {
    const root = fileURLToPath(new URL("../", import.meta.url));
    const options = { cwd: root, encoding: "utf8" };
    const gitDir = execFileSync("git", ["rev-parse", "--git-common-dir"], options).trim();
    const list = readFileSync(resolve(root, gitDir, "info/guides-banned.txt"), "utf8");
    return list.split(/\r?\n/).filter((line) => line.trim() !== "");
  } catch {
    return [];
  }
}

const words = privateWords();

// A doubled backslash, as in a regular expression inside a code block, counts as one.
function found(name, list) {
  const text = readFileSync(new URL(name, dir), "utf8").replaceAll("\\\\", "\\").toLowerCase();
  return list.filter((word) => text.includes(word.toLowerCase()));
}

test("all six guides are there", () => {
  assert.deepEqual(files.toSorted(), [
    "containers-and-docker.md",
    "forensics.md",
    "networking-and-privacy.md",
    "powershell-hunting.md",
    "pre-launch-review.md",
    "siem.md",
  ]);
});

for (const name of files) {
  test(`${name} holds no personal path`, () => {
    assert.deepEqual(found(name, paths), []);
  });

  test(`${name} holds no private word`, { skip: words.length === 0 && "no local list" }, () => {
    assert.deepEqual(found(name, words), []);
  });
}
