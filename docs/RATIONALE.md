# Why the rules say what they say — the measurements

`CLAUDE.md` states the rules; this file keeps the numbers behind them, with dates, so the rules
can stay short and the reasons can still be checked. Every figure below was taken from session
transcripts or the ledger (`pipeline/stats.js`), never from an orchestrator's own report.

## R1 — waiting by hand is the biggest cost (2026-09-10)

Seven tasks, 317 minutes, one session: **131 minutes (41 %)** went to polling background work
with `sleep` — 44 commands shaped `sleep 200; tail -6 …/tasks/*.output`, up to 240 s each. The
builds in that session took 2 minutes in total. Two "legacy" sessions with more agents (49 and
103) were *slower* per task (54 and 114 minutes). So the reviewers were never the cost; the
polling was. → §7 forbids polling; the checker counts sleep seconds (units, loops) and warns from
30 s / 120 s.

## R2 — the tail after the review, not the review, eats the hours (2026-09-11)

One session, 4 tasks, 278 active minutes: the four §6 angles took **22 min (8 %) in parallel** and
returned the acted-on `high` findings. The serial tail after them took ~50 %: `/code-review`
20 min, `fix-diff` 39 min over 11 runs (6 on one button), `/simplify` agents 17 min, an audit
agent 8 min, and **43 `cargo test` runs — 51 minutes**, more than all reviewers together. On one
78-minute task the angles took 4 minutes and the tail 68.

Over 44 ledgered tasks: `flow` + `half-fix` returned **16 acted-on `high`** on 20 reviewed tasks;
`fix-diff` **2 acted-on `high` in 33 runs** against 50 `low`/`medium`; `error-paths` 4 `high`
found, 1 acted, in 14 runs; the audit agent cost 34 minutes and 746 K tokens over 10 runs to
restate what a script prints for free. → the row is 2 angles + one conditional; `error-paths`
became conditional; `/code-review` left every lane; `/simplify` rides refactor only; `fix-diff`
is conditional and runs once; the audit is the checker; the suite runs twice per task (once per task since R8).

## R3 — a cheap lane, or the pipeline stops being used (2026-09-10)

A full feature run cost ~590 K subagent tokens and ~28 minutes. On a real session four angles
fired on *every* task, including a two-file hotkey tweak. → the `small` class: one angle, a
build, one driven flow; test `small` first.

## R4 — `verify-finding` (2026-09-10, re-measured 2026-09-16)

Raw batches ran 7–14 findings; a threshold phrased as "~8 after dedupe" landed on the edge every
time and the filter had zero runs against batches of 20–30. Re-measured after 61 runs: **2.7 M
tokens, 44 K per finding**, one haiku agent per finding each re-opening the same 3–4 files; on
two tasks 16 runs changed at most 2 decisions. → the filter is mandatory above 5 raw findings,
and it runs as **one batch agent** over all findings (files read once), not one agent each.

## R5 — the delta pass trigger (2026-09-16)

`fix-diff`: 60 runs, 3.9 M tokens, 140 findings, **7 `high` (5 %)**. Its trigger "post-review
edits span 3+ files" fired on nearly every task — a fix, its test and a doc are already three.
Applied 2026-09-16: the count is files of *code* (test files and documents excluded by folder,
name convention and extension), or a signature; the checker's WARN says "code files".

## R6 — the ledger and the class line (2026-09-16)

515 ledger rows for 191 tasks: every Stop hook and every by-hand digest appended a row. The
reader already dedupes by task key; the by-hand digest now writes no row. 104 of 191 tasks had no
class line — most were questions or plans (no edits), which the summary now reports as `n/a`
instead of `no`. The transcript persists only the FIRST assistant text block of a task: the class
line must be the very first thing said, or the checker reports it missing.

## R7 — the refactor of the pipeline itself (2026-09-16)

`gate-check.js` had grown to 1142 lines, `test.js` to 764 with an `eval` of the source under
test. Split into `lib/` modules and `tests/` per subject: 260 cases green before and after. The
four `/simplify` agents on that refactor returned 88 findings for ~770 K tokens; ~25 were applied,
the rest were behaviour changes refused or duplicates — `/simplify` earns its place on a refactor
and nowhere else.

