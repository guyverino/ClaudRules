// doc-facts.js — what a rewrite of a document lost (rules §4). The case it exists for: prose
// rewritten "in plain words" came back half as long, and the names of the code went with the water.

const { t, pipeline } = require("./_harness");
const { factsOf, lostFacts } = pipeline("doc-facts.js");

const before = "The order engine lives in `engine::place_order`, see [the plan](docs/plan.md).\n" +
  "Retries are driven by RetryTimer in src/net/retry.rs, every 3 s.\n";

{
  const f = factsOf(before);
  t(["engine::place_order", "docs/plan.md", "src/net/retry.rs", "RetryTimer"].every((x) => f.includes(x)), "facts: code spans, links, paths and identifiers are collected", f);
  t(!f.includes("order") && !f.includes("every"), "facts: plain prose words are not facts", f);
}
{
  const condensed = "Orders are placed by the engine; retries happen on a timer.\n";
  const lost = lostFacts(before, condensed);
  t(lost.includes("engine::place_order") && lost.includes("src/net/retry.rs") && lost.includes("RetryTimer"), "lost: a condensed rewrite that dropped the code map lists every name", lost);
}
{
  // A name moved out of backticks, or into another paragraph, was kept — not lost.
  const moved = "See docs/plan.md.\nRetryTimer (src/net/retry.rs) drives retries.\nEntry point: engine::place_order.\n";
  t(lostFacts(before, moved).length === 0, "lost: a fact that moved or lost its backticks is kept", lostFacts(before, moved));
}
t(factsOf("Читай `Журнал.md` и Заметки.md").includes("Заметки.md"), "facts: a Cyrillic file name is a fact", factsOf("Заметки.md"));
