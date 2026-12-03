/**
 * The rules of the falling symbols, in the footer strip and on the full-screen rain page: which
 * symbol sits in which cell at a given moment, and how lit it is. Pure and deterministic, with no
 * DOM, clock or randomness (a fixed integer hash stands in for it), so a frame can be replayed and
 * tested. Each column carries two streams, every one with its own speed, length and gap, with a
 * bright head and a trail that fades behind it, while the symbols flicker in place.
 *
 * Only ../scripts/waterfall.ts may import this file: the lazy chunk cannot share code with the page
 * script, so the bundler has to fold it into the chunk (check:dist refuses a chunk that imports).
 * That is also why the ramp is written out here instead of imported from ascii-field.ts. A test
 * keeps the two equal.
 */

/** The hero's density ramp, thinnest to densest. Index 0 is a space and is never drawn. */
export const RAMP = " .:-=+xX#9@";
export const TOP = RAMP.length - 1;

/** Width and height of one cell, in CSS px. */
export const PITCH = 14;

/** Streams are spaced as if the field were at least this many rows high, so the short strip is no
    busier than the full page. */
const MIN_SPAN = 48;

export interface Streak {
  /** Rows per second. */
  speed: number;
  /** Cells from the head back to the faintest symbol. */
  tail: number;
  /** Rows between one pass of this stream and the next: the field, the tail and a gap. */
  period: number;
  /** Where in its pass the stream starts, in rows. */
  phase: number;
}

/** A 32-bit integer mix, then scaled to [0, 1). The same input always gives the same number. */
export function hash(n: number): number {
  let h = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

/** The streams of one column on a field `rows` high. */
export function streaks(col: number, rows: number): Streak[] {
  const span = Math.max(rows, MIN_SPAN);
  return [0, 1].map((k) => {
    const seed = (col * 2 + k) * 7 + 3;
    const tail = 6 + Math.floor(hash(seed + 1) * 11); // 6 to 16
    const period = span + tail + 8 + Math.floor(hash(seed + 2) * span * 0.6);
    return { speed: 4 + hash(seed) * 8, tail, period, phase: hash(seed + 3) * period };
  });
}

/** How lit a cell is: 0 empty, 1 the head of a stream, in between the trail behind it. */
export function glowAt(column: readonly Streak[], row: number, t: number): number {
  let best = 0;
  for (const s of column) {
    const behind = Math.floor((t * s.speed + s.phase) % s.period) - row;
    if (behind < 0 || behind >= s.tail) continue;
    const glow = behind ? 0.75 * (1 - behind / s.tail) + 0.05 : 1;
    if (glow > best) best = glow;
  }
  return best;
}

/** The symbol in a cell: any of the ramp's but the space, changing at the cell's own pace. */
export function glyphAt(col: number, row: number, t: number): string {
  const cell = col * 4096 + row;
  const turn = Math.floor(t * (0.2 + hash(cell) * 1.5) + hash(cell + 1));
  return RAMP.charAt(1 + Math.floor(hash(cell * 31 + turn) * TOP));
}
