#!/usr/bin/env node
// What a rewrite of a document lost. Condensing or restyling prose drops the code map along with
// the padding — a chapter rewritten "in plain words" came back half as long and without the names
// of the code it described. This lists every fact of the old text that the new text no longer
// carries, so each one is put back or dropped on purpose (rules §4).
//
//   node doc-facts.js <file>                  the working copy against git HEAD
//   node doc-facts.js <file> --base <rev>     … against another revision
//   node doc-facts.js <old> <new>             two files
//
// Exit 0: nothing lost · 1: facts lost, listed · 2: usage, or a version could not be read.
//
// A fact is a code span, a link target, a file name or path, or an identifier-shaped word
// (snake_case, CamelCase). It counts as kept when its text occurs anywhere in the new version — a
// name moved out of backticks, or into another section, was not lost. Prose itself is not judged:
// a sentence rewritten is the point of a rewrite, a name gone is the defect.

const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

// \p{L}, not \w: Cyrillic file names are ordinary here.
const FILE_RE = /[\p{L}\p{N}_./\\-]*[\p{L}\p{N}_-]\.(?:md|rs|js|ts|tsx|toml|json|ya?ml|txt|log|py|ps1|sh|html|css|go|java|cs|cpp|h|pas|dfm|sql)\b/gu;
// Snake case, or a capital after a lowercase letter (CamelCase, a type name): words prose does
// not produce by itself. ASCII on purpose — Cyrillic prose has no such shapes worth keeping.
const IDENT_RE = /\b(?:[A-Za-z][A-Za-z0-9]*_[A-Za-z0-9_]+|[A-Za-z]*[a-z][A-Z][A-Za-z0-9]*)\b/g;

// The facts of one text, deduplicated, in order of first appearance.
function factsOf(text) {
  const out = new Set();
  const src = String(text || "");
  for (const m of src.matchAll(/`([^`\n]{1,200})`/g)) out.add(m[1].trim());
  for (const m of src.matchAll(/\]\(([^)\s]+)\)/g)) out.add(m[1]);
  for (const m of src.matchAll(FILE_RE)) out.add(m[0]);
  for (const m of src.matchAll(IDENT_RE)) out.add(m[0]);
  out.delete("");
  return [...out];
}

// The facts of `oldText` that `newText` no longer contains anywhere.
function lostFacts(oldText, newText) {
  const now = String(newText || "");
  return factsOf(oldText).filter((f) => !now.includes(f));
}

function readAtRevision(file, rev) {
  // `<rev>:./<name>` resolves relative to the cwd, so no repo-root arithmetic is needed.
  return execFileSync("git", ["show", rev + ":./" + path.basename(file)], {
    cwd: path.dirname(path.resolve(file)),
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });
}

function main(argv) {
  const at = argv.indexOf("--base");
  const base = at !== -1 ? argv[at + 1] : "HEAD";
  const files = argv.filter((a, i) => !a.startsWith("--") && (at === -1 || i !== at + 1));
  if (!files.length || files.length > 2 || (at !== -1 && !base)) {
    console.error("usage: doc-facts.js <file> [--base <rev>]  |  doc-facts.js <old> <new>");
    return 2;
  }
  let oldText;
  let newText;
  try {
    if (files.length === 2) {
      oldText = fs.readFileSync(files[0], "utf8");
      newText = fs.readFileSync(files[1], "utf8");
    } else {
      oldText = readAtRevision(files[0], base);
      newText = fs.readFileSync(files[0], "utf8");
    }
  } catch (e) {
    console.error("doc-facts: " + String((e && e.stderr) || (e && e.message) || e).trim().split("\n")[0]);
    return 2;
  }
  const lost = lostFacts(oldText, newText);
  const total = factsOf(oldText).length;
  if (!lost.length) {
    console.log("doc-facts: all " + total + " fact(s) of the old version are still in the new one");
    return 0;
  }
  console.log("doc-facts: " + lost.length + " of " + total + " fact(s) lost — put each back or name it as dropped on purpose:");
  for (const f of lost) console.log("  - " + f);
  return 1;
}

if (require.main === module) process.exit(main(process.argv.slice(2)));

module.exports = { factsOf, lostFacts, main };