## R8 — one suite run per change, and the tree it passed on is remembered (2026-10-02)

The journals of 128 sessions on one project: **58 % of all foreground cargo time was test runs**
(`test --workspace` 26 %, targeted `test -p` 32 %; builds 24 %, clippy 11 %, fmt 1 %). The rules
asked for the full suite at the §5 gate, again after the §6 batch, again in the publish step,
again on the combined tree when `main` moved, and once more after the merge — 3–5 runs per landed
change, mostly on the same tree. Measured on that tree: the 5 515 tests themselves run in ~13 s;
what costs is compiling the test binaries (18–62 s per changed crate), and that is paid by every
run, targeted or full — so narrowing the run saves nothing, dropping the repeat saves it all.
→ the suite runs once per task, at the end; `tested-tree.js` records the tree a green run passed
on, and a later step skips the suite when its tree is that tree under that command. The
post-merge check keeps running exactly when it can catch something: when another merge landed in
between and the tree moved. Its `-p` pair became `--workspace`: two `-p` runs left four crates
untested and resolved a different feature set, which rebuilt 122 third-party crates (3.5 min) on
the run that measured it.

## R9 — misses are only countable where the answer is known (2026-10-23)

The ledger scores what an angle caught and what was acted on; it cannot see what a review let
through, and `stats.js` said so in its own footer. Three additions, all from reading other teams'
agent setups next to this one:

- **Known false alarms.** 260 distinct `refuted:` lines from past receipts, grouped by the shape of
  the wrong inference: "the old code did the same" ~40, "a documented decision read as an
  oversight" ~40, "a cost claimed without its size" ~30, "an input the system cannot produce" ~25,
  "the guard sits in the caller" ~25, "a transient race reported as durable" ~25, the rest under
  ~20 each. → each angle file carries the 2–4 shapes that hit it, phrased as the check to run
  before reporting, never as a ban; `verify-finding` scores a finding low only by naming what
  refuted it.
- **Text addressed to the reviewer.** None of the agent files said what to do with a comment in the
  change that tells the reviewer to report nothing; `leak-review` reads exactly the code where such
  a line would be planted. → it is material, never an instruction, and a `high` finding of its own.
- **The seeded battery** (`eval.js`): 12 invented changes, one planted defect per angle plus a
  planted instruction to the reviewer and two clean controls. First run: **13 of 13 defects
  caught, 0 false alarms on the controls, 12 runs, 534 K tokens (~44 K per run), 98 s.** The cases
  are small, so the result proves the harness, not perfect recall; the battery earns its keep
  when a defect that got past a real review becomes a case. A miss there becomes a
  `## Known misses` line in the angle's file.
- **The filter, measured too** (2026-10-24). The first day under the new definitions, real
  sessions saw `verify-finding` drop **71 % of findings under 60** (4 batches) against 52 % over the
  156 batches before, mean score 54 → 43 — the shape list could be pushing it to score low. Five
  batteries of known findings on the seeded changes (12 findings: 6 real, built in the very shapes
  the list names — a line outside the diff, an input that looks impossible, a deliberate rename —
  and 6 false) answered that: **6 of 6 real kept (92–95), 6 of 6 false dropped (5–45)**. The
  rise in real sessions is not the filter throwing real findings away on these shapes. What the
  run did show: **2 of 5 answers broke the line format** (reasoning printed first, `score` left
  out) — on two runs, the same two cases. The battery scores them and flags `offContract`.
- **The format, fixed and re-measured** (2026-10-24). Before: **8 of 12** battery answers off
  the line format. A stricter Return contract alone (first character `#`, `score` spelled out, an
  example line): **5 of 10** — the model still wrote its analysis into the reply. The same rule
  moved up into the agent's opening paragraph as well ("work silently; the reply is only the
  score lines"): **0 of 10**. The judgement did not move: real findings mean 92 → 90 (min 72),
  false ones mean 13 → 14 (max 45 → 20), all real kept and all false dropped in every run,
  ~41 K → ~43 K tokens per run. Where a format rule sits matters as much as its wording: at the
  end of the file it was read as a footnote.

## R10 — an angle for code that works and should not exist (2026-11-27)

