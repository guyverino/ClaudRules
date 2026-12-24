---
name: publish
description: Publish a local change to Moonbot-Tech/MoonTerminal as a Pull Request and land it on main. Creates/uses a topic branch, rebases onto origin/main and resolves conflicts locally, runs the local gates (cargo fmt --check, build --all-targets, clippy -D warnings, cargo test, FireTest when a runtime surface is touched), reconciles the open GitHub issues (Closes / Refs, rewrite or split the partly-done ones after merge), pushes and opens a PR, squash-merges it on green local gates without waiting for CI, and watches CI in the background; asks once about reshooting the site's atlas and does it after the merge. Trigger on "выложи правку" / "publish my change" / "open a PR" / "/publish".
---

# Publish a change as a Pull Request

`Moonbot-Tech/MoonTerminal` is **one shared, PUBLIC repo**; contributors are Collaborators
who push **topic branches** to `origin` and open PRs — there are no per-person forks. CI on a
PR (`.github/workflows/build.yml`) builds the **release `.exe`**, runs **`cargo fmt --check`**,
**`cargo test --workspace`** and **`cargo clippy --workspace --all-targets --locked -- -D warnings`**
(all blocking, clippy since #739) and cargo-deny. Every one of them is run locally first, with
the same command, so the PR does not go red on something a local run would have shown — and
every gate's result goes into the PR body.

The full written rules live in `docs-internal/AGENTS.md` → "Collaboration & Publishing". This
skill is the executable checklist. Do the stages in order; **stop and ask** the developer on
any unresolved conflict or any red gate — never publish over one.

## 0. Preconditions

- `gh` CLI must be authenticated (`gh auth status`). If not, stop and tell the developer.
- The working tree change is committed as one or more **conventional commits** in English
  (`feat(scope): ...`, `fix(scope): ...`, `chore: ...`), lowercase description, no trailing
  period, first line < 72 chars, and **no `Co-Authored-By` trailer**. If there are uncommitted
  changes, commit them first (ask for the message intent if unclear).
- Optional arg is the PR title, e.g. `/publish "feat(header): core selector before rate ticker"`.

## A. Get onto a clean topic branch

`main` is **read-only locally** — never push to it, never open a PR from it.

1. `git branch --show-current` — determine where we are.
2. **If on `main`** and it carries local commits not on `origin/main`:
   - Create the topic branch at the current tip: `git switch -c <type>/<slug>` (type ∈
     `feat|fix|chore`; slug = short kebab of the change).
   - Reset local `main` back to the remote: `git branch -f main origin/main` (do this only
     after the topic branch captured the work — verify `git log <branch> --oneline` shows it).
3. **If already on a topic branch**, keep it. Pick/confirm a branch name that matches the change.

## B. Sync onto origin/main (rebase) and resolve conflicts locally

A green build from *before* the sync says nothing about the merged result — always rebase, then
re-gate.

4. `git fetch origin`.
5. `git rev-list --left-right --count origin/main...HEAD` — how far behind/ahead we are.
5b. **Leak review of what came in from others** — before the rebase pulls their code under our
    build, from the Bash tool: `node "$HOME/.claude/pipeline/leak-check.js" status --hand`. Silence = nothing
    unreviewed. `LEAK REVIEW PENDING` = run `… diff --out <scratch file>`, fire the `leak-review`
    agent on that file (one background agent; keep working on the PR text meanwhile, but do not
    build), put its `VERDICT:` line into the report, then `… mark`. `SUSPECT` → stop and hand the
    cited data path to the developer; the PR waits. The rule and why it sits before the build:
    global CLAUDE.md §5.
6. `git rebase origin/main`. **It refuses to start on a dirty tree** — anything deliberately
   left out of this PR must be stashed first (`git stash push -m "<why>" -- <paths>`) and
   popped after the gates, not committed to get the rebase moving.
   - **On conflict: STOP.** Run `git status` / show the conflicting files, resolve them
     locally (or ask the developer when the resolution is ambiguous), `git add` them, then
     `git rebase --continue`. Never push with conflict markers or an in-progress rebase.
   - If a rebase looks unsafe (large/unclear conflicts), abort with `git rebase --abort` and
     report to the developer instead of guessing.
6a. **What came in, against this PR** — the rebase may have pulled the same work done by someone
    else, or an open PR may be doing it right now: `node "$HOME/.claude/pipeline/leak-check.js" others`
    lists every commit by others since the developer's last own commit with its files, and the
    open PRs with theirs. Compare with `git diff --stat origin/main...HEAD`: a commit or PR on the
    same files or the same symptom is read (`git show <sha>` / `gh pr view <n> --json title,body,files`)
    before anything else happens. Same fix already on `main` → this PR is a duplicate: stop and
    report, do not publish. Same area, different fix → say so in the PR body and reference it.
    Nothing overlapping → one line in the report: `parallel: none (n commits · m PRs read)`.
    The rule: global CLAUDE.md §1.

## B2. The site's atlas — ask now, shoot after the merge

The pictures on the site go out with the change, not a session later. The question sits here, before
the long gates, so the developer answers once and is not called back at the end. The answer blocks
nothing: the gates go on, and step 15c acts on it. No `private/tools/scenes-release.ps1` on this
machine → this stage does not apply.

6c. What is owed — from the last reshoot, not from this PR alone, so commits by others and a reshoot
    declined earlier are in the range:
    ```bash
    synced=$(sed -n 's/^scenes-synced:[[:space:]]*//p' docs-internal/faq/STATUS.md)
    [ -n "$synced" ] || echo "no scenes-synced line: an empty range would read as nothing owed"
    python private/harvest/cli.py affected "$synced..HEAD" --out "<scratch>/atlas-screens.json"
    shot=$(sed -n 's/^scenes-moonui:[[:space:]]*//p' docs-internal/faq/STATUS.md)
    latest=$(git ls-remote https://github.com/Moonbot-Tech/MoonUI master | cut -f1)
    gh api "repos/Moonbot-Tech/MoonUI/compare/$shot...$latest" --jq '.commits[].commit.message | split("\n")[0]'
    ```
    Read the header line (`N files, M of them UI sources, K locale keys`), the screens, and MoonUI's
    commits. Those come from master, not from `Cargo.lock`: the pin is never moved on purpose, and
    the script shoots on master whatever the lock says. An empty `synced` or `shot` is a stop: ask,
    do not read it as nothing owed.
    - **M = 0, K = 0, no MoonUI commit that shows** → nothing visible changed (an inspector or a
      collections commit does not show). No question; the report says `atlas: nothing to reshoot`,
      and step 15c runs only its FAQ text check and moves the two lines.
    - **A MoonUI commit that shows, or the diff adds a window, or changes the theme** → `affected`
      cannot see this whatever it printed: #1254 was a MoonUI bump alone, redrew every table header,
      and returned 0 screens. A change that shows on a few screens gets a list by hand; a change
      visible everywhere, or a new window, is the full run, and only the developer's answer starts
      one.
    - **Otherwise** → read the diff too: the list holds the screens of known controls, and a change
      can show elsewhere, so 0 screens does not mean unchanged (#1253, 13 locale keys in the report's
      columns, returned 0). Add what it misses to the same file, with the parents of any screen
      added by hand, or it gets no door; route labels are in the last run's `report.md`. Only a diff
      that truly shows nowhere (a fixture, a test) ends as `atlas: nothing to reshoot`.

6d. Ask with `AskUserQuestion`, naming the screens in plain words: reshoot with this publish
    (recommended) or in a separate session; plus the full run (about 10 minutes, in the background)
    when the list cannot be written. Declined → both lines stay where they are, the SessionStart
    hook keeps printing the commits, and the next publish's range picks them up.

## C. Local gates — run AFTER the rebase (Windows MSVC target)

Run from the PowerShell tool (linker already on PATH). Any red result → **STOP, do not push**,
report exactly what failed.

6b. Format FIRST — CI's `Formatting (cargo fmt)` job is blocking, and PR #505 went red on it
    twice because this stage had no fmt step and a path filter on the `--check` output missed
    every file (on Windows rustfmt prints `Diff in \\?\D:\...\crates\...\tests.rs` — backslashes
    and a `\\?\` prefix, so a grep for `crowd/place` matches nothing). No filter: `main` is
    fmt-clean (the CI job proves it on every merge), so a plain run touches only this change.
    ```powershell
    cargo fmt --all
    cargo fmt --all -- --check
    ```
    The second line must exit 0; anything it reformatted belongs to this branch and gets committed
    with it.

7. Build all targets:
   ```powershell
   cargo build -p moon-ui-gpui --bin moonterminal --target x86_64-pc-windows-msvc --all-targets
   ```
8. Lint — the command of CI's blocking `Clippy (x86_64-msvc)` job, plus our `--target` so it
   reuses the build above:
   ```powershell
   cargo clippy --workspace --all-targets --locked --target x86_64-pc-windows-msvc -- -D warnings
   ```
   **Absolute pass: exit 0.** #739 cleared the old debt, so every warning is this branch's (or
   a rebase just pulled one in — the same fix belongs in this PR). `--workspace`, not one crate:
   CI lints all three, and `--all-targets` covers tests and examples, where most findings sat.
   Do not silence a lint to pass: fix it, or put a targeted `#[allow(clippy::…)]` on the item
   with the reason beside it — the workspace allow-list in `Cargo.toml` changes only in its own
   commit. `--locked` refuses to run while a MoonUI `[patch]` override is active (it rewrites the
   lock); drop the flag for that run and `git checkout -- Cargo.lock` before committing.
9. Tests (theme_contract + units) — the whole workspace, as CI runs it, **unless this exact tree
   already passed it**. The task's own end-of-task run (global CLAUDE.md §6) went through the
   recorder; when nothing moved since — no rebase delta, no fmt rewrite, no stash — the tree is
   the same and a second run only repeats the first (R8: 3–5 full runs per landed change, 58 % of
   all cargo time). Ask first:
   ```powershell
   node "$HOME/.claude/pipeline/tested-tree.js" check -- cargo test --workspace --target x86_64-pc-windows-msvc
   ```
   Exit 0 → skip, and the report says `test: tree <hash> already green at <time>`. Any other exit → run it
   through the recorder, so the post-merge check in step 14 can reuse it:
   ```powershell
   node "$HOME/.claude/pipeline/tested-tree.js" run -- cargo test --workspace --target x86_64-pc-windows-msvc
   ```
   The command must be spelled exactly like this in both places: the record matches on it.
10. **FireTest — only if the change touches chart / render / windows / input:**
    ```powershell
    target\x86_64-pc-windows-msvc\debug\moonterminal.exe --debug-script chart-smoke
    target\x86_64-pc-windows-msvc\debug\moonterminal.exe --debug-script order-cancel-lag
    ```
    Non-zero exit = hard fail.

Record the actual results (fmt `--check` exit 0, test count, `zero warnings`, FireTest exit codes) — they go verbatim
into the PR's "How to verify".

## C2. Issues — what does this PR close? (before the PR body is written)

The tracker is the developer's memory of what is still owed. A PR that fixes an issue without
saying so leaves it open forever; one that fixes half and closes the whole hides the other half.
So every publish reconciles against the open issues — not only when the task started from one.

10b. List them and match against THIS change — the diff, the commit messages, the task as the
     developer phrased it:
     ```bash
     gh issue list --state open --limit 200 --json number,title,body --jq '.[] | "#\(.number) \(.title)"'
     ```
     Read the titles; open (`gh issue view <n>`) every one that plausibly overlaps — same panel,
     same feature, same symptom — and decide per issue, against the issue's own wording, not the
     title alone:
     - **Fully done** → the PR body gets its own line `Closes #<n>` (one per issue; GitHub closes
       them on merge to `main`, squash included). Prose mentions like "(#515)" do NOT close anything
       — that is how #521 sat open after its fix landed and had to be closed by hand.
     - **Partly done** → `Refs #<n>` in the PR body, and after the merge the issue is brought up to
       date so it describes only what is left: `gh issue comment <n>` with what landed (PR link) and
       what remains, then `gh issue edit <n> --title/--body` to the remainder. Open a NEW issue
       (`gh issue create`) and close the old one only when the remainder is a different topic from
       the issue's title — a rewritten issue keeps its number and its discussion, a new one does not.
     - **Not touched** → nothing, and it is not listed.
     When overlap is ambiguous (the issue asks for X, the PR does X differently), do not guess the
     developer's intent — ask, naming the issue and the difference.

10c. The reconciliation goes into the report (step 16) as its own line: `issues: closes #a, #b ·
     refs #c (remainder: …) · N open checked, none other touched`. "Checked N, none touched" is a
     result and is said explicitly — silence would be indistinguishable from not having looked.

## D. Publish

Say in one line what is about to go out before every push and `gh pr merge` below.

11. Push the branch:
    - New branch: `git push -u origin <branch>`.
    - A branch that already backs an open PR and was just rebased: `git push --force-with-lease`
      (never plain `--force`).
12. Open or update the PR with `gh`. There is **no committed PR template** — this skill carries
    the structure. Keep it public-safe: no secrets, no balances/keys, no customer data.

    ```bash
    gh pr create --base main --title "<conventional title>" --body "$(cat <<'EOF'
    ## What & why
    <what changed and the reasoning — the problem, not just the diff>

    ## Notable decisions
    <non-obvious choices and their trade-offs>

    ## Known limitations
    <deliberate gaps, deferred follow-ups — call them out, don't hide them>

    ## Issues
    Closes #<n>
    Refs #<m> — <what remains after this PR>
    <or: "none of the N open issues is touched by this change">

    ## How to verify
    ```
    cargo build -p moon-ui-gpui --bin moonterminal --target x86_64-pc-windows-msvc --all-targets
    cargo fmt --all -- --check
    cargo clippy --workspace --all-targets --locked --target x86_64-pc-windows-msvc -- -D warnings
    cargo test --workspace --target x86_64-pc-windows-msvc
    ```
    <N tests green, zero warnings; FireTest chart-smoke/order-cancel-lag exit 0 if run>
    EOF
    )"
    ```
    If a PR for this branch already exists, use `gh pr edit --body ...` instead of `create`.

13. **Land it on green local gates. CI does not hold the merge** (the developer's decision of
    2026-09-28, confirmed 2026-12-24: stage C already ran CI's fmt, clippy and tests, and the wait
    kept every PR open for the length of a CI run). For the developer's own PRs it stands over the line
    in `CONTRIBUTING.md` that every CI gate is meant to be green before a merge. "Publish" means the change reaches `main`, not that a PR is open — do
    not stop at the PR and wait to be asked.

    Order: 13a (did `main` move) → the required mark → merge → CI watched in the background.

    - **The mark.** The ruleset requires one status, `alena-review`; it comes within seconds to
      minutes and is not CI. Look at `gh api repos/Moonbot-Tech/MoonTerminal/commits/<sha>/statuses`;
      not there yet → one background wait, never a loop with `sleep`. Written this way round it ends
      on the mark; as a pipe `gh … | grep -m1` it sat out the whole timeout (#1825, 15 minutes):
      ```bash
      grep -m1 'alena-review.*pass' < <(timeout 900 gh pr checks <n> --watch --interval 10 2>/dev/null)
      ```
    - **The merge**, squash (the history carries the `(#NN)` suffix it appends):
      ```bash
      gh pr merge <n> --squash
      ```
      Never `--admin` without the developer's direct word.
    - **CI, in the background**, on the PR's own run — it goes on after the merge, and the run on
      `main` may be cancelled by the next push (step 14). Take the run id before merging:
      ```bash
      gh run watch <run id> --exit-status --interval 60
      ```
      The report does not wait for it: it says `CI: running, watched`. **Red → fix it at once**, on a
      new `fix/...` branch through this same skill, without asking; a dependency whose HEAD moved is
      named as such.

    What still stops the merge: a red or skipped gate of stage C, a missing mark, a moved `main` not
    re-gated (13a). Only CI runs cargo-deny, the station's musl build, the tour site and the macOS and
    Linux probes (the probes are workflows of their own, `gh pr checks <n>` lists them): a PR that
    touches a lockfile, the station, the tour or platform code names in the report which of these it
    leaves to CI, and their result is read when the background watch ends.

    **13a. Green on this branch is not green on `main`. Re-sync before landing.**

    A PR's gates, local or CI, ran against the base it was rebased on. On a busy day several PRs sit green at
    once, each tested against a base that does not contain the others, and the first thing to see
    the combination is the post-merge build — after it is already on `main`. Two clean diffs that
    touch different lines of the same `match` merge textually clean and break each other.

    So immediately before `gh pr merge`, ask whether the base moved:
    ```bash
    git fetch origin
    git rev-list --left-right --count origin/main...HEAD   # left>0 means main moved under us
    ```
    - **Left is 0** — nothing landed since the rebase in stage B. Merge.
    - **Left is >0** — `main` moved. Do NOT merge on the strength of the old run:
      1. `git rebase origin/main` (conflicts: stage B's rules apply).
      2. Re-run stage C on the COMBINED tree — at minimum the clippy and test steps (step 9's
         `check` reports the moved tree and sends it through `run`); the whole stage if
         the rebase pulled in anything that touches this diff's files.
      3. `git push --force-with-lease`, wait for the mark on the new commit, merge.

    **Check that the push actually landed — twice bitten here.** `--force-with-lease` is refused
    with `! [rejected] … (stale info)` whenever the local knowledge of the remote ref is stale,
    which a background `gh` call is enough to cause. And never pipe the push through `tail`/`head`
    in an `&&` chain: the pipeline's status is the LAST command's, so a rejected push exits 0 and
    the chain proceeds to merge the commit from BEFORE the push. Push on its own line,
    then confirm the remote is where you think:
    ```bash
    git fetch origin
    git rev-parse HEAD origin/<branch>   # the two must match before you merge (--short takes one)
    ```
    On 2026-08-27 this exact combination reported a green PR while the branch on origin still
    carried the pre-rebase commit.

    A red result here is the point of the step, not an obstacle to it: it is a break that would
    otherwise have landed on `main` under two green checkmarks. Fix it on this branch.

14. **Verify `main` yourself after landing — the post-merge run often never finishes.**

    `.github/workflows/build.yml` sets `concurrency: cancel-in-progress: true` with the ref in the
    group, so every push to `main` CANCELS the previous `main` build. When merges land back to back
    — routine here — most post-merge runs die within seconds and only the last one in the burst
    actually builds. A cancelled run is not a pass, and in the GitHub UI it reads as an innocuous
    `!` rather than as "nobody tested this".

    So the merge is not done until you know the merged `main` is green. First ask whether it is
    the tree stage C already tested — a squash of a branch rebased onto an unmoved `main` is the
    same tree, byte for byte:
    ```powershell
    git switch main
    git pull --ff-only
    node "$HOME/.claude/pipeline/tested-tree.js" check -- cargo test --workspace --target x86_64-pc-windows-msvc
    ```
    Exit 0 → `main` is that tree; the report says `post-merge: main == tested tree <hash>, not
    re-run`. Any other exit → something else landed in between (the #346/#348 case below), so test it:
    ```powershell
    node "$HOME/.claude/pipeline/tested-tree.js" run -- cargo test --workspace --target x86_64-pc-windows-msvc
    ```
    `--workspace`, not `-p moon-core` + `-p moon-ui-gpui`: the pair left moon-chart, moon-tg,
    moon-remote and moon-station untested, and each `-p` resolves a different feature set than the
    workspace does, so third-party crates rebuild for it (122 of them, 3.5 min, measured
    2026-10-02).
    Red → say so at once and fix it on a new `fix/...` branch through this same skill; a broken
    `main` blocks every other contributor and is not something to discover tomorrow. This is the
    check that caught #346 vs #348 on 2026-08-27, where both PRs were green, the merge was clean,
    and `main` failed `every_field_default_style_uses_the_shared_size`.

15. Clean up: `git switch main`, `git pull --ff-only`, delete the merged branch locally and on
    origin. Leave the developer on an up-to-date `main` with a clean tree — the next task must
    not start on the branch that was just merged.
15b. Settle the issues from C2: confirm every `Closes #n` actually closed (`gh issue view <n>
    --json state`); for each `Refs #n`, post the comment and rewrite the issue to its remainder
    (or create the follow-up and close the old one) as decided there. Do this AFTER the merge —
    an issue rewritten before the PR lands describes a state that does not exist yet.
15c. The atlas, as answered in 6d — on the updated `main`, after step 14. Say in one line that the
    change is on `main`. If `main` moved after 6c, repeat 6c's commands: what landed since is on no
    list yet, and it goes into the same file. Note `git rev-parse HEAD` and MoonUI's master now: that
    is what this run shoots, and item 6 below records exactly those. Then in the background:
    ```powershell
    powershell -ExecutionPolicy Bypass -File private\tools\scenes-release.ps1 -Screens <scratch>\atlas-screens.json -NoPush
    ```
    (the full run: without `-Screens`). The script moves `Cargo.lock` to MoonUI's latest for its
    build and puts it back after, so until its `== scenes:` line no edit and no cargo in this tree:
    such a build would compile another MoonUI, and `--locked` would refuse. After that line the
    tree is free, and the run itself stays off the developer's screen.

    When it reports (`<site>` is the checkout the script's `-Site` defaults to):
    1. A non-zero exit, a warning about FAQ paths or about the list of answers to read again, or a
       full run that says it cannot be taken as clean → stop here (see below).
    2. Only after a clean run: `node docs-internal/faq/faq-check.js <site>/src/data/faq/ru.json`. It
       holds what the script's path check does not (a right click with no menu, a click chain that
       misses a control, private text, a real IP). An `ERROR` line → stop here; `soft` lines only
       inform.
    3. Look at the pictures of those screens in the run directory (`report:` prints it). Wrong → stop
       here.
    4. Push from `<site>`. This needs no separate command from the developer:
       ```powershell
       npm run atlas:publish
       git add -A -- src/data/atlas
       git commit -m "chore(atlas): reshoot <what> (scene run <run>)"
       git push
       ```
       Nothing staged means the pictures did not change (an unchanged picture keeps its address): no
       commit, no push, go on to 5.
    5. The FAQ's text. Whether an answer is still true nothing checks, so two sources of what to read,
       and each misses what the other sees:
       - **The list.** The script's `site: FAQ answers to read again` step printed it and wrote
         `private/harvest/out/faq-review.md`, whose `scene run:` line must name the run just reported.
         Everything under `To check` (a control gone, renamed, another kind) is read against the diff.
         `For information` (a changed picture, a translated name, a moved control) only for the screens
         this change meant to touch: a full run redraws nearly all of them.
         On `atlas: nothing to reshoot` no list was made and an old file is not this change's.
       - **The search.** The list knows only linked controls, and an answer can mention one without
         linking to it, so still search `<site>/src/data/faq/ru.json` for the control names and screen
         ids this change touched, and for the words it uses (a field, a column, a behaviour).

       Read the hits against the diff. Something to rewrite → write it into
       `docs-internal/faq/STATUS.md`. A rewritten answer goes through `faq-check.js` again.
    5b. New interface. The script's `new interface` step wrote `private/harvest/out/new-ui.md`: what the
       range added on screen, each line saying whether the FAQ has it. On `atlas: nothing to reshoot` the
       script did not run, so `python private/harvest/cli.py new-ui` first. Each line ends in the site's
       `src/data/changes.json`, as a `changes` entry pointing at an answer (a new one in `ru.json` when
       none fits) or in `ignored` with the reason; the order is in `docs-internal/AGENTS.md`, «FAQ и снимки
       сайта». Then `npm run check:faq` in `<site>`, and push like item 4. It holds nothing back: whatever is
       left undecided is printed at the start of the next session.
    6. In `docs-internal/faq/STATUS.md` move `scenes-synced:` and `scenes-moonui:` to the commit and
       the master noted above: last, so a session cut short before this is told again. If item 5 found
       something, ask now: rewrite it now or in a separate session. Nothing found → no question.

    On `atlas: nothing to reshoot` the script did not run: `git -C <site> pull --ff-only`, then only
    items 5, 5b and 6. A change nothing shows can still make an answer false (a stop that now fires
    differently).

    Stopped at 1, 2 or 3 → both lines stay, so the next session is told again. The site checkout may
    be left written and unpushed: tell the developer so, with the reason, in the `atlas:` line of the
    report.
15d. The product plan. If `docs-internal/product-plan/README.md` exists, follow its `/publish`
    section on the merged change: it says where the plan's checkout is and which of its rows a merge
    can make stale. The plan is private: nothing of it goes into this repository, its PRs or issues,
    and an edit to it is committed in its own checkout and pushed only on the developer's word. No
    such file → skip without a word.
16. Report back the merge commit, the PR URL, a one-line gate summary (fmt/build/clippy/test/
    FireTest results), the `issues:` line from C2 with what was closed / rewritten / created, the
    result of the post-merge `main` test run from step 14, `CI: running, watched | green | red: <job>`, and `atlas: <n screens reshot, site commit
    | nothing to reshoot | declined, in a separate session | stopped, site not pushed: <why>>` with
    `faq: <n answers to rewrite | not touched | not checked: declined or stopped>`, and the `plan:`
    line 15d's file defines (none without that file).

## Scope & hygiene rules

- **One PR = one topic.** Unrelated formatting/refactor drift → a separate branch/PR or a
  tracked follow-up issue (do not smuggle it in). Say what you split out.
- If the change touches user-facing behavior, an API, or a config/setting, update the matching
  doc **in the same PR** — a stale doc is part of the breakage.
- Commits, PR text, and everything written to the tracker — new issues, rewritten titles and
  bodies, comments (C2 / 15b) — in English; talk to the developer in Russian.
- Never bypass a gate silently. A skipped gate is stated in the report with its reason.
