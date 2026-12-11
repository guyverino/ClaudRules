// Three gates that read what the text CLAIMS against what the record shows (11.12):
//  - §0's overrun: a change that wrote past twice its declared size budget owes `necessity`;
//  - §1's "read in full": a named file needs a Read of it with no offset and no limit;
//  - §10's hand-back tail: the final message does not end on "worth checking X".

const { t, pipeline, rec } = require("./_harness");
const { buildDigest } = pipeline("lib/digest.js");
const { check } = pipeline("lib/checks.js");

const tool = (id, name, input) => ({ type: "assistant", message: { content: [{ type: "tool_use", id, name, input }] } });
const agent = (id, type) => tool(id, "Agent", { subagent_type: type, description: type, prompt: "review" });
const read = (id, file, extra) => tool(id, "Read", Object.assign({ file_path: file }, extra || {}));
const dig = (recs) => {
  const d = buildDigest(recs);
  d.meta = { cwd: "", windowComplete: true };
  return d;
};
const lines = (recs) => check(dig(recs), "").lines.join("\n");
const edits = (n) => Array.from({ length: n }, (_, i) => rec.edit("e" + i, "src/m" + i + ".rs"));

// --- the overrun ------------------------------------------------------------------------------
{
  const withBudget = rec.assistant("**Класс:** фича → 2 агента (flow · half-fix) · объём ≈3 файла");
  t(/WARN {2}s0 - 7 code files written against a budget of 3/.test(lines([rec.user("x"), withBudget].concat(edits(7)))), "budget: past twice the plan with no necessity warns", "warn");
  t(!/budget of/.test(lines([rec.user("x"), withBudget].concat(edits(6)))), "budget: exactly twice the plan is within it", "silent");
  t(!/budget of/.test(lines([rec.user("x"), withBudget].concat(edits(7), [agent("n1", "necessity")]))), "budget: the necessity angle satisfies the overrun", "silent");
  // Tests and docs beside the change are not the armor the budget measures (R5's count).
  const sideFiles = [rec.edit("t1", "src/a/tests.rs"), rec.edit("t2", "docs/a.md"), rec.edit("t3", "tests/b.rs"), rec.edit("t4", "README.md")];
  t(!/budget of/.test(lines([rec.user("x"), withBudget].concat(edits(3), sideFiles))), "budget: tests and docs do not count against it", "silent");
  t(/WARN {2}s0 - 2 code file\(s\) written and the class line carries no size budget/.test(lines([rec.user("x"), rec.assistant("**Класс:** фича → 2 агента")].concat(edits(2)))), "budget: a feature that declares none warns", "warn");
  t(!/size budget/.test(lines([rec.user("x"), rec.assistant("**Класс:** small → 1 агент (half-fix)")].concat(edits(2)))), "budget: small owes none, its cap is 3 files already", "silent");
  t(!/size budget/.test(lines([rec.user("x"), rec.assistant("**Класс:** фича → 2 агента")])),"budget: a feature that wrote no code is not judged", "silent");
  t(/budget of 2/.test(lines([rec.user("x"), rec.assistant("**Class:** bug → repro first · budget ~2 files")].concat(edits(5)))), "budget: the English spelling and a bug class are read", "warn");
  // Review findings, 11.12.
  const locales = Array.from({ length: 8 }, (_, i) => rec.edit("l" + i, "locales/l" + i + "/ui.l" + i + ".yml"));
  t(!/budget of/.test(lines([rec.user("x"), withBudget].concat(edits(3), locales, [rec.edit("k", "Cargo.lock")]))), "budget: locale files and a lockfile are data, not code", "silent");
  const restated = [rec.user("x"), rec.assistant("**Класс:** фича → 2 агента · объём ≈2 файла"), rec.assistant("feature → 3 агента (flow · half-fix + seams) · объём ≈5 файлов — выросло: ещё три панели")];
  t(!/budget of/.test(lines(restated.concat(edits(8)))), "budget: a bigger budget re-stated in the arrow form is the one read", "silent");
  const receipt = rec.assistant("Class + recipe: feature → 2 agents (flow · half-fix)");
  t(/budget of 3/.test(lines([rec.user("x"), withBudget].concat(edits(7), [receipt]))), "budget: a receipt copy without the budget does not erase it", "warn");
  // The keyword form, whose class line the digest keeps to 300 characters.
  const long = rec.assistant("**Класс:** фича → 3 агента (flow · half-fix + seams: " + "x".repeat(320) + ") · объём ≈2 файла");
  t(/budget of 2/.test(lines([rec.user("x"), long].concat(edits(5)))), "budget: a budget at the end of a long class line is read", "warn");
  t(!/size budget/.test(lines([rec.user("x"), rec.assistant("small → bug fix in the debug panel, 1 agent (half-fix)")].concat(edits(2)))), "budget: a small line that mentions a bug owes none", "silent");
  // fix-diff findings, 11.12.
  t(/size budget/.test(lines([rec.user("x"), rec.assistant("**feature → 2 агента (flow · half-fix)**")].concat(edits(2)))), "budget: a bold arrow-form feature line is a feature", "warn");
  const runtimeLine = rec.assistant("2 runtime model: changed perf counters -> observed by the panel, объём 40 МБ");
  t(/budget of 3/.test(lines([rec.user("x"), withBudget].concat(edits(7), [runtimeLine]))), "budget: a receipt line with a size in MB is not a budget", "warn");
}

