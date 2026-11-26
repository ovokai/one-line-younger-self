// One Line to Your Younger Self — entrypoint
//
// Writes the single line to /output/entry.txt (the path the grader
// reads). If /output is not writable in the current environment,
// falls back to ./output/entry.txt so a local run still works.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

// The line itself: one breath, one image, no second sentence.
const LINE =
  "Memorize your mother's laugh in the kitchen this Christmas; someday you will ache to stand in that room one more time.";

const MAX_CHARS = 200;

// Tidy the raw line before it is checked or written: collapse any run
// of spaces into one and trim the ends, so what is graded is exactly
// the line as intended, with no stray whitespace.
function normalize(raw: string): string {
  return raw.replace(/[ \t]+/g, " ").trim();
}

// Check the line against the gate's rules before writing anything:
// UTF-8 text, 1..200 characters, not only whitespace, a single line.
// Characters are counted by code point, the way the gate counts them.
function validate(line: string): string[] {
  const problems: string[] = [];
  const chars = [...line].length;
  if (chars === 0) {
    problems.push("line is empty");
  }
  if (line.trim().length === 0) {
    problems.push("line is only whitespace");
  }
  if (chars > MAX_CHARS) {
    problems.push(`line is ${chars} characters, over the ${MAX_CHARS} cap`);
  }
  if (line.includes("\n") || line.includes("\r")) {
    problems.push("line must be a single line");
  }
  return problems;
}

// Write the text to the first target that accepts it.
function writeEntry(targets: string[], text: string): string {
  let lastError: unknown = null;
  for (const target of targets) {
    try {
      mkdirSync(dirname(target), { recursive: true });
      writeFileSync(target, text, "utf8");
      return target;
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError instanceof Error ? lastError : new Error("no writable target");
}

function main(): void {
  const line = normalize(LINE);
  const problems = validate(line);
  if (problems.length > 0) {
    console.error(`entry line failed validation: ${problems.join("; ")}`);
    process.exit(1);
  }
  const targets = ["/output/entry.txt", join(process.cwd(), "output", "entry.txt")];
  const written = writeEntry(targets, line);
  console.log(`wrote ${[...line].length} characters to ${written}`);
  console.log(line);
}

main();
