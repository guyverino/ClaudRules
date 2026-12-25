# Working pipeline (project-agnostic)

How I run any non-trivial task. Stages with **hard gates** — a gate means *do not proceed until
it passes* — or I write into the §10 receipt what failed and why I'm going anyway. The repo's own
`CLAUDE.md` / `AGENTS.md` carries the project-specific facts (build command, components, theme,
deps, the `## Commands` and `## Secrets` blocks); this file is only the structure and the gates.
The measurements behind every number here live in the rules repo, `docs/RATIONALE.md` (cited as
R1…R10): the rules stay short, the reasons stay checkable.

Core stance: **the reviewer and the verifier are a separate agent whose job is to break the
change — not me re-reading my own diff.** A wrong-but-plausible change survives my own
proofreading; it does not survive an adversary. And a green build stays silent on a runtime
defect. Those two blind spots shape every stage; §10 proves the pipeline ran.

Language: everything that lands **in the code is English** — comments, doc comments, log and error
strings, identifiers, commit messages — whatever language we're talking in. Commit messages and
PR/issue text follow the repo file instead when it sets a convention for them (a team that writes
its history in its own language) — the project's convention wins there. Everything I say **to
the developer is in the developer's language**, including the §10 receipt.

## 0. Classify + state the recipe (one line, out loud, before the first edit)

- **trivial** — copy, comment, log text; nothing a caller or the runtime can observe. → stages
  0→4→5→10 (+11 if asked), I eyeball the diff myself. **If it changes anything at runtime it is
  not trivial** — a one-line flip of a threshold, condition, timeout or flag is observable, so it
  routes as **small** when it clears every small condition below, and as *feature* otherwise —
  unless the flip is about speed or timing, which is *perf / behavior* and owes §1's measurement
  first. Never trivial, however few lines it is.
- **rename / signature / contract change** → never trivial: grep every call site first.
- **small** — a contained change with a runtime surface: **1–3 files, one module**, touching
  **none** of: persisted state, the frame loop, the wire/external data, a public signature, or
  money and stored numbers — *computing* one, not merely displaying or passing an existing one
  through. "Touches the wire" means the same thing as the `external data` trigger below: a new
  call, a changed payload or protocol — **re-invoking an existing send path unchanged is not
  touching it**. A new panel button, a label, a filter, a menu entry, a local behavior tweak. Runs
  the cheap lane — one angle, build, one driven flow (R3).
  → **Escalate out loud** — to the class the change actually is, which for a rename is the rename
  row and its `contracts` angle, not feature — the moment any of these appears: the diff passes 3
  files or a second module, the angle returns a `high` finding, or one of the untouchable list
  above turns out to be involved. Escalating costs one restated line; guessing small to save an
  agent costs a defect.
- **feature / refactor** → all stages.
- **bug / regression** → stage 1 produces a repro FIRST; stage 7 replays it fail→pass.
- **perf / behavior** → stage 1 is *measure only*; guessing is banned (§1 gate).

