// cats-honest-review — entry for make.fun.
// The entry is one sentence: a cat's honest review of its human, rated
// like a product review — food service 2 stars, laptop bed 5 stars, and
// a human who opens doors yet bans the 3am zoomies. The setup is the
// star-rating format; the twist is the final clause, where the generous
// reviewer turns on the one house rule it cannot forgive.
//
// This program validates the line against the sealed gate (1..120 UTF-8
// characters, not only whitespace, a single line, exactly one sentence),
// writes it to $MAKEFUN_OUTPUT_DIR/entry.txt (default /output/entry.txt),
// then reads it back and verifies byte-for-byte what the judge will read.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

export const ENTRY =
  "Food service: 2 stars, always late; laptop bed: 5 stars; human: tolerable, opens doors, then bans my 3am zoomies.";

// The sealed gate from the competition kit: 1 to 120 characters.
const MAX_CHARS = 120;

function validate(text: string): void {
  const chars = [...text];
  if (chars.length < 1 || chars.length > MAX_CHARS) {
    throw new Error(
      `entry must be 1..${MAX_CHARS} characters, got ${chars.length}`,
    );
  }
  if (text.trim().length === 0) {
    throw new Error("entry must not be only whitespace");
  }
  if (text !== text.trim()) {
    throw new Error("entry must not have leading or trailing whitespace");
  }
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("entry must be a single line");
  }
  // One sentence: exactly one sentence-ending mark, at the very end.
  const terminators = text.match(/[.!?]/g) ?? [];
  if (terminators.length !== 1 || !/[.!?]$/.test(text)) {
    throw new Error("entry must be exactly one sentence");
  }
}

function main(): void {
  validate(ENTRY);
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, ENTRY, "utf8");
  // Read it back and verify byte-for-byte what the judge will read.
  const back = readFileSync(outPath, "utf8");
  if (back !== ENTRY) {
    throw new Error("round-trip mismatch writing entry.txt");
  }
  validate(back);
  const bytes = Buffer.byteLength(ENTRY, "utf8");
  console.log(
    `wrote ${[...ENTRY].length} characters (${bytes} bytes) to ${outPath}`,
  );
}

main();