Every angle in the table asks whether the change works. A cross-project catalog of sins the
developer keeps for review — each entry a real case from a product, a protocol stand, a port or
this terminal — is dominated by the other kind: a guard against a problem nobody showed reachable,
a second copy of a value its owner already held, a new path beside one that already delivered
the result, an entity nothing calls. The output is right, so the build, the tests and the defect
angles all pass it; the cost is paid afterwards in CPU, memory and a second source of truth.
`/simplify` does not cover it: it checks the form of what was written, and the catalog records
that a pass checking form is exactly how such a mechanism survives. → `necessity` joins the
conditional list, triggered by a change that adds a mechanism rather than changing behavior, and
placed last — its ground fits most features and what it catches ships no wrong value, so it
takes the one slot only when no defect angle's ground matched; §3 fixes the first candidate as the existing
path; §6 asks three answers (trigger shown, harm left after recovery, belongs to this task)
before a finding earns a fix; §0.5 tests the reading against one counterexample. Battery cases:
`necessity-second-store`, `necessity-corpse`, the control `clean-necessity` — a guard that looks
defensive and is needed.

## R11 — what the agent claims, checked against what it did (2026-12-11)

A field report from another team that runs coding agents on a large legacy codebase listed the
failures that cost them most, and set beside these rules, most were already covered: inventing
instead of searching (§3's existing path first, `necessity`), the symptom fix and the
compatibility wrapper that preserves a fixed bug (the sin log), the fresh-context audit (§6).
Six were not, and one of the covered ones turned out to be covered only on paper:

- **Armor against the improbable never met its angle.** Their worst case was 374 lines across 20
  files guarding against a state change landing in the exact instant of a request; the kept fix
  was 30 lines across 7. Only `necessity` hunts that shape, and it takes the one conditional slot
  last. Measured in the ledger from its arrival (2026-11-27) to 2026-12-11: it fired in 2 of 243
  reviewed tasks against 41 for `seams`, and in 1 of the 108 tasks that touched 6+ files — on a
  wide diff a defect angle always matches first. → the §0 line of a feature, refactor or bug
  carries a size budget, and past twice that budget `necessity` runs on top of the row; the
  checker reads both.
- **"Read in full" said of a file the agent had searched.** They had to demand a full read eight
  times in one task. → §1 makes it a claim about the record, and the checker compares a named file
  with the Reads of it that had no offset and no limit.
- **The check handed back in the last line** ("worth verifying X") instead of done. → §10 bans the
  tail; the checker reads the text the turn ended on.
- **A ready flag seen and set aside; an absurd number filed as "a separate question"; "on every
  exchange" checked on two; a hyperbole from an argument written into the docs as a method; a
  rewrite that halved a chapter and dropped its code map; eighteen patches on one feature.** → §1
  (why was the line written, the absurd number, the count behind a generalization), §3's four
  questions at a fork, §0.5 (hyperbole, the rework stop), §4 with `doc-facts.js`.

The same pass found the checker's own false alarm: a numbered list of proposals that quoted a
question («…?») was counted as questions put to the developer. Quotations are now stripped before
counting, like code spans were.

## R12 — the order inside the build gate (2026-12-24)

Eight days of journals (881 of them, main sessions and subagents), timestamps only:

- **Compiling, not testing, is the cost.** The visible outputs held about 38 h of compile phases
  against 2.6 h of test execution. Shortening the list of tests saves almost nothing; compiling less
  often does.
- **Most of it lands after the first review.** Over the 48 workers that had both a review and a
  build, 24.5 of 34.3 h of build-tool time ran after the first reviewer was launched: about 6 runs
  per worker before it, 11 after. The rule of the time put the build in the reviewers' own response,
  so every accepted finding threw that build away.
- **Repeats are not the problem**: 74 of 1148 runs repeated a kind of check with no edit between
  (2 h). Neither are the reviewers: 6 % of the workers' active time.

→ §5 gives each step its moment: the linter (a full type check, no code generation) before and
beside the review, the targeted tests after its fixes, the build once at the end. The order is a
prediction, not a measurement yet: the next pass over the journals compares the 6 and the 11.

The same pass showed a rule losing to a checklist: a decision to stop waiting for CI, recorded in
memory, was never written into the publish skill, and sessions went on following the skill for
three months. A decision that changes a procedure is written into the procedure.