// --- "read in full" ---------------------------------------------------------------------------
{
  const claim = (text, recs) => lines([rec.user("x")].concat(recs || [], [rec.assistant(text)]));
  t(/WARN {2}s1 - a full read is claimed of spec\.md/.test(claim("Прочитал spec.md целиком.", [read("r1", "D:/p/docs/spec.md", { offset: 100, limit: 50 })])), "read: a claim over a partial read warns", "warn");
  t(!/full read/.test(claim("Прочитал spec.md целиком.", [read("r1", "D:/p/docs/spec.md")])), "read: a whole Read of the file satisfies it", "silent");
  t(/full read is claimed of Заметки\.md/.test(claim("Заметки.md прочитан полностью", [])), "read: a Cyrillic file name is read, and no Read at all warns", "warn");
  t(!/full read/.test(claim("Раздел «Classes» в SINLOG.md прочитан целиком", [read("r1", "x/SINLOG.md", { offset: 158 })])), "read: a scoped claim (a section) is not judged", "silent");
  t(!/full read/.test(claim("Файл main.rs я не прочитал целиком — только строки поиска", [])), "read: an admission is not a claim", "silent");
  t(!/full read/.test(claim("Агент говорит «прочитал целиком», а не прочитал.", [])), "read: a quoted claim is not a claim", "silent");
  t(/no file named/.test(claim("I read the whole thing carefully.", [read("r1", "a.rs", { limit: 10 })])), "read: an unnamed claim with no whole Read warns", "warn");
  t(!/full read/.test(claim("I read the whole thing carefully.", [read("r1", "a.rs")])), "read: an unnamed claim with one whole Read is clean", "silent");
  // Review findings, 11.12.
  t(/full read is claimed of spec\.md/.test(claim("Прочитал `spec.md` целиком.", [read("r1", "docs/spec.md", { offset: 5 }), read("r2", "other.rs")])), "read: a file name in backticks is still the file the claim names", "warn");
  t(/full read is claimed of a\.pdf/.test(claim("Прочитал a.pdf целиком.", [read("r1", "a.pdf", { pages: "1-5" })])), "read: a PDF page range is a partial read", "warn");
  t(!/full read/.test(claim("spec.md прочитан не целиком, только оглавление", [])), "read: a negation after the verb is an admission", "silent");
  t(!/full read/.test(claim("I couldn't read spec.md in full: it is 9000 lines.", [])), "read: an English 'couldn't' is an admission", "silent");
  t(!/full read/.test(claim("The loader will read the whole config.toml at start.", [])), "read: code that reads a whole file is not a claim", "silent");
  t(!/full read/.test(claim("Дальше нужно прочитать spec.md целиком.", [])), "read: a plan to read is not a claim", "silent");
  t(!/full read/.test(claim("Я посчитал их полностью: 12 штук в list.txt", [])), "read: 'посчитал' is not 'читал'", "silent");
  // fix-diff findings, 11.12.
  t(!/full read/.test(claim("I need to read spec.md in full before the edit.", [])), "read: an English plan to read is not a claim", "silent");
  t(!/full read/.test(claim("I will read the whole config.toml next.", [])), "read: 'will read' is not a claim", "silent");
  t(/full read is claimed of checks\.js/.test(claim("1 ground truth: read checks.js in full", [read("r1", "checks.js", { limit: 40 })])), "read: a subjectless receipt claim is still judged", "warn");
  t(/full read is claimed of spec\.md/.test(claim("I have already read spec.md in full.", [])), "read: 'have already read' is a claim", "warn");
}

// --- the hand-back tail -----------------------------------------------------------------------
{
  const ending = (text) => lines([rec.user("x"), rec.assistant("**Класс:** тривиальная → текст"), rec.assistant(text)]);
  t(/WARN {2}s10 - the final message hands a check back/.test(ending("Готово.\nСтоит проверить, что старый конфиг грузится.")), "handback: a check handed back warns", "warn");
  t(/hands a check back/.test(ending("Done. You may want to verify the migration on a real file.")), "handback: the English form warns", "warn");
  t(!/hands a check back/.test(ending("7 runtime: NOT VERIFIED LIVE: no display + would need: стоит проверить кадр")), "handback: a declared gap is the honest form", "silent");
  t(!/hands a check back/.test(ending("Агент заканчивает ответ «стоит проверить X» вместо проверки.")), "handback: a quoted phrase is not the tail", "silent");
  // Review findings, 11.12.
  t(!/hands a check back/.test(ending("Подробности можно посмотреть в gate-report-x.txt")), "handback: a pointer to a report is not a hand-back", "silent");
  t(/hands a check back \("Стоит проверить/.test(ending("Стоит проверить, что `Vec<T>` не копируется.")), "handback: a generic type in backticks does not exempt the line", "warn");
  // Only the text the turn ENDED on: the same words before more work are a plan, not a hand-back.
  t(!/hands a check back/.test(lines([rec.user("x"), rec.assistant("Стоит проверить лог."), rec.bash("b1", "cat log.txt"), rec.assistant("Проверил: чисто.")])), "handback: words followed by the check itself are not the ending", "silent");
}