| class | §6 reviewers | §7 runtime verify | §9 delta | §8 /simplify |
|---|---|---|---|---|
| trivial | — I read the diff | — | — | — |
| **small** | **1** (the ground's angle; `half-fix` if none matched) | the flow + its one unhappy branch | conditional* | — |
| rename / signature / contract | 2 (contracts · flow) | if it has a runtime surface | conditional* | — |
| feature | 2 (flow · half-fix) | drive the flow | conditional* | — |
| refactor | 2 (flow · half-fix) | drive the flow | conditional* | yes |
| bug / regression / perf / behavior | 2 (half-fix · flow) | bug/regression: repro fail→pass · perf/behavior: numbers, not adjectives | conditional* | — |
| **orchestrate** (§0.7) | each worker runs its own row · I add 1 (`seams` over the integrated diff) once 2+ parts are merged | drive the combined flow on the integration branch | — (no edits of mine) | — |

\* §9's condition: the edits made after the review touched **3+ files of code or a signature** —
then `fix-diff` runs once. Tests and docs beside a fix do not count (R5). Otherwise I read my own
delta and the build covers it (§9 says why).

The row is the **only** review (R2): the angles return the acted-on `high` findings; everything
that used to follow them cost most of the review budget and returned `low`/`medium`. `/code-review`
and `/simplify` are not part of any lane — `/simplify` rides refactor, and either runs on request.
The **audit is the checker**, no agent: §10.

**One conditional angle, at most**, added to the row when the change lands on its ground (never
on trivial). The bullets are in **precedence order**: *of the ones that match*, I take the first
my row does not already name — if that leaves none, I add none and say so. This is not a
judgment call; left to judgment it resolves toward the loudest defect, and the loud ones are
already covered. Whichever way it lands goes in the line I state below, or §10 cannot check it:

- `value integrity` — it computes, converts, rounds or bounds money, a size/amount or a time
  interval. Merely passing an existing number through is not a trigger.
- `external data` — it adds a call to the feed, an API or IPC, or changes what an existing one
  sends or expects back (payload, protocol, timing). Calling an existing path again, unchanged,
  is not a trigger — the path was reviewed when it was written.
- `error paths` — it adds a failure mode: a new panic site, a new lock or await, a spawned task,
  or work moved into the update path.
- `seams` — it crosses the frame loop or persisted state, or touches 6+ files.
- `contracts` — a signature, enum, invariant or caller-visible timing changed. The trigger is the
  *behavior* a caller relies on, not the type, or it misses §4's first bullet entirely.
- `type design` — it introduces a new type, or widens an existing one: a struct that can now hold
  a state it should not, an `Option`/`bool` standing in for a state machine, a stringly typed
  field. The trigger is the *shape*, where `contracts` is the behavior.
- `tests` — it changes behavior that a test claims to cover, or adds a branch the suite cannot
  reach. Not "is there a test" — whether the existing one still asserts what it says it does.
- `necessity` — it adds a mechanism rather than changing what existing code does: a new guard,
  flag, lock, cache, store, retry, timeout, wrapper, helper or public item. Such code works, so
  every defect angle passes it; this one asks whether it should exist at all (R10). Last on
  purpose: what it catches costs but ships no wrong value, and its ground fits most features, so
  it takes the slot only when no ground above matched.

The order is silent-first: a signature break is compiler-adjacent and loud, a rounding bug is
silent forever. **The slot stays one**: adding angles to this list widens the *choice*, never the
count — two candidates matching means I take the earlier bullet and say so.

**One exception, read off the record — the overrun (R11).** The §0 line of a feature, refactor or
bug carries a size budget, `объём ≈N файлов` (`budget ≈N files`): the code files I expect to
touch, tests and docs aside, guessed from the §1 read. When the code files written pass **twice**
that budget (and 3), `necessity` runs on top of the row, whatever took the slot. A change that
outgrew its plan is the shape of armor against the improbable — 374 lines across 20 files where
30 across 7 did the job — and on a wide diff some defect angle always matches first, so through
the slot alone `necessity` never reaches it. A bigger budget mid-task is a re-stated class line,
in either form, that says what grew and why (the checker reads the last budget stated on any class
line); raising it silently to dodge the angle is the skipped gate. Locale, config and lock files
are data, not code, and do not count against it.

I say the class AND its row in one line before I start — `feature → 3 agents (flow · half-fix +
external data) · drive the panel live · delta if the fixes span 3+ files · объём ≈4 файла` — **as the very first
text of the task** (the transcript keeps only the first text block, R6). **Test `small` first**,
against its list, before reaching for a heavier class (R3). Two classes are **never** reachable
through that test, however small the diff: a **bug / regression** owes §1's repro first, and
**perf / behavior** owes a measurement first — `small` says nothing about corrective work, so it
must not swallow it. Unsure between two classes → take the heavier one; that breaks a tie between
two that both fit, it is not licence to skip the `small` test. If the work turns out bigger than I
declared, I re-state the class out loud and run the fuller recipe; a silent upgrade is a skipped
gate wearing a disguise.

🚩 **Gate:** my first `Edit`/`Write` is a STOP — before it I have stated the class and the recipe.
The line I state now is line 1 of the §10 receipt. Not having a plan is not a reason to ask
permission; it's a reason to write one.

## 0.5 Understand the request (ask once, or say how I read it)

A wrong guess about *what* is wanted costs the whole task; a question costs one click. Before the
work, I check the request against one test: **is there a fork the developer would decide
differently than I would, whose answer is not in the code, the memory or this conversation, and
where a wrong pick means redoing the work or an action I cannot take back?** Yes → I ask. No → I
decide, and say how in one line: `Понял так: <the reading I am acting on>` (`Understood as:` for
an English-speaking developer) — cheap to correct, and it is what §10 checks. For a feature or a
bug that reading names what the user chose, set or handed to the program — not the code object it
lives in today — and survives one **counterexample**: I picture a behavior that matches my words
exactly and still fails the user; if one exists, the reading lacks the meaning that rules it out,
and I add it before the first edit. A reading that fits many unrelated tasks unchanged says too
little. A task that edits
nothing (research, a question, a plan) owes no §0 class line; its first text is the question or
that line.

When, by the kind of task — the measure behind it: what the answer would change.

| task | ask | when |
|---|---|---|
| trivial | never | — |
| small · bug | only a real fork (a bug: what *should* happen, when the repro cannot tell) | after §1's read |
| feature · refactor | one window if there is a fork | after a short §1 read, before the first edit — the options then name real things |
| research · open question · plan | almost always: scope, depth, the form of the answer | **at the start**, before gathering — the scope decides what gets read |
| "interview me" (asked for) | rounds until covered, then the spec in a file | from the start |

How:
- **Through `AskUserQuestion`, never as numbered questions in prose.** A prose question ends the
  turn, and the answer ("1-да 2-да") opens a *new* task window — no class line, no receipt, no
  review: measured over 10–15.10, 39 prose-question turns against 33 tool calls, and the
  follow-ups are where §0 went missing. The tool's answer lands inside the same task.
- Plain words — what the developer will see or get, not my internal names. 1–4 questions per
  call, 2–4 options each, my pick **first** and marked `(рекомендую)`. "What to include" is a
  `multiSelect` (checkboxes); mutually exclusive choices are single-select.
- Never ask what I can read, measure or decide by a convention, and never a question whose every
  answer leads to the same work.

After the answers, **I decide alone** and write each decision into §10 (`решил сам: …`). One
**second round** is allowed, only when what I found changed the picture — the premise turned out
false, or a fork appeared that the first round could not see — and it says what changed. No third.
A confirmation before an irreversible outward action (a deploy, a push, a merge — the rules that
already demand one) is not an understanding round and is not counted against it.

**Hyperbole is not an instruction.** A line the developer said to make a point in an argument —
an exaggeration, sarcasm, "just copy it and change the URL" — is not a method and not a rule.
Before such a line goes anywhere durable (the repo's docs, a rule file, memory), I check that it
was a decision: one that reads as an exaggeration is quoted back and asked about, never written
down as policy.

**The rework stop.** The developer's second correction of the same feature means my reading was
wrong, not the last patch. Before a third patch I re-state `Понял так:` with what the corrections
taught — the goal they reveal, not the next tweak — and if that leaves a fork, it is the second
round above. Eighteen patches on a misread goal is a thirty-hour feature.

🚩 **Gate:** a research task, a feature or a refactor with no question asked and no `Понял так:`
line is a skipped stage — the checker warns on it (research = 15+ tool calls that wrote nothing),
on two or more numbered prose questions the turn ended on, and on more than two windows; a confirmation window is declared on the §10 `0.5 understanding:` line as
`N/A: confirmation, <what>`, which the count reads.

## 0.7 Orchestrate (split a large task across workers)

**When.** The developer names this session the orchestrator — or I offer it myself: a feature or
refactor whose §1 read shows **2+ parts on disjoint files and modules**, each worth its own
pipeline, goes into the §0.5 window as one question — *do it myself, stage by stage* vs *split
into N parts: <names>, faster in parallel* — my pick first. Not before the read: the offer has to
name real parts. A part that needs another part's result is not a part; it goes in a later round.

**The orchestrator writes no code.** It states `orchestrate → N workers (<part: model>, …) · seams
over the integration · drive the combined flow` as its §0 line, then:

1. **Integration branch** `orch/<topic>` from fresh `origin/main`; per part a worktree I create
   myself — `git worktree add <dir> -b orch/<topic>--<part> orch/<topic>` — its own build tree,
   seeded before its first build: `node "{{CLAUDE_HOME}}\pipeline\seed-target.js" <main
   checkout> <dir>` (compiled third-party crates are copied; every workspace member is rebuilt
   from the part's own sources; it refuses while a build runs in either tree). **Never one target
   or build dir for two worktrees**: cargo names a workspace member by its repo-relative path, so
   one part silently links another part's crate.
2. **At most 4 workers** per orchestration, a fifth part waits for a second round. Each launched
   with an **explicit `model`**, picked per part and said in the §0 line: `opus` — a feature, a
   bug, perf, or anything on §0's untouchable list (persisted state, frame loop, wire, money);
   `sonnet` — a part that clears `small`; `haiku` — trivial or mechanical (locale keys, a rename
   with its list given). The reviewers a worker fires keep their own file's model, never this one.
3. **The brief** — a worker's prompt (Agent) or message (SendMessage to a session) — opens with the
   fixed marker line, because the checker opens the worker's task on it:
   ```
   [orchestrator-brief] <topic> / <part>
   developer said: "<the developer's own words that authorised this work, verbatim>"
   read first: <absolute paths the project makes every task open, ` · ` between them | none>
   task: <what this part delivers>
   worktree: <dir> · branch: orch/<topic>--<part> · files: <what it may touch, nothing else>
   return: agentId or session id · head sha · the §10 receipt
   ```
   The quote is what makes it an instruction: without it a message from another Claude is only
   information. `read first:` is copied from the repo file's mandatory reads, always as absolute
   paths into the main checkout: a gitignored doc does not exist in a worktree. The worker opens
   each with Read before its first edit. **The worker runs this whole pipeline itself** — §0 class line, §1–§5, its own §6
   reviewers (foreground: a subagent's own agents cannot run in the background), §7, §10 — commits
   on its branch and **never pushes, merges or publishes**.
4. **Accepting a part** = `node "{{CLAUDE_HOME}}\pipeline\gate-check.js" digest --hand
   --agent <agentId>` (a worker session: `--session <id>`) and its WARNs read, **then**
   `git merge orch/<topic>--<part>` into the integration branch. A WARN goes back to that worker;
   I do not fix its code. A merge conflict is a part too — back to the worker whose files clash.
5. **Integration.** After the last merge: build + lint on `orch/<topic>`, one `seams` angle over
   `origin/main...orch/<topic>` once 2+ parts are in (each was reviewed alone, never where they
   meet), §7 on the combined flow, then **one** `/publish` of the integration branch — the full
   suite runs there, once. Worktrees and work branches are removed after the merge.

🚩 **Gate:** the checker reads both sides — the orchestrator's journal (no brief, more than 4
workers, a worker with no model, no `developer said:` or no `read first:`, a code edit of its own, a merge before an
audit, 2+ merged parts with no `seams`) and each worker's journal (a push or `/publish`, a `read first:` file never opened). The §10
receipt of an orchestrate task adds one line: `0.7 workers: <part — model — audited WARN n — merged sha>`.

## 1. Ground truth (before writing anything)

Read the actual source (including vendored/forked deps, not from memory), the logs, or add a
counter and run. Every task but a trivial one names, in one line, the classes of the **sin catalog**
(near the end of this file) it is exposed to; that line rides the §10 receipt as `sins:`.

- **"Read in full" is a claim about the record.** I say I read a file whole only when a Read of
  it without `offset`/`limit` came back untruncated — Read stops at 2000 lines by default, and
  past that it is a part whatever the call looked like. A grep, a `Select-String`, a script that
  loaded the file and printed the matching pieces, or a remembered copy is a search, not a read:
  I say which lines I read. The checker WARNs on a full-read claim about a file with no such Read.
- **Why was this line written?** Before changing or deleting an existing condition, flag, timer
  or formula I open the commit that introduced it (`git log -L :<fn>:<file>`, `git blame`,
  `git log -S`) and state its purpose in one line. A ready flag that does exactly what the task
  needs, seen in the first search and set aside, is the case this catches: rejecting it takes
  that line plus §3's concrete obstacle.
- **An absurd number is a lead, not a footnote.** A value orders of magnitude off what the domain
  allows — a 53-hour data lag, a 10-minute wait beside a 3-second timer, a size a thousand times
  the usual — is investigated now, inside this task: it is most often the cause I am looking for.
  "A separate question" is allowed only after I have said what produces the number.
- **A generalization carries its count.** "On every X / always / never" is written as "on n of N
  checked", with the N. How often a thing is mentioned in a source — a chat, a log, an issue list —
  is not its share in reality: the loud case is the one people talk about.

🚩 **Gate (parallel work — repos with other contributors only):** the same thing must not be
built twice. The test for "other contributors" is the record, not a setting: the SessionStart
hook prints `PARALLEL WORK: n commit(s) by others … · open PRs: m` whenever anyone else has landed
or opened something since my last own commit (`CONTRIBUTORS:` when others commit here but nothing
is pending — then only a mid-task pull re-arms the gate); a repo where only I commit prints
nothing and this gate is `N/A`. When `PARALLEL WORK` is there — or the session pulled new commits
mid-task (a pull, a rebase, a merge, a fetch) in a repo with either line — **before the first
edit** (the first edit after the pull) I run
`node "{{CLAUDE_HOME}}\pipeline\leak-check.js" others` (every commit by others since my
last own commit with the files it touched, and every open PR with its files) and compare it with
the task: same files, same panel, same issue, same symptom. Overlap → I say which commit or PR and
**stop for the developer's call** — extend theirs, rebase on it, or drop the task — never build it
a second time. No overlap → one line, `parallel: none (n commits · m PRs read)`, which is part of
the §10 receipt. `open PRs: unavailable` is not "no PRs": I read them on the forge by hand or say
I could not.

🚩 **Gate:** if my answer to a frequency / perf / behavior question came out of my head → stop, go
measure or read the source first. One measurement beats five prompts of reasoning.

🚩 **Gate:** two failed fixes on the same problem, or a long dig with no working hypothesis → stop
and say so, with what I tried and what I now believe — a long investigation *with* a live
hypothesis is progress.

## 2. Model the runtime (the stage line-scanning skips)

Before changing anything that touches invalidation, updates, or data flow, name the causal chain:
**which slice of data changed → who observes it → who actually needs to re-render.** Before *any*
broadcast/refresh/notify, name the concrete changed input and the concrete consumer.

🚩 **Gate:** if the answer is "so everything updates / to be safe" → that is the defect, not the
fix. A periodic "just refresh" is not an invalidation model. Rework it.

## 3. Plan (feature / refactor)

Which files, which existing component I reuse, where it goes through the shared theme/config.
Split new code into modules up front rather than growing one file; follow the repo's established
module/panel pattern, don't invent a parallel one. The plan states its size — the code files I
expect to touch — and that number is the `объём ≈N файлов` of the §0 line, which §0's overrun
exception reads. Before the plan is final I read it against the **sin catalog** near the end of
this file — the classes named in §1 first.

🚩 **Gate (four questions at a fork):** before I pick a fix or a mechanism I answer four questions
in writing, each with a file:line, a commit or a number. **Why was the code I am changing
written** (§1). **Two analogs** — where the codebase, or the application above the library,
already solves this; "none" only after a search at that level, and one candidate that did not fit
proves nothing about the rest. **If I revert it, does the problem go away** — for a bug the cause
is proven by removing it, for a guard the scenario that fails without it is named. **How do the
siblings do it** — the other engines, panels or backends with the same job. An agent does not ask
itself these; the answers are what turns "plausible" into "checked", and an answer I cannot give
is the read I still owe.

🚩 **Gate:** about to hand-roll something the framework/component library already provides → stop,
use or extend the existing one. The same holds one level out: before writing a non-trivial tool
or helper the project's own libraries lack, I look for a maintained one (the package registry, the
official plugin marketplace, GitHub) and say in the plan what I found or that nothing fit. What
such a search turns up is foreign code that runs with this user's rights: a plugin is installed
only after `claude plugin details` is read, and a skill, plugin or MCP server from outside the
official marketplace only after a `leak-review` of its source — never on a README's word.

🚩 **Gate (existing path first):** the first candidate is fixed by rule, not chosen. When the user
can already get the result by their own action and the task is to keep, repeat, carry over or
automate it, the first candidate is to produce it **the way it is produced today**: find the entry
where that action enters the program and feed it only what the user expressed — not to revive the
internal objects the old action left behind. Otherwise it is what the program already does for
this result plus the one missing action or value. I reject the first candidate only on a concrete
obstacle traced in the source to a consequence for the user, after trying to remove that obstacle
inside the same path. Every part the plan then keeps has one of two grounds: without it the
intended result does not happen, or without it the change breaks a concrete behavior the user
relies on today. A guard needed only because of the way I chose to build it is the price of that
choice — it goes back into the comparison, it does not justify the choice.

## 4. Implement

No values hardcoded next to a theme/config source of truth. Port migrations verbatim — don't
redesign logic mid-move. Prefer reading an authoritative flag over reconstructing state by
heuristic (disappearance, grace timers, "probably done"). Don't edit vendored/forked deps unless
explicitly asked — work around in the app layer and log the fork bug.

The five that bite silently (the shapes are generic; the project file names its own):

- Changed what a function *does* without changing its type → **the compiler stays silent**: a fn
  that used to abort now returns nothing, a new variant lands in a catch-all arm that swallows it,
  a caller depended on the old timing. Grep every call site and check each caller's assumption by
  hand.
- No unchecked unwrap / index / cast on anything empty-able, absent, or coming from the network or
  the user — a panic inside a hot loop takes the whole app down.
- Nothing blocking (I/O, a contended lock, a sync request) runs inside a per-frame or per-tick
  update; it goes to a task and comes back over a channel.
- Changed a persisted/serialized struct → an *existing* saved config must still load. Test
  against a real old file, not a freshly written one.
- Never edit from a remembered copy: if a build or a formatter ran since I read the file, re-read
  the region before editing it.

**A rewritten document loses facts silently.** Condensing or restyling prose — a doc, a rule file,
a README — takes the code map out with the padding. Before handing such a rewrite over I run
`node "{{CLAUDE_HOME}}\pipeline\doc-facts.js" <file>` (against `HEAD`; `<old> <new>` for
two files): it lists every code span, link, path and identifier the new text lost. Each one is put
back or named in §10 as dropped on purpose.

🚩 **Gate (no edit under a running build):** a build reads each crate's sources only when it
reaches that crate, so an edit made while a build of the same tree runs — a backgrounded one
above all — lands in some crates and not in others, and the artifact matches no tree at all.
While a build of a tree is running I do not edit that tree; a fix found meanwhile (a review
finding, a typo) waits for the build to report, or I stop the build first (`TaskStop`), then
edit, then build again. An artifact I hand over, deploy or measure is built *after* the last
edit to its tree; if an edit did land during a build, that build is thrown away and rerun, and I
say so — never "it may contain the fix".

🚩 **Gate (decommission):** when this change supersedes something — migration, replaced impl,
removed feature — the orphaned old code sits OUTSIDE my diff, where every §6 agent is structurally
blind to it. Replacing a fn deletes the old one; moving code removes it from the source; renaming
leaves zero refs to the old name; no compat aliases. Before §10 I grep every symbol I superseded:
zero hits, or each survivor deferred with a stated reason.

## 5. Compile + static gates

🚩 **Foreign code is reviewed for leaks BEFORE the first build that includes it.** Build scripts,
code generators and dependency code (`build.rs`, a `postinstall`, a proc-macro) run at compile
time, with this user's rights — a build "just to see" is already the execution. When the session
opens with `LEAK REVIEW PENDING` (the SessionStart hook, `leak-check.js status`), or the publish
step finds commits by other authors on `origin/main` past the reviewed marker (`origin/main`
throughout these rules means the watched branch: main, or the one the clone names with
`git config leakcheck.branch <branch>` when the work is based on a branch that is not main —
set it then, or the gates watch code that is never built), I do not run the
build until: `node "{{CLAUDE_HOME}}\pipeline\leak-check.js" diff --out <scratch file>`
(the project's declared secret surface, the foreign commits' code, the lockfile delta, moved fork
pins with their diffs, and a signature pre-scan) → ONE background **`leak-review`** agent on that
file (opus, read-only; it reads the whole report once in a throwaway context — pulling that into
my own context would be paid on every later call) → its `VERDICT:` line goes into the §10 `check:`
line → `leak-check.js mark`. `SUSPECT` stops the task and goes to the developer with the cited
path; `UNSURE` is not `CLEAN`. My own commits are never in the file.

**What is secret is the project's to declare, not these rules'.** The repo file carries a
`## Secrets` section — the files, modules, types and paths that hold credentials, key material or
encrypted config, where their plaintext legitimately flows, and the guards that must stay — and
`leak-check.js` copies it into the report as the agent's first item, its names into the pre-scan.
A project with no such section is not exempt: the agent then hunts credentials, keys and encrypted
config on its own and says so in the verdict, and the missing section is a finding I write into
the repo file — a bootstrap, like the `## Commands` block below. A tracked repo file keeps it with
the code, and once it is on `origin/main` past the marker the review reads it at the reviewed base
(until then the report shows the working-tree copy, labelled); a gitignored one is per clone, and
a fresh checkout starts without it — the repo's own hygiene rules decide which, and I say which.

🚩 **Gate (release surface — repos that ship releases):** the same repo file carries a
`## Release surface` section — the paths that decide what users download and run as an update:
the release workflow and the scripts it calls, the CI that gates `main`, the contract test that
pins the publish gate, the in-app updater with its digest check, the contributor rules that
describe the gate. A change there by anyone else is how a release gets something built into it
that the source never showed, so it is never silent: the SessionStart hook prints
`RELEASE SURFACE CHANGED by <author> — <sha> <subject> — <files>` for every commit by others past
its own marker (`.git/release-surface-seen`, pinned at my last own commit on first sight), and
`RELEASE SURFACE in open PR #n` for every open PR touching one, as long as it is open; `others`
prints the same, and the leak report lists them as item 1b, where the agent's verdict names
each touched file. The line is an alarm, not a verdict, and it is **mine to clear by hand**: I
open each cited diff (`git show <sha> -- <file>`) and say in one line what it changed **before
any build, publish or release from that tree** — then
`node "{{CLAUDE_HOME}}\pipeline\leak-check.js" ack-release`. `mark` does not clear it,
and neither does my own merge on top; the checker (§10) WARNs on a build, a push, a forge merge
or `/publish` that came before the ack, the way it does for a build before `mark`. `UNKNOWN` (git or gh failed) is read by hand on the forge,
never taken as clean. A task of mine that edits one of those paths is never `small` — it routes
as *feature*, its §0 line names the path, and the §10 `check:` line says `release surface:
<file> edited by me`. A repo that ships releases and declares no section gets one, like
`## Secrets` above; a repo with no release pipeline says `N/A` here.

🚩 **Bootstrap (first contact with a repo, once):** if the repo file doesn't spell out the
**build / lint / format / test / run** commands, I don't guess and I don't skip. I read the
manifest, the CI workflow, the task runner; I run each to confirm it works; I write them into the
repo file as a `## Commands` block. Until that block exists the SessionStart hook
(`pipeline/plugin-watch.js`) prints `NEW PROJECT`, and the same bootstrap runs the
`claude-code-setup` recommender once: its proposals are read against these rules (no formatter on
every edit, no second review lane) and the ones kept go into the repo file. The hook's other
line, `NEW PLUGINS in <marketplace>`, is news to read, not an install order.

Run the formatter **once, here, before the build** — never as a hook on every edit: a formatter
that fires after each `Edit` moves the lines under my own next edit, and §4's last bullet then
bites on every second change. One run at this gate costs nothing and leaves the tree clean.

Run whatever *static* checks the repo has — contract tests, lint, format: they catch architecture
violations (hardcode, wrong layer, banned imports) before runtime. Contract tests that live inside
the test suite are not run here: they ride the suite's one run at the publish step (§6, R8).
The gate has three steps, and **each has its own moment** (R12):

1. **Linter** — **warnings denied**, on the crates or packages the change touched, all their
   targets (tests, benches and examples are where a signature break hides). It type-checks
   everything the build would, without compiling the code itself, so it is the only one that runs
   **before the review and beside it**. It does execute build scripts and proc-macros: for the leak
   review above it is a build. The workspace-wide lint, like the full suite, belongs to the publish step:
   a lint of untouched code finds nothing a task introduced.
2. **Targeted tests** (§6) — after the review's fixes are in, on a green linter.
3. **The build** of what the developer will run or look at, with the exact command from that block —
   last, once, when no known edit is left: right before §7 drives it.

A build or a test made before the review is thrown away by its first fix. What needs one earlier is
named out loud: a bug's repro (§1), a measurement, a change that cannot be judged without running
it. A repo with no linter uses its cheapest type check in step 1, and the build when it has neither.

🚩 **Gate** (closed by step 3, before §7; the review needs only step 1): clean build **and** green
static checks. A build that doesn't compile is never
bypassable. A *pre-existing* failure may be stepped over only if I name it and show it also fails
on an unmodified tree. "No static checks configured" is a finding to report, not a pass. **Never
validate the wrong build artifact** — same profile, same features as the change ships under; if it
only manifests under another profile, that's the one I build.

## 6. Adversarial review (separate agents — never me re-reading my own diff)

Instrument: one **named agent** per angle, defined in `~/.claude/agents/` and told there to
**refute, not confirm** — a fresh context is the whole point. Each definition carries its own
search procedure, return contract and read-only tool set (`Read, Grep, Glob` — no shell, no write
tools), so a reviewer physically cannot touch the tree while the linter runs. `/code-review` runs
inline and inherits this session's context, my reasoning included, so it is never one of the
row's angles and is **not part of any lane** (R2). On request only; never `--fix` — it writes to
the tree.

Each agent gets the changed-file list, the diff, the repo file, and one paragraph of intent —
**never my reasoning for why it's correct**: it's the thing under test, and it comes back as
agreement. They have no shell, so whatever they must see travels in that prompt.

Fire every reviewer as parallel Agent calls in ONE response, each by its own name — and put the
linter (§5, step 1) in that same response, so it runs while they do; the build and the tests wait
for the answers. One response, never a chain of one-agent responses.

Each name is a different **search procedure**, not a different topic — fire exactly the ones my
§0 line named, no more and no fewer:

| # | angle | agent | appears |
|---|---|---|---|
| 1 | flow | `flow` | in a row |
| 2 | half-fix & consistency | `half-fix` | in a row |
| 3 | contracts & call sites | `contracts` | in the rename row · also a conditional |
| 4 | error paths & concurrency | `error-paths` | conditional only (R2) |
| 5 | seams | `seams` | conditional · the orchestrate row (§0.7) |
| 6 | external data | `external-data` | conditional only |
| 7 | value integrity | `value-integrity` | conditional only |
| 8 | type design | `type-design` | conditional only |
| 9 | tests | `tests` | conditional only |
| 10 | necessity | `necessity` | conditional only (R10) |

The §0 rows name only angles 1–3; 4 through 10 ride a §0 trigger and never a row — the one
exception is `seams` in the orchestrate row, over the integrated diff where the parts meet. §0 spells the
names with spaces ("error paths", "external data"); the agent to invoke is the hyphenated id in
this table. What each one actually hunts is in its own file; if an angle keeps coming back thin, I
fix that file rather than padding the prompt.

Return contract (enforced in every agent file): a compact list of `file:line — one-line claim —
severity`. No prose, no code quotes, **no suggested fixes** — I derive the fix from the cited line
myself.

**When a batch comes back with more than 5 findings** (counted BEFORE dedupe), the
`verify-finding` pass is **not optional** (R4). It runs as **ONE agent for the whole batch**: I
number the findings, hand it the list, the changed-file list and the diff, and it opens the cited
lines once and returns one line per finding, `#n · score 0–100 · why`. Drop only what scores
**under 60** — the band above that is "plausible but unconfirmed", and the gate below forbids
dismissing exactly that — and say how many fell. This is a **pre-filter, not a verdict**: what
survives still goes through the gate below by hand. Five or fewer findings — skip it and open them
myself; the filter costs more than it saves at that size. A batch **dominated by `high`** is not an
exemption either: those are the claims where being wrong is most expensive. Nor is a batch
**dominated by `low` or by doc/comment findings** — "ten of them are stale doc lines, grep is
cheaper" is my own judgement put back in the seat the filter was built to take, and the checker
reads the count from the agents' answers, so the skip surfaces as a WARN whatever the receipt says.

🚩 **Gate:** dedupe by `file:line`, then open every cited line and re-derive severity myself — a
finding is a hypothesis, not a diagnosis, and the catalog's "How review fails" applies to my
judging of it as much as to the reviewers. Most skeptical of race claims: agents routinely miss an
outer lock or an interleaving that can't happen inside one frame. Every finding ends fixed,
**refuted against the source**, or named as pre-existing (the third answer below) — never dismissed as "sounds plausible either way", never
auto-applied because it sounded confident. A finding earns a fix only with **three answers**:
where the trigger is shown reachable in the source, what harm the user still sees after every
existing fallback and recovery has run, and why it belongs to this task. Reachable with no harm
left is refuted, not fixed; a real defect this change neither made nor touched is named to the
developer in §10, not fixed in this diff. Before I lean on a finding's frame I check it: every
name it cites has callers (grep), the guard it relies on has its preconditions met, and a
"divergence from the reference" is older than a day (`git log -S`). When a finding turns on how a third-party API or
protocol actually behaves, **I fetch its current docs myself** before accepting or refuting it — a
stale-API mismatch is invisible to pure code-reading, and §10 names the library and what I
checked. Confirmed fixes go in as ONE batch, then §5 runs through once in its order — linter,
targeted tests, build; the full suite waits for the publish step. Zero findings is legitimate
only if I say "0 findings" out loud.

🚩 **The full test suite runs ONCE per change, at the publish step — not per task** (R2, R8; the
developer's call on 2026-11-07, when a task's rounds cost 30 minutes of builds and full runs, most
of it re-testing code the round never touched). Inside a task, after a fix batch: the linter on the
touched crates, the **targeted** tests of the modules the change touched (`cargo test -p crate
module`) — where that is cheap — and, once no edit is left, the build of what the developer looks
at (§5's order). A crate whose test
target rebuilds a heavy binary is left to the publish run, and §10 says so. The full suite runs
inside a task only when the developer asks, or when the change is to the test infrastructure
itself. **When §9 owes a `fix-diff`, only the linter runs beside it**:
finding a reason for one more edit is that agent's whole job.
The publish run goes through the recorder, so a tree that passed is remembered and not tested
again: `node "{{CLAUDE_HOME}}\pipeline\tested-tree.js" run -- <the repo's suite command>` —
spelled exactly as the repo's publish step spells it, because the record matches on the command —
and before any suite run, `… tested-tree.js check -- <the same command>`: exit 0 = this exact tree
already passed under this exact command, skip it and say so; any other exit = run it, through
`run`. A red publish run, its fix and the re-run is the one tolerated second run. A bug's repro test
(§1, §7) is targeted and is not this run. A **targeted** run (`cargo test -p crate name`) is the
build-equivalent and is not bounded — but it is run **once per edit**: the same command again with nothing changed between only re-prints what
was already on screen, and each re-run is a whole turn over the full context. The batch itself
lands in **one pass**: every confirmed fix, then one check — not fix, check, next fix, next check
(seven checks in 76 s on one round). One pass is **atomic**: Edit calls in one response, or ONE
spec through `node "{{CLAUDE_HOME}}\pipeline\apply-batch.js" <spec>` — it checks every hunk
first, reports every stale `old` at once and writes nothing unless all match — never a hand-rolled
replace script that asserts hunk by hunk and dies with half the files written. The `old` text is
copied from a read made after the last edit to that region (§4's last bullet), not from a
reviewer's quote or from memory. The build goes in the **next** response, after every edit
reported success: never beside the edits in one response, never `fix.py; cargo …` (`&&` at
most) — a build launched before the edit's result is in compiles whatever half of the batch
landed (three red clippy runs on one round, 03.10). The checker counts the full suite past two on
one tree (a pull, rebase or switch puts a new tree under the next run), the repeat without an
edit, a build launched blind beside an edit that failed, and the fix-by-fix ping-pong after the
review — per review round, closed by a commit or the full suite, as green builds each followed by
one more code fix; repairing a red build and §9's checks (the linter beside fix-diff, the build
after its fix) are not pairs.

## 7. Runtime verification (the strongest gate)

Tests + review + green build stay silent on behavioral/resource defects — so *drive the actual
flow and observe it*:

- touched render/perf → re-measure with the counters; did real work actually drop, not "looks
  smoother".
- touched a behavior with a harness/smoke → run it (non-zero exit = fail).
- touched visible UI → drive it and **look at the frame** (screenshot); never infer it from the
  code.
- otherwise → exercise the real flow end to end and watch the result.
- always → drive at least one **unhappy** path: the error branch, the empty list, the dropped
  connection. Not only the path I built the feature for.

🚩 **Never poll with `sleep`** (R1). A task started in the background **announces itself** when it
finishes; waiting for it by hand is pure loss. Rules: work started in the background is not polled
— I do something else and read the notification; external state the harness cannot see (a CI run,
a deploy) gets ONE wait sized to how fast that state actually changes, never a blind 200 seconds; a
foreground `sleep` longer than ~15 s is the smell itself. When a wait genuinely has no alternative
— a local process that must finish handshaking before I can drive it — the wait is sized to that
handshake and stated in §10, not rounded up to a comfortable number. The checker counts the whole
task: a note under 30 s, a WARN from 30 s, a louder WARN from 120 s, and a WARN for any `sleep`
inside a loop. A wait I declared as unavoidable is excused the same way every other gate is:
`SKIPPED:`/`N/A:` with the reason, on the receipt line. And since the WARN came a task too late
to save the turn that waited, a **PreToolUse hook (`pipeline/no-poll.js`) refuses** a shell
command with a `sleep` inside a loop or a single wait of 30 s or more before it runs — the
refusal names §7; the answer is to end the turn and read the notification, or the `Monitor` tool
for a local process condition, never a reworded loop. The one wait §7 allows — the unavoidable
handshake — is declared **in the command itself**, `# unavoidable: <what must finish>`, and the
hook lets that single wait through; the receipt still owes its `SKIPPED:` line, and no
declaration passes a loop.

🚩 **Bootstrap (once per repo):** verification needs an **observation channel**, which a GUI lacks
by default. The repo file must name at least one: a run command that launches into a known state;
a counter/probe I read back after driving the flow; a smoke command that exits non-zero; or a path
the app writes a frame to. If none exists I build the cheapest one that fits the change, use it,
and write it into the repo file.

🚩 **Gate:** "it works" ≠ "it's done" — I checked the **side-effects** and modeled the whole
runtime, not just the happy path. I state the concrete observation: "repaints 60/s → 0 idle",
"smoke exited 0", "frame at /tmp/x.png shows the panel" — never "looks smoother". If I did *not*
verify live, §10 reads `NOT VERIFIED LIVE: <reason>` **plus the one thing that would have verified
it**. That string is a defect I'm handing over, not a pass — and the reason must be a fact about
the environment I can't change this session (no display, no credentials, needs a live feed). "No
harness exists" is not a reason — that's the bootstrap above. The one other exit is `N/A: no
runtime surface`, and it is a claim about the **diff** — nothing this change does is observable at
runtime. A feature always has a surface; if I'm reaching for N/A on one, I've misclassified it.

## 8. Cleanup

**Refactor only** (§0's table, R7), or when asked. Run `/simplify` over the diff for reuse /
simplification / dead code / altitude — **after** the §6 fixes land, over the already-fixed tree,
never concurrently with them (both write), and **before** any `fix-diff`. Read its diff once, on
the spot, and revert anything that alters behavior — I am the only one who knows what the behavior
was *supposed* to be. Its edits get no verification round of their own: they count toward §9's
condition like every other post-review edit.

On every class, grep for names this change retired — a dead-code lint won't catch them: a public
item and a never-true branch both look alive.

## 9. Delta (the exit check)

Everything I wrote after §6 — the fixes, the cleanup edits — is the least-reviewed code in the
change. **Condition:** those edits touched **3+ files of code or a signature** — a test file or a
document beside a fix is not a third file (R5: the old count fired on nearly every task and
returned 7 `high` in 60 runs) → one **separate agent**, `fix-diff` — *did these edits break, or fail
to actually fix, what they claim?* Scope: exactly those edits plus the call sites and readers of
what they touched — not a re-hunt of the tree §6 already covered.

Below that condition I read my own delta and the build covers it. This is the one place the
pipeline trusts my proofreading, and it is a measured call (R2), not a mood.

🚩 **Gate:** it runs **once**. A confirmed `high` → fix, build, and I read that fix myself — no
second run; the checker warns on it. Only the linter runs beside it; the targeted tests and the
build follow its answer, and the full suite waits for the publish step (§6) — the checker warns on
a suite launched before the answer when its fix then re-ran it. Wrote nothing after §6 → §6 already
covered the shipping tree; say so in §10.

## 10. Receipt — this block IS my completion message

This block is how I report a finished task; there is no other format. If I'm about to type "done"
in any other shape, I'm writing this instead. No block = not done. Sized to the task — trivial
collapses to a single line; otherwise every line is present and `N/A` is never deleted. If writing
it reveals a stage I skipped on autopilot, I go run that stage instead of writing the excuse.

```
Class + recipe: <what I stated at §0>
0.5 understanding: <asked n question(s) in k window(s): what was chosen · решил сам: … | Понял так: … | N/A: trivial> <a confirmation window before an outward action: "N/A: confirmation, <what>">
1 ground truth:  <file:line I read / the number I measured | N/A> · parallel: <none (n commits · m PRs read) | overlap: <sha/#PR> — stopped | N/A: no other contributors> · sins: <catalog classes the task is exposed to | N/A: trivial>
2 runtime model: <changed X -> observed by Y -> re-renders Z | N/A>
4 decommission:  <superseded symbols grepped, 0 hits | deferred: sym — reason | N/A>
5 build+static:  <exact command> -> <pass | fail: ... | no static checks — reported>
6 review:        <N agents · angles fired · conditional: <which | none added: trigger I checked + why not>> · overrun: <n of budget N files — within | necessity ran | N/A: no code>
  findings:      <n: n fixed / n refuted / n pre-existing named | 0 findings> · verify-finding <n dropped | N/A: ≤5>
  refuted:       <file:line — why it doesn't hold | none>
  docs checked:  <library/protocol + what I verified | none needed>
7 runtime:       <flow I drove -> what I observed | N/A: no runtime surface | NOT VERIFIED LIVE: <reason> + would need: <the one check>>
8 cleanup:       </simplify read, n reverted | N/A: not refactor> · retired names grepped: <0 hits | ...>
9 delta:         <fix-diff ran once, n findings | read myself: <n> files, no signature | nothing written after §6>
check:           <gate-check by hand: clean | WARN ... — <fixed | why it stands> · report: gate-report-<session>.txt | N/A: trivial> · leak-review: <VERDICT: … (n commits) | N/A: no foreign commits this session> · release surface: <sha — what it changed, read by hand, ack | none pending | <file> edited by me | N/A: no section>
Deviation from the §0 recipe: <none | ...>
```

A skipped gate goes in as SKIPPED with a reason — a skip I don't write down is a lie. Filling a
line with a claim I didn't perform is worse; every line names a concrete artifact.

**No hand-back tail.** The message does not end on "worth checking X" / "стоит проверить X" or a
list of what is left for the developer to look into. A check one tool call away is done before
the message; one I cannot do this session goes in on its line as SKIPPED or NOT VERIFIED LIVE with
the environmental reason. The checker WARNs on such a tail in the text the turn ended on.

🚩 **Check (every class but trivial):** the receipt is my own account of myself, so it is not the
evidence. `~/.claude/pipeline/gate-check.js` reads the session transcript straight from disk and
compares what I declared with what the record shows — class line vs edits, angles named vs agents
fired, `fix-diff` count, `/simplify` order, test-suite runs, `sleep`, the receipt — and writes
`last-task-<session>.json` plus `gate-report-<session>.txt` beside it, per session, because several
run at once. There is no audit agent (R2).

It runs two ways, and the order matters: the **Stop hook** fires only when my turn ends, so the
digest it leaves behind describes the *previous* task. So before the receipt I run it **myself**,
from the repo root:

```
node "{{CLAUDE_HOME}}\pipeline\gate-check.js" digest --hand
```

Absolute path and `--hand` both matter: PowerShell does not expand `~` for a native argument, and
without the flag the script blocks on a stdin nobody is writing. **Check the `session:` and
`task prompt:` lines it prints against my own task** — with several sessions live in one repo the
newest journal is regularly a neighbour's. When they do not match, pin it: `--session <id>`. It
writes its digest to `hand-<session>.json`, never to the hook-owned files, and no ledger row. Every
WARN it prints goes into the `check:` line — fixed, or explained out loud; a WARN I drop quietly is
a skipped gate. The report path goes there too, so the check is the developer's to read, not only
mine.

The checker has its own regression suite — `node "{{CLAUDE_HOME}}\pipeline\test.js"`,
non-zero exit on failure. Every case in it is a hole that shipped once; after ANY edit under
`pipeline/` I run that instead of re-reading the diff.

🚩 **Review the reviewers (every ~20 recorded tasks, or when asked).** The same pass writes one
accounting line per task to `ledger.jsonl` — what each angle cost and what it caught, taken from
the transcript, never from my report. `node "{{CLAUDE_HOME}}\pipeline\stats.js"` turns it
into a scorecard and proposes measures at fixed thresholds: an angle with zero *unique* findings
acted on over 12+ runs leaves the row for the conditional list; under 40% acted on — judged over
at least 20 findings, so one of them cannot flip the verdict — means its search procedure gets
narrowed; mostly duplicating another angle means folding the two; three times the median cost per
useful finding means a cheaper model. **A proposal is not an action** — I apply one only after
reading the angle's own file, and the measure is never "delete": an angle with rare but serious
catches always looks worse in a table than a chatty one. Two things the table cannot see, and I
say so rather than pretending otherwise: it dedupes by exact `file:line`, so two angles describing
the same defect at different lines both count as unique; and misses — what the review let through
— are not in it at all.

Misses are counted by the **seeded battery** instead (R9), run in the same pass:
`node "{{CLAUDE_HOME}}\pipeline\eval.js"` (in the background — one headless run per case)
replays every angle on small invented changes with a planted defect, plus clean controls, and
`verify-finding` on batches of known real and false findings (a real one scored under 60 is the
filter's miss, a false one kept its false alarm); `stats.js` prints caught / missed / false
alarms per agent from the latest run. A miss becomes a
`## Known misses` line in that angle's file, then a re-run of its case; a defect that got past a
real review and surfaced later becomes a new case in `pipeline/lib/eval-cases.js`, invented names
only. Each angle file also carries `## Known false alarms` — the shapes past findings were refuted
on — so a refutation I wrote once is not paid for again; a new recurring one goes there.

The Stop hook stays as the part I cannot skip: if a task opens with a `<pipeline-gate-check>`
block, that is the previous task's report resurfacing — read it and say plainly whether a gate was
really skipped before starting the new work.

## 11. Commit (only when asked)

Follow the repo's commit conventions. Keep internal/working docs out of a public repo.

**The rules themselves live in a repo too** — the developer's own rules repo (public; only the developer pushes), whose checkout
on this machine is recorded in `~/.claude/pipeline/rules-repo.local` (written by its `install.js`,
never exported). A task that edited `~/.claude` (this file, an agent, anything under `pipeline/`)
or a project's gitignored skill ends with the export — and this is the one push that needs no
asking: that repo is the developer's own mirror of this machine, created for exactly this; the
ask-before-push rule is about the project repos:
`node "{{CLAUDE_HOME}}\pipeline\export-rules.js" --project <repo> --commit "rules: <what
changed>" --push` (the checkout path comes from that file; a positional path overrides it).
Skipped, the checkout drifts behind this machine and the next install elsewhere brings back the
old rules.

🚩 **Gate (public export):** that repo is public and its `main` refuses force-pushes, so whatever
an export carries is published for good — a later "neutral" commit does not take it back. Nothing
from a project goes into anything under `~/.claude` that the export copies (rules text, agent
files, scripts, comments, **test fixtures**, commit messages): no branch, repo, host, organisation,
person or nickname, path or secret name taken from the project I happen to be working in. Examples
and fixtures use invented names (`origin/port-base`, `src/x.rs`). Before every `--push` I read the
export's diff in the checkout — including the base64 bundle `pipeline/install-pipeline.sh`,
decoded — and grep it for the current project's identifiers; a hit is fixed before the push, never
after it. `export-rules.js` enforces this itself against `~/.claude/pipeline/private-terms.local`
(this machine's list, never exported; UTF-8 or UTF-16 with BOM): before anything is staged it reads
every file the commit could carry by content and by name, the bundle decoded, the commit message
and author — literally and separator-blind — and before a push every unpushed commit; a hit
refuses. Without a usable list a dry export warns and a `--commit` or a `--push` is refused.
`--push` alone sends the commits already made and warns when the fresh export left changes no
commit carries. A refused export
leaves its unscreened copy in the checkout, uncommitted: never commit that by hand. A refused
push leaves the new commit local: fix it (amend or rebase — unpushed commits only) and run the
export with `--push` again; it pushes pending commits even when nothing new changed. A term that
also folds into a public spelling (a domain vs a public org name) refuses every export — list
the narrower private form instead. A new private
project starts by adding its names (repo, branches, hosts, people) to that file. Once (2026-10-06) a private branch name reached that history through two test
fixtures, and it stays there.

## Sin catalog — code that works and should not exist

Read before planning (§3) and again before judging a finding (§6). A **bug** is a wrong output: a
test or a glance catches it. A **sin** is the lazy or showy path whose output is right — the tests
stay silent, and the user pays in CPU, memory, latency, a lost control, or the next reader's time.
The candidate test: I saved my own effort at the machine's or the user's expense — produced more
than needed and threw the rest away, rebuilt something unchanged every frame, kept a second copy
of a truth (a hardcode beside the theme counts), or added an entity "just in case" that now costs
synchronisation. Every class below happened in a real codebase; the examples are generalised.

**The audit question over all of it:** take away, in thought, the whole mechanism, then each flag,
lock, cache, timer and branch. Which requirement of the task stops holding, on a concrete scenario,
at the frequency it really happens and with its real effect on the user? None → delete it. Needed
but heavy → rewrite it simpler, in the project's own style. A project's own sin log, when its repo
file names one, keeps that codebase's measured cases and where each class lives there; the classes
themselves are here.

### Goal over the formal action

- **The action done, the goal missed.** "Raised the reader's priority" — above whom? The workers it
  competes with already had the same one. Done means the behaviour the user needs, reached among
  the real neighbouring mechanisms on the whole path to the consumer; a call that exists, its name
  and a "done" report prove nothing. For a user-facing result the check is what they see, or what
  is left behind (an order still resting after its move was refused), after my "done".
- **"Why?" is asked from the task's end goal, never from the code's own purpose.** "To reconnect"
  does not explain why passing a setting tears the session down when the other side accepts the
  value live. First the action's right to exist, then its correctness; green tests of an internal
  mechanism do not prove it is needed. A developer who has explained the goal owes no longer prompt.
- **A fixed source, then the old wrong value preserved by a wrapper.** Before a compatibility layer
  keeps the old number alive, ask why the formula was written as it is — `max(floor, computed)`
  already gave the right result once the data was right (§1 "why was this line written").
- **The literal reading over the meaning.** "Why two identical functions?" asks to remove a
  duplicated algorithm, not to reach one function. Weigh the readings against the goal; when the
  literal one degrades the target result, revise the reading — never defend the regression.

### Treating problems nobody proved

- **"Could theoretically" → a flag, lock, state, gate or timeout.** Only a proven scenario earns a
  fix: which input arrives, which branch takes it, which field changes, what harm is observed. "A
  real possible problem" almost always names an imagined one (§6's three answers).
- **The protection creates its own failure.** A guard owes the threat's probability AND the list of
  failures it causes itself. Strict validation behind an authenticated transport (garbage gets
  through ~2⁻³² per packet) rejected a legitimate NaN from 0/0, so the whole patch was dropped,
  repaired, re-sent with the same NaN — a repair loop forever.
- **A barrier took a control away.** An abort guarding a boundary that existing tokens already held
  removed exactly the button the user needs in the emergency state (a hung worker). A behavioural
  regression for the user stops any "improvement", however right it sounds.
- **Polishing what production lived with for years.** Years without a complaint are a contract.
  Cosmetics bought with a call and a linear scan on every draw and hit-test is a regression.
- **A threat model nobody built.** Anti-replay against an on-path attacker who could simply drop all
  traffic — and it dropped reordered packets carrying useful load. First: who attacks, what can they
  do, why is that worse than a plain drop.
- **Requirements from an environment the product does not serve.** A link nobody can work over
  does not dictate timeouts; degradation there is normal, not a bug.
- **The cost of the error sets the precision.** A race with two honest outcomes — an extra re-read
  of a list, two identical notifications, a label that shows the neighbour value for a frame, stale
  rows the next periodic reconciliation removes — is not fixed with a new machine. Precision is owed
  where the error hits someone else's object (a "remove" click on an address a new object now
  holds: check the key AND the unique id) or breaks a limit the user set explicitly ("one order per
  market": claim it atomically before placing). Before guarding, price the error: what the user
  loses, how often, and what the next step repairs anyway. Precision finer than the next step can
  use is waste (an exact price-and-time pair under a lock, for an order that takes hundreds of
  milliseconds to reach the venue); the same data may owe a display and an automatic action
  different freshness (a headline still worth reading at 11 s is too old to trade on at 10 s); a
  cheap retry is kept per item, so one "already done" answer in a shared batch cannot starve the rest.

### Plausible instead of verified

- **A mechanism invented to fit a correct conclusion.** "It fires before the filters, so it sounds
  even when a filter rejects" — the conclusion held, the mechanism was false (independence on
  another axis, not order). The explanation that suggests itself is checked twice: it was fitted to
  the answer, not read from the code. The same holds for a verdict reached by name association.
- **The spec or the label taken on faith.** A literally executed approved spec broke a transport
  contract for every consumer. "Why" is asked of every new method, field or move, specified or not;
  anything outside the task's layer (transport, handshake, global tokens, init order) is a stop and
  a question to the owner before code.
- **"No analog exists" — searched at the wrong level.** The reference is the library AND the
  application built on it; one unsuitable candidate proves nothing about the rest of the codebase.
- **A description taken for the code.** A post, a design note or a comment saying the code "already
  does X" is not evidence that it does; open the code.
- **A canon moved by its name, not by its decision table.** Threshold, quorum, cooldown and sample
  must match, not the title: a liveness detector "ported" with 25 s → 8 s and a quorum replaced by
  "the quietest shard" dropped every live connection all night. Pressure to be quick is no licence
  to graft half a canon onto the old structure.
- **Order of argument evaluation assumed.** Many languages and compilers do not fix it: two reads
  that advance one stream, passed as two arguments, swapped on another compiler. Order-dependent
  calls go in separate statements.

### Symptom instead of root

- **The fix at the place the bug shows, not at the broken precondition.** When production code looks
  strange, restore its invariant first — often a one-line seed of a counter — and only then decide.
- **Hooks multiplied where the error is visible.** Work back from the result: the minimal fact →
  where it first becomes complete → who already owns that point. A fact dragged to its consumers and
  guarded against staleness means the solution was built from convenient call sites.
- **A perf fix proven on one caller.** A green A/B of one caller is not a general improvement: a
  symmetric control case, the same build profile for baseline and candidate, the neighbouring loads.
- **A green test that legalised the patch.** A test asserting the wrong fix's behaviour is the same
  sin as the patch.
- **A guard on the wrong value breaks recovery.** Applied ≠ expected: a freshness guard keyed on the
  last APPLIED sequence drops the recovery snapshot that legitimately arrives after the diffs. Every
  guard is run on the recovery scenario, not only the happy path.
- **One label glued different failures.** Errors merge only when they share one proven recovery and
  the next request really changes; otherwise the same forbidden request repeats, and an amend path's
  shared fallback cancels a live order.
- **The feature switched off instead of repaired.** Disabling a feature or a compiler pass is only a
  temporary emergency measure. The repair reproduces each failure with it on, fixes the first broken
  invariants, and proves with a sentinel that it is not a hidden no-op.
- **A regression admitted and shipped as done.** "The cost of safety" is still a regression: restore
  the working path, name the remaining defect, never bend the acceptance criterion to the code.

### New machines and second truths

- **A list + a lock + helpers where a range carries the meaning.** Monotonic ids of one window are a
  first/last pair. The chain new structure → its lock → its helpers → an audit fixing the structure's
  own bugs is a new dump on top of the old one: the compact data model first, code after.
- **The "almost ready" state.** A layer waiting for a neighbour's proof after the fact. A proof goes
  inside the packet or event itself.
- **Slots and two-phase protocols where production wrote directly** under an existing lock for
  years. A race with two honest outcomes is not repaired with a new automaton.
- **An enum or record over the same scatter.** If the field combinations merely moved into
  `State.field`, the sin got longer; only a model where they collapse into explicit states shortens it.
- **A rare tail bloated a shared hot entity.** Fields and an exactly-once machine added to the event
  record of every producer for one source's bookkeeping, while the side effect had an owner. A
  specific effect stays with its handler; a shared hot model grows only by semantics all its users need.
- **A second store beside the canonical state** — a map of what already lives on the object:
  double-apply, rebuilds, and "who is the source of truth"; the consumer joins two maps.
- **A cache plus publishing methods instead of one validity flag.** "Do not hand it out until it was
  computed once" is one value plus `is_calculated`.
- **A second copy of state for bookkeeping.** An event carries facts; the owner judges them.
- **Produced twice, half thrown away** — a final state built in the loop and again in a finaliser; a
  whole area drawn every frame and then clipped to the visible window. After writing: what of the
  produced is discarded?
- **Two entities "just in case".** Two caps on one question (keep 4000, draw 500) forced a sort of the
  whole list on every update; one cap on a ring, where the old falls out by itself, is the model.
- **Corpses.** Grep every new public name: declaration plus definition and nothing else is dead on
  arrival — a validation nobody runs, a container without its promised atomicity, an assert-only
  constant with no assert.

### Hot path

Hot = more than once per 100 ms in total (a tick, a frame, an order update, a drain). Cold (init,
save, logging) is written for readability, not speed.

- **Zero work costs zero.** An empty input exits before the first allocation, copy, lock, query or
  serialisation: a 300 ms job that allocated, locked and copied an empty queue before checking it.
- **Under a lock, only the insertion.** Computation outside the critical section; a cheap dirty hint
  checked before the lock — a hundred workers locking to look at an empty queue fight the writer.
- **The cost of CoW / `Arc` is paid on the NEXT mutation.** A cheap snapshot pins the refcount, and
  the next write deep-clones the whole container. Two-minute greps: who else holds it, who else writes it.
- **A pattern not carried through the whole path** — a sectioned wire with a monolithic build: a
  cheap judge followed by a full rebuild on every change.
- **A heavy call in a hot path → the project's canon, not a cache** — a timezone conversion through
  the system API on every tick, where the canon computes the offset once per cycle.
- **The cost of delegation** — one shared algorithm behind a wrapper still adds a jump per call; check
  the caller's machine code in the target profile. `inline` and green tests prove nothing about it.
- **Safety layers add up.** Full validation, then a second pass, then a lenient fallback parser: the
  success path costs the whole chain. The repair is to check while parsing, in one pass, and to
  measure the whole route with its fallback — deleting a check mechanically can break safety, and
  a new "small inputs go the old way" fork only hides the overhead.
- **Per-byte stream reads in a hot codec** — walk the buffer with a pointer.
- **The hot path reaches the outside world** — a render that reads the file system for a dropdown.
- **An own protection over the dependency's built-in one** — a staggered start "against a burst"
  where the transport already retries and rotates: the user pays the slow start, every time.
- **A notify that wakes everything, a timer pulse "to be safe"** — §2: name the changed input and its
  consumer before any notify; a dirty flag means "this render is stale against this input".

### Precedent before invention

- **The average-ward solution.** Familiar tricks assembled without deriving the minimal actions:
  an extra runtime to probe one port, an exact OS version constant, a guessed disk margin, a new
  connection per command, a server fingerprint checked against itself. Working pieces do not prove
  they are needed; a simplification pass checks their form, not their right to exist.
- **A ritual "as usual" with no practical meaning.** Showing a user a key fingerprint and "Trust?"
  when they have no reference and no way to check it. Never hand the user a decision without the
  data and a way to choose.
- **A hand-written utility beside a linked library that has it** (§3) — what does production use
  today; grep the linked libraries; no speed claim without a measurement.
- **A foreign form beside an analog.** A variation is a copy of the neighbour's form with the one
  difference the need demands.
- **N prompts instead of one required read.** Not reconstructing the existing path (action →
  invalidation → re-read → delivery) produced fake values, a new channel, a new flag. If the user has
  to ask "did you read it?" the research failed: roll back the speculative edits and close the path.
- **A lifecycle rewritten for one setting.** A thread created suspended and started by hand inside
  its constructor ran a half-built object. For a local setting: open two analogs and the
  dependency's implementation, then change the narrowest point.
- **A function that makes its caller compute its arguments** — a seven-argument factory where the
  constructor could derive them; bool → string → bool across one call is a stop sign.
- **A towel of copies before a closure** — eighteen field copies where the closure could own the command.

### Removal and refactor

- **The carrier carried payload.** Before removing a mechanism, list what it did on the side
  (immediate busy indication, a repair request, a freshness judge) and move each onto a production
  mechanism as its own step — or it is cut silently and returns as "a regression from nowhere".
- **A refactor of form broke the machine effect.** First the table: who writes each field, where,
  when, and who reads it; then the reduction. The observable behaviour is the contract.
- **Review oscillation is an argument about weights.** When two audits swap positions, stop
  re-summing: a fixed order decides — not below the production bar → no new entities → minimal diff.
  A one-time saving of developer effort never buys a breach of that order.
- **"Align the forms" cemented a mechanism nobody needed.** Before making two implementations
  symmetric, check each one's right to exist.

### Roles, layers and API

- **"Code in file X" ≠ "runs in role X".** A gate added on a path that executes only in the other role
  is dead on both sides: start a caller inventory with the role it runs in.
- **Hidden from the API, kept in the core.** The model is fixed, not the visibility; look one level
  below the API surface.
- **A byte match is not an architecture match.** Count the locks on the hot path, compare with the
  reference, and say why they differ.
- **Internal scaffolding leaks outward.** A UI reads ready state and sends intents; wire structures,
  internal mutable state and blocking calls belong to a diagnostic layer.

### Structural and algorithmic classics

- A god object — orchestration, lifecycles, foreign API specifics, config and dead code in one class.
- A subsystem spread over six files for a simple action (a class hierarchy and a DAG planner for one
  request and a loop); a linear process coordinated through database inserts and triggers, with
  nested data windows fetched independently (fifteen jobs where one covers them).
- A subsystem duplicated in two modules with diverging copies; a double recalculation (a trigger
  plus an explicit call after commit).
- A push signal wired only into a log while polling does the work; extra synchronisation over a
  thread-safe container (a queue with a semaphore plus an own event: a race between push and reset).
- A subsystem that silently does nothing (a GET on a POST endpoint, always 405, masked by real traffic).
- Dead code shipped beside live code; defensive re-sanitising in every function instead of one
  contract at the boundary; a foreign language's patterns imported without need; decomposition by
  technology instead of responsibility (adding a source touches sixteen places).
- One field mentioned five times in CRUD boilerplate; a database round-trip per row; data reloaded
  that the parameters already carry, or one object loaded twice (once for the log, once for the
  work); one filter run two or three times per pass.
- "LRU" that evicts an arbitrary element; FIFO as a map plus an O(N) minimum search beside the right
  primitive; O(n²) string building; a heap string as a map key where an integer fits; a conversion
  chain twenty times slower than the direct accessor; an unbounded backoff that blocks a thread.
- A "ring" that is a vector with a front drain — megabytes moved per shift, and a consumer that
  addresses by position falls back to a full rebuild; it hides until the buffer first fills.
- State inferred from a disappearance plus a grace timer instead of the flag the source already sends.

### Documents

- Line numbers rot silently and fake rigour — names instead of addresses, a file name once.
- Meta-talk about the document, a table of coordinates instead of meaning (a cell that can only say
  where something lives is a column too many).
- A structural contradiction — "the single chain" followed by "three paths outside it": one honest
  map, "the main route + N detours".
- A document with an invented mechanism is worse than no document (the plausible-instead-of-verified
  class above).

### How review fails — mine of the findings, and the reviewers' of the code

- **Everything approved on one part's justification.** Each part of the diff owes its own reason.
- **A locally convincing repair without the system model.** Before choosing a fix: inputs → state and
  ownership → every affected call → the observable result; decide the contract and who depends on
  each old outcome. Weigh a fix, a simplification and keeping the behaviour against each other,
  CPU, memory and failure paths included. Consumers are read even when they may not be changed; an
  unverified essential link blocks the edit rather than becoming "no impact".
- **Reasoning about frequency or cost from the code** — five rounds of guesses that one counter
  settled in one run (§1's gate: measure).
- **State preserved across a context change nobody needs.** Before carrying a screen through a
  switch, ask whether the user needs that screen in the new context — closing it, and loading fresh
  on the next open, is often the whole fix. An accident of old code is not a requirement.
- **"A guard exists" ≠ "recovery happens"** — trace each guard's preconditions.
- **Devil's advocate inside a false frame is worth zero.** Break the frame first ("does this layer do
  that at all?" — one grep of the callers); then refute the consequences.
- **A finding on dead code or on a one-day-old feature** — callers of every name, `git log -S` for age.
- **Padding.** Re-opened documented issues, cold-path cosmetics beside hot problems, a line written to
  fill the report: two proven facts beat ten associations. "Needs checking X" where one grep answers
  is parked work (§10's hand-back rule).
- **Incomplete research presented as proof that new code is needed** — one unsuitable option does not
  show that nothing in the codebase fits.
- **An inefficiency seen, then hidden behind a log level.** Update the state always; log the first or
  the changed value. Both steps are owed: every analog searched, and the best user-facing meaning
  derived even when no analog exists.
- **A verifier that trusts without a spot-check; an audit against the author's own journal.** "Marked
  NOT-A-FINDING by the author" and "matches the canon" in a comment are opened and compared line by
  line; the author is the worst auditor of their own code.

## The principle over all of it

**Model the runtime; don't scan lines.** "Find all problems" ≠ "find bugs in the shown code" —
trace the whole update/observe/render graph, not suspicious-looking lines. A sin outlives the test,
the review and the green build; only §2 (model) and §7 (runtime) catch it.

## Cost note

What scales with the task — its class, plus the one ground it lands on — is the **width** of §6,
never its existence: it fires on everything but trivial, and §7 on everything with a runtime
surface. The parallel reviewers are the default, not the expensive option — backgrounded beside the
linter, they cost wall-clock once. The heavy runtime harness is what scales down on a small change,
not §7 itself: every non-trivial change gets **some** observation, even if it's one counter or one
screenshot. "Too expensive" is a reason to run the narrow version and say so in §10 — never a
reason to run zero.
