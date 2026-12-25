---
name: youtube-video
description: Make a full MoonTerminal tutorial video for YouTube from the developer's rough idea — no plan stop: live takes on the studio cores, narration written to the takes, ElevenLabs voice, and the final 1920x1080 cut with logo intro, music, dissolves and SRT, handed over for their review. Trigger on "ролик для ютуба", "сделай ролик про …", "снимем ролик", "следующий ролик серии", "/youtube-video".
---

# YouTube tutorial video

The developer writes a few lines about what the video should show. You make the whole video right away
and hand it over; they watch it and say what to redo (their decision 22.11: «не спрашивать, а делать
сразу — мне нужно увидеть, чтобы понять»). No plan stop: ask only what the brief itself demands
(e.g. whether a line kind's formulas were checked), and name the decisions you took alone in the
hand-over.

Everything lives in the private overlay (`private/`, its own git) and in the studio
`<studio>` (the `moonfilm` folder beside the repo checkout; `shoot.ps1` names it). The overlay has no PR and no CI: commit your own
files by name and push them to its `main` as part of the task (memory `overlay-commit-means-push`).

## Read first (do not re-research what these already say)

- `private/film/DIRECTOR_NOTES.md` — control names, banned substrings, what the director can and
  cannot reach (no scrolling inside dialogs), the studio reset before every take, the wheel scale.
- `private/film/SCENARIO_GUIDE.md` — how a scenario and its narration are written: a lesson, not a
  tour; clicks are not narrated; 14 chars/s; filler words; intros (check `private/film/INTROS.md`).
  §10 is the developer's binding list of review notes — read it before writing any line.
- `private/film/SERIES.md` — the series table of contents.
- Memory `youtube-video-plan.md` (every decision of the series) and `youtube-video-review-rules.md`.
- Facts about the terminal: ONLY the site FAQ (`<site>\src\data\faq\ru.json`, the site checkout)
  and the locale files (`locales/ru/*.yml`). What the screen shows in a take beats the FAQ when
  they differ (e.g. pivot 2/1 on screen vs "3 and 3" in the FAQ): then say it without numbers.

## 1. Brief → baselines → scenarios (no plan stop)

1. A video about one kind of auto line is shot only after that kind's formulas were checked
   (SERIES, section В). If the 21.11 audit (`docs-internal/auto-figures-audit/REPORT.md`) did not
   run it, say so and hand the developer a ready prompt for a checking session; they decide.
2. Ask through ONE AskUserQuestion window only what the brief and the code cannot settle.
3. Studio baselines: the video's own `cfg.baseline.<name>-empty` (no rows, for the chapter that
   builds the rows on screen) and `cfg.baseline.<name>` (the same rows ready, for the rest), made
   by copying `cfg.baseline.levels` and replacing its `[auto_figures]` block. The rows must be
   exactly what chapter 1 builds on screen.
4. Scenarios as generators (`scenarios/<NN>-<slug>/01-build-rows.gen.py`, `chapters.gen.py`): copy
   the last video's and change what differs. Control names only from the atlas
   (`private/harvest/out/scenes-controls.json`), `DIRECTOR_NOTES.md`, or the editor's code
   (`panels/auto_figure_edit/fields.rs` → `afe-num-<Field>`); a control the atlas lacks is proved
   by the first take.
5. A row made from a preset renames itself only when its name names a parameter (period,
   timeframe); turning parts off (POC/VAH/VAL) keeps the old name — type a name then («Голые POC»,
   video 17). A preset the Add menu does not offer is made from the nearest one this way.

Rules for the chapters (videos 12–15):
- **Every profit figure on screen is positive from the first kept frame, not only the «Отчёт»** (video 27,
  27.11: «минусовой первый экран сводки» — «Аналитика» opened on screen on its month, −838.57, and only then
  went to «Все»). A window carrying a total opens in a `cut` step and gets its period by cut steps before
  the first kept frame; the director checks only the «Отчёт» footer, the rest is checked on frames.
- **The same action in different words** (video 16, 27.11: «ты повторяешь одно и то же»): four «Готово.» and
  three «Цвет …» in a row sound mechanical — vary each repeat or leave it unsaid. The build chapter does not
  open on «Окно „Автофигуры“ пока пустое» («как умирающий лебедь»): a lively line, different in every video.
  The screener pick runs `fast` from the «Скринер» click on, under ONE fresh line, never «монеты как обычно…».
- **A chapter ends on the last thing it explained** (video 15, 2:28: «пауза и непонятно про „в окне две наши
  строчки“, ни к чему»): no opening the rows popup to list the rows again, no restating a definition already
  said. Such a tail is cut with its lines.
- **A wait asks only for what the chapter explains** (video 15, 27.11: «Юнитри был отличным кандидатом» —
  turned down by `touches_visible`, a level's earliest touch left of the frame). A zone/apex chapter waits
  without it (`wait_squeeze(..., touches=False)`). A closed coin's journal note names each squeeze's height,
  narrowing and off-screen touches: read the reason there before changing a filter.
- **A small window is stretched before the take** (video 27: the profit monitor stayed narrow, its numbers
  unreadable): the window a chapter is about fills the frame enough to read on a phone.
- **The «Отчёт» on screen shows a POSITIVE total in every chapter of every video** (guide §10, 24.11;
  forgotten in video 23 on 27.11 — «почему ты не следуешь правилам»): each chapter starts with cut steps
  `rep-period:trigger` → `rep-period:menu:item:1` («Вчера»; 0 Сегодня, separators after) and the total
  is checked green on a frame; a red one — another period, found by a short probe take. Since 27.11
  the director enforces it: before the first step not marked `cut` it reads the footer («Итого (N):»
  and the amount, unchanged for 4 s: a stale total stays while the new query runs) and stops the take («отчёт в кадре с итогом …» / «в отчёте за
  выбранный период нет сделок»); no report on screen is not checked.
- **Rows to compare fit one frame.** The wheel zooms about ×2 per notch: a coin opens about an hour
  wide, −3 ≈ 10 h, −5 ≈ a day, −6 ≈ 2.5 days. Pick the rows' depths so the slowest fits a frame the
  fastest is still readable in (video 14: 5m/8h, 15m/16h, 30m/24h, not 1h/40h). Sloped lines are
  compared drawn «Между касаниями» (first to last touch); events need «До правого края» again.
- **Coins: the screener's calculation first** («Рассчитать» + the event filter), then the chart.
  The routine pick (Type → Futures, volume `scr-dvol` 20M as a `fill` — the field opens holding «1m»
since #1492 and a plain `type` adds to it —, `d24h` twice, Bybit `scr-mkt-1-`) is
  narrated ONCE per video in one line and its clicks run `fast` (the generator does it). An event
  filter lists only coins with that event NOW («Поджим» = pressed squeezes only) and can be empty:
  then lower the volume to 3M (1M at most), or the routine pick with more coins. «Поджим» alone can
  list one coin of 2535 (27.11): then 100k, and every pick after the first `optional` (a short list
  passes the missing picks over instead of stopping the take). Squeezes: any venue
  (`scr-mkt-`). Stock perps and tickers like SNDK are never named aloud.
- **Rows compared, then explained one by one** (video 13, 26.11): `wait_sets` with `card_px` (190 — the
  Ctrl card hangs below the pointer and the chart clips it near the bottom) chooses one line per row apart
  from the others; each row's own `wait_line` then takes `from_sets` and the same `card_px`, so the row is
  explained on the very line the comparison proved apart (MOVE's medium and slow levels were one price).
  Levels only — the scenario check refuses `from_sets` after a sloped `wait_sets`.
- **A wait on several coins** uses `next_chart` with `wheel_next` equal to the notches the scenario
  turned before it (a next coin opens at its own zoom); the price scale is reset to «Авто» on each
  next coin by the director; a geometry wait stops by itself when the coins run out.
- **Several kinds of one family (formations) are searched one kind per chapter**, the other rows
  hidden, `wait_line` with that row's title; a kind not found in the wait drops its chapter (video 18,
  22.11: no flag; found on 28.11 by `flaghunt.gen.py` — the day's movers, risers and fallers, on the chart, coin by coin; the one filmed followed a drop).
- **Only the row being explained is on screen** (the developer, 22.11, video 18): before a line, a card or
  a setting is talked about, every other row is hidden by its eye (cut steps); a frame with all rows
  on is for the comparison only.
- **A settings chapter is filmed closer** (wheel about −3) than a comparison: six notches out squeezed
  a coin's price scale into a thin band and no change could be seen (video 16).
- **A change shown on screen must leave something on the chart.** Compare frames before and after
  each change; a change that left nothing is cut from the take (below), not narrated around.
- **An event on a fast row is waited WITHOUT `widen` / `touches_visible`** (video 13, 26.11): the
  widening turned the wheel twice more and set the price scale to 20/50 %, and the levels shrank into
  a band. Wheel −1 at most, the chart's end, `card_px` 190. One `pick` per event, the very coin the
  screener listed; if the filter lists nothing at 20M volume, 3M. A chapter whose second event never
  came can be split: the events as separate scenarios (`04a-approach`), takes joined in `assemble.py`.
- **A figure the narration explains is filmed big and part by part** (the developer, 26.11, video 15:
  squeezes found by widening sat in one strip, «практически в одну строчку»). Never `widen` for it:
  `wait_line` with `next_chart` and no `widen` (8 s per coin at the scenario's own view, wheel −2) and
  `band_px` 110–130 plus `narrow` 0.6 for a squeeze (the developer, 27.11: a tall squeeze still ran
  almost parallel to its level — «две параллельные линии»; the gap must visibly close on screen), and
  every other row hidden by cut eye clicks. Then one `spot` step per part (`level`, `slope`, `zone`, `apex`), each
  with its own line that fits the spot's `ms`: the edit draws a cyan mark on that part (`preview.py`).
- **Events only where the frame shows them**, explained by the terminal's rule (guide §10). A
  squeeze BREAKOUT cannot be filmed: the figure leaves the chart on breakout (video 15).
- Dropdowns: aim at `<id>:trigger`. Anything below a dialog's fold is unreachable. Banned names
  (reset, order, stop, close, cancel…) can be hovered with `move`, never pressed; close the
  auto-figure popup by clicking its button again, the row editor by `afe-ok`.
- `fill` changes a number field or a colour picker's hex field (six lowercase hex digits,
  `fill afe-color-pick-*:hex f5c542`) and reads it back. A colour fill ends by closing the picker
  with its trigger (that is the commit — no separate close step after it) and is judged by the
  colour the trigger shows; a value that did not land is retyped up to three times, then the take stops.
- Nothing on screen names or numbers chapters: their order in a video may change.

Rules from 22–23.11 (videos 9, 11, 12, 21, 22):
- **A video about one settings window covers EVERY field of it**, each changed with a visible
  result and put back; more than 3–5 minutes → one video per window (mini-series 11.1 «Свечи и
  трейды», 11.2 «Графика чарта», 11.3 «Объёмы», 11.4 «Подписи и раскладка»). Fields whose effect the
  frame cannot show (no orders on the coin, a mode that needs volumes off) are hovered and named,
  never narrated as if seen.
- **Clean frame, prepared off screen**: a window video runs on the studio baseline `display`
  (auto figures off), never with an on-screen step turning things off. What the voice explains must
  be in the frame: the crosshair and its captions need the `hover` step (a still pointer shows none).
- **Segment cells are not stretched over their row**: `part [i, n]` divides the row's whole rect.
  Before shooting a window, run a probe take (`move` to every control; the journal's `focus` gives
  each rect, a frame shows the cell labels) and compute the parts («Толщина контура» = `[0..2, 9]`).
  Menu item indices are found the same way (screener «Все ядра»: groups first, BB1 = 7).
- **Chapter seams go straight to the subject**: a later chapter's preparation (coin reopened,
  window opened) is `cut`, the transition line sits on the first visible step; `assemble.py` then
  cuts the empty start screen before a cut first step too.
- **`drag_set`** drags the nth chart of the active set/comparison tab (the leader pulls the others —
  video 10), same checks as `drag`, plain only. **`drag_tab`** moves a dock tab onto another by their
  drawn labels and verifies the move (video 2).
- **`drag`** pans only on pause («Live» → pause first; in Live a drag waits for a flick), and only
  on a coin with no live core orders (bot coins carry entries — use BTC by the search); press point
  in the tile middle (x 0.25–0.60, y 0.30–0.75). Ctrl drag = drawing (needs drawing mode, refuses an
  armed-alert figure on the chart).
- **Never pressed, by design**: anything named `apply` («применить к вкладкам» — hover and say it),
  a blacklist item (writes to the core — hover), a figure's alert (core command: video 20 waits for a
  decision on a core-write step).
- Voice pitfalls, all forms: «строчка» never «строка»; no plural «свечи» («свечей», «тела свечей»,
  «окно свечей и трейдов»); MoonShot → «Мун Шот», Moonbot → «Мунбот» (Cyrillic in narration); no «стоит» («держит»). No stock line repeated video
  to video («каждая монета ложится на Main…»); a sort is explained by its rule; end simply, no «Ну вот:
  … — всё в окне …».
- Screener: column menu and «Все ядра» close only by a click outside (`scr-coin`); Listed is empty for
  a minute after the cores connect; `scr-af-pct` shows a placeholder `fill` mistakes for content
  (click + type). Details: `DIRECTOR_NOTES.md`.
- **A change must differ from the current state enough to see**: set a value far from what the frame
  already shows («Ширина Fit 500» when the charts were ~480 wide showed nothing — 300 did), and a
  field that only acts together with another is shown together (layout «Рядов» needs «Точно»).
- **Check the data a window draws before filming it**: on BTC one 1.5 t$ volume bar flattened the
  whole volume band (23.11, reported); a window covering the right part hides the freshest data —
  pick a coin whose effect shows left of the window.
- Draft narration from the steps' `about` (they are written as spoken lines), then fix each line
  against the frames.
- **A click back to the starting value is silent** (23.11, 11.x): never «Вернём…», «как было»,
  «обратно». Generators use `back()` → `"quiet": true` (the line before ends there, not over the
  click) and a ~1.2 s hold; in an already-shot take mark the click `quiet` and its wait `"keep_s": 0.6`
  (assemble cuts the rest). The line before ends with a full stop, not a dangling comma.
- **A change hidden under the settings window is shown with the window closed**: pick the value,
  close the popup, hold, reopen (cut). Read in the code WHAT a field moves before filming it
  (11.3 «Подписи» moves the Cancel Buy / Panic Sell buttons, under the popup — not the scale).
- «Скрыть подписи окна» and similar: the voice reads «Окна» for «окнА» — describe, do not quote.
  No sentence opening on «Все …» («Все три отмечены» came out badly stressed) — «Три монеты отмечены».
- **A core write is undone by the very next press** (24.11): a take that armed a figure alert and
  stopped on a later step left the alert on the core while the studio forgot the figure. Arm, then
  disarm at once; hovers and the rest come after. Press the exact `al-arm-<core>-<id>`.
- **Not BTC** (the developer, 24.11): its search and charts drown in quarterly contracts. Lessons run on SOL
  (on all three studio exchanges); XRP/NEAR as extra coins.
- Menus with groups count their separators as items (`:menu:item:N`): the labels zone menu is
  0 Чарт верх · 1 Чарт низ · 2 separator · 3 Стакан верх · 4 Стакан низ (11.5 picked 3 and the module
  went to the top). Check a dropdown's frame in the first take before trusting an index; a
  checkbox's state too (the prefix tick was already off — a press turned it on).
- A tick whose effect needs data the studio does not have (order-line captions, no orders on the
  studio coins) is hovered and described, never pressed: a click that changes nothing is noise.
- **A tool video opens every settings popup it uses and walks its fields** (the developer, 29.11, video 28:
  «ты не нажал кнопку параметров и не рассказал что в них»), and shows the tool's own workflow, not
  one run of it: in the tuner — search, copy v1 → v2 with the arrow, change a setting («сделок ≥»),
  search again, compare the two columns. A result in a table is then shown on its picture (the deal
  in the trade pane), on a row that clearly differs.
- **Every line points at what it talks about** (the developer, 29.11, video 28: «очень много ты говоришь о
  чем-то, но не показываешь рамкой о чем говоришь»). Only clicks and moves get a frame from the journal;
  every other narrated step — a wait over a result, a move whose line names something else (a row of
  tabs, two buttons) — gets one in the take's `marks.json`, measured from a frame. Waits in a row take
  `"from": "start", "until": "step"` (one part of a card at a time); a line running over several steps
  takes `"until": "next"` or the same rect on each of its steps. Check every mark on frames of the
  assembled video at the subtitle's middle, not only on the take.
- **Nothing is called «важно смотреть»** unless the FAQ says so (29.11: «почему ты сказал что важно
  смотреть вне выборки??»): describe what a line shows, not how much it matters.
- **No slash in a narrated name** («Вход/Выход» was read «вход слэш выход»): write «вход и выход».
- **A view or mode is shown on its object before its settings** (the developer, 02.12, video 23: «после
  слова мини сразу уходит в настройки, а не показывает её на детекте»): switch it, close the popup, then
  hold on the object and frame each part the voice names; a setting is narrated while its popup is open.
  A short-lived object (a detect card, ~30 s) gets one take per view.
- **A take whose capture started late is a reshoot** (02.12: four detect takes under 99 % CPU — the
  developer's debug terminal took 17 cores): `assemble.plan` warns «capture_lag … reshoot this take» and the
  picture runs seconds behind the journal (a popup still open while the voice is on the card). Check CPU
  before a shoot and that warning after it; never close the developer's processes — ask.
- **Right clicks carry a «ПКМ» badge** drawn by `preview.py` for 1.5 s; narrate «правый клик» anyway.
- **A word the voice says wrong is written twice: `{детект|дэтект}`** — subtitles get the left side, the
  voice the right (`pace.spoken` / `pace.voiced`; 02.12: «детект» came out «detect», then soft «детект»).
  NEVER a stress mark U+0301: the replacement that added one erased «детект» from a dozen lines' text
  («Пришёл .», «тип а», «открывать ы») and the video went out like that.
- **Every voicing is heard before the build** (02.12: «проверяй озвучку»):
  `D:	oolssr-venv\Scripts\python.exe privateilm\edit\hear.py <takes…>` transcribes each line with
  a local Whisper and flags ANY meant word not heard; read every flag (a term spelled another way is fine,
  a missing word is a reshoot of the line). It cannot tell Э from Е — that one is by ear.
- **Name the fields behind a feature where they live** (02.12, video 23: «нужно сказать конкретные поля … в
  разделе Main»): the strategies window opens for viewing (`toolbar-strategies`, `strat-search`, a tree row by
  `click strat-tree-scroll row [i, 32]`, a section `sec-<n>`; ticks, «Старт», footer `sel-*`, `core-run-*`,
  right clicks in the tree stay refused), and each field gets its own line and frame.
- **A popup that the next chapter opens again stays open across the seam** (02.12: a close, a fast reopen
  — «никчему»): cut the close in one take and the reopen in the next.
- **No letter-and-digit codes in narration** (29.11: «В1» was voiced «вадин»; «v1», «v2» likewise): say
  what they are — «найденный вариант», «первый набор», «второй набор». The voice has no lexicon.
- **Measure a mark on a full-size frame** (29.11: the «годных: 107» frame landed beside the chip — its rect
  was taken off a frame scaled to 1280 and multiplied wrong). Extract the take's frame at 1920 for every rect.
- **A row the element map cannot name** (an id ending in a long number reads as an entity number and is
  dropped: the tuner's `an-tickrow-<uid>`) is pressed with `click` + `row: [i, px]` on its list
  (`an-ticks-rows`, 32 px a row at 1080p); a row must be whole on screen or the step refuses. Pick the
  sort that puts the wanted row on top first, from a probe take with frames of every sort.
- A popover with `overlay_closable(false)` laid over its own button closes only by its ✕ — a `close`
  the director refuses: open it as a chapter's last step.
- Before blaming a take on the director, read the Windows Application log: video 28's chapter died
  on an app abort (0xc0000409, no panic.log) when a tuner seed was pinned in the baseline.
- This file is updated in the same turn whenever a take teaches something new (the developer,
  23.11).

Rules from 03.12 (video 26, «Отчёт» rework):
- **A filter is PRESSED, not pointed at** («ни один фильтр не нажат»): open the menu, pick the item, let the
  table change on screen; the revert to the starting value is `quiet` and its steps are marked
  `"edit": "fast"` in the take's copy (a silent revert at normal speed left 15 s of no voice).
- **A detach is shown, not cut**: start on the docked panel (MANUAL) and press ⧉ on screen; in AUTO the
  panel is a full-window tab with no ⧉ — say so.
- **Never read profit aloud**; the numbers may stay on screen.
- **`pick` drops refused names even with `hover`**: point at a core-writing button (`report-selection-mutate`
  «Удалить (N)») with `move`.
- **Trade window**: `wheel` with `window: true` zooms it (a `wait` first — the chart appears only once the
  replay is in); BB1 trades get no ticks in the studio, GateF ones do; a candle-mode switch is invisible once
  ticks are drawn — show the trade style (Метки / Линии Moonbot) instead, and open a second trade to prove
  the ⚙ view is kept for every trade window. Popup cells drawn over a chart are clickable (paint order).
- **Pick rows by the studio's report DB** (`<studio>\data\reports.sqlite`, `orders_rep`, read-only URI):
  duration, profit and core per row in the table's own order, and each filter's total checked green before
  the take.
- **No line on a click that opens something** (0:13 of the first cut: «нажал и зависло на полуоткрытии»):
  a line longer than the click step makes `assemble.py` hold the picture at the next line's step, which is
  the half-open window. Say it on the wait BEFORE the click (long enough for the line), press silently.
- **Routine actions are not announced** («отодвинем на щелчок колеса — вообще не надо говорить»): a wheel
  notch, a scroll, a close just happen.
- **A popup over its own trigger is closed by its ✕**, never by a second press on the trigger (it lands on
  the popup). A ✕ name holds the banned `close`: lift that one name in `POPUP_CLOSERS` (scenario.rs).

Rules from 07.12 (video 30, «Станция»):
- **A video that installs or configures a station** sets `"station_setup": true`; only `STATION_PRESSABLE`
  (scenario.rs) opens — never the settings Save (it saves the cores' page too). Server password, bot token
  and chat id live in studio files (`station-server.txt`, `station-bot-token.txt`, `station-chat.txt`) and the
  chapters that type them are `*.secret.json` (ignored); `shoot.ps1` takes those when no `.ru.json` exists.
  The test server goes back with `scenarios/30-station/reset-server.sh`.
- **The director sees only `id`s, not `debug_selector`s** (rows of the station cores table, the pair code
  line, the notification rows): wait for those by time and frame them in the edit. A name ending in a long
  number (a chat id: `tgns-chart-on-<chat>`) is reached by spelling it whole (map.rs `find_by_raw_segment`);
  `pick` by prefix still cannot see it.
- **`wait_for` is always cut by `assemble.py`**: to show what happens during it (an install log) or right
  after it (a code), change that step in the TAKE's copy to `"do": "wait"` with `"edit": "fast"` or `keep_s`.
- **Telegram is drawn from the developer's screenshots** (`scenarios/30-station/telegram.gen.py`): blur the
  whole shot and paste back only the bot's window or chat — the developer, 07.12: «в телеграме ничего видно не должно
  быть». Personal data in a filmed take (core addresses, chat id) is blurred before the edit with
  `edit/blur.py <take>` and the take's `blur.json`.
- **A pairing code lives 10 minutes**: pair live — the developer sends it while the take waits — and the
  terminal shows the chat only after «Обновить» or a page switch.
- **In a drawn take a pointer step is only its glide and press** (`telegram.gen.py` `POINT_S`): the edit
  starts a pointer step's line at the step's END (`assemble.voice_at`), so a pointer step holding the whole
  screen time put every line 6–8 s behind its picture (the developer, 07.12: «рассинхрон», «картинка висит,
  а ты молчишь»). Screen time after the glide is a wait step of its own. Drawn shots run in the order they
  were taken (a later chat state shown before an earlier one reads as a mistake).
- **Read the silences before handing over**: list every gap over 1.5 s between subtitles in `video.srt`
  and fix each (a line that covers it, a `keep_s`, a fast step); the developer counts them by eye.
- **A press that changes nothing on screen is cut, not narrated** (07.12: the chat was already listed,
  «Обновить тыкнул не в тему»): say what the frame shows.
- **A sleeping display records nothing** (`ffmpeg … не сообщил о записанном видео`): after a long idle,
  wake it with a 1 px mouse move and back before the take.

Rules from 24.12 (video 31, «Бэктест»):
- **A row the voice talks about is selected, not pointed at** (the developer, watching the take: «почему не
  видно графика монеты, когда ты рассказываешь»): on a page whose lower part shows the selected row, the row
  is clicked in a cut step before the first kept frame of EVERY chapter, or the frame carries an empty
  «Выберите монету в списке» under the whole chapter.
- **More fits by scale, not by folding panels** (the developer: «уменьшить масштаб … чтобы не дёргать
  кнопки»): `ui_scale` 0.8 in the video's baseline; the big view is switched in a cut step.
- **The window lies wholly inside the frame**: a window even 4 px outside is scaled down with margins.
  «Аналитика» for the whole 1920×1080 frame: `[analytics_window]` x 0, y 4, w 1530, h 860 at Windows scale 1.25.
- **The studio's own data moves between takes** (live cores add prints to the tapes: +44.31 became +45.36
  in an hour). A video with numbers keeps a copy of its stores and puts it back before every take
  (`scenarios/31-backtest/prep.py keep` / `back`).
- **The line is written before the take**: `about` in the generator IS the narration, and the generator gives
  every line its wait (`Chapter.fit`), so no chapter is shot twice for its pauses.
- **A `move` keeps its frame only for the glide**: every hover line needs a mark held `from end until next`;
  `scenarios/31-backtest/marks.py` writes them from the journal, and only the other rects by hand.
- **A tick put back** is `fast` + `quiet` with `keep_s` 0.5 on its wait; a plain quiet click left 4–5 s of silence.
- **A Windows file dialog shows the developer's folders** for half a second: `assemble.py` cuts from the
  `file` click to the end of `file_done` by itself; look at the frames there at 10 per second all the same.
- «трейды» is heard as «трейби»: write `{трейды|трэйды}`. «Риска вверх» runs into «риск» — put a verb between.

## 2. Build the director when the overlay changed

Takes run on a terminal built from fresh `main` (the developer, 26.11: «скринер мог измениться» —
#1492 had just changed the screener): pull, leak-review any foreign commit first, then build.

```powershell
cargo build -p moon-ui-gpui --bin moonterminal --target x86_64-pc-windows-msvc --profile inspector --features ui-inspector
```
Copy `target\x86_64-pc-windows-msvc\inspector\moonterminal.exe` to the studio and compare the
hashes (a running studio holds the exe and the copy silently fails). A director change goes through
the targeted tests (`cargo test … -- film::`), clippy and one review agent before the takes.

## 3. Takes

Before the first take tell the developer, in the last message, to keep the LEFT part of the screen clear
and the monitor awake: the capture records the screen region, not the window, and a sleeping display
gives no frames at all. A window brought over the frame anyway holds the director's steps until it
is gone (5 min at most, then the take stops); the journal marks the stretch `covered` and the edit
cuts it (26.11: Telegram and VS Code went out in video 15 before the director watched for them).

```powershell
& 'private\film\edit\shoot.ps1' -Video <NN>-<slug> -Chapters '01-build-rows','02-…'   # in the background; not via -File
```
It runs the chapters one after another and prints `дубль снят` or why each stopped. Then per take:
`python -I private/film/edit/steps.py <take>` (step, start, length, action, mark, journal note) —
what `pick` chose, what `wait_line` / `wait_sets` found — and frames with ffmpeg at the moments that
matter (the found line, the card, before/after each change) before writing a word.

## 4. Narration, fitted

1. Write `narration.json` in the take folder: `{"<step>": "text"}`, and the same file as
   `scenarios/<NN>/<k>-<name>.narration.json`. Each line goes on the FIRST step of what it describes,
   never on the wait after it. Only what the frames show; numbers from the card, not from memory.
   A card near the plot's bottom edge is cut off: name only the fields the frame shows. A chapter
   whose market event never came (no coin had it in the wait) is dropped and said so in the hand-over.
2. A take's own `scenario.json` may be edited after the fact: `"edit": "cut"` on the steps of a
   change that left nothing, or of a routine closing click (the palette), `"edit": "fast"` on routine
   clicks. `sync.py` and `assemble.py` read the take's copy. Never cut the typing of a coin search:
   a coin appearing without it is a jump — say it («в поиске монет набираем SOL и жмём Enter») and
   trim only the load after Enter with `keep_s` (the developer, 25.11).
   A line about something the CHART draws (a label module, a line, a chart button) gets a frame
   around it like a control's: the director journals no control there, so put it by hand in the
   take's `marks.json` — `{"<step>": {"rect": [x, y, w, h], "from": "start"|"end", "until":
   "click"|"next"}}` in take pixels, measured from a frame and checked on a frame drawn with
   `preview.Overlay` — and copy it beside the scenario as `<k>-<name>.marks.json` (the developer, 25.11).
3. `python -I private/film/edit/fit_waits.py <take> <chapter.json>` lengthens the waits; reshoot
   ONLY the studio-only chapter (the one that builds rows) with the fitted waits and copy its
   narration over. Market chapters are not reshot: their lines describe what that take showed.
   Never regenerate a chapter's JSON after fit_waits: it drops the fitted waits, and a changed
   scenario shifts the step numbers the narration is keyed to — reshoot, move the lines to the new
   numbers, fit again, reshoot (video 16).
4. After the voice: `python private/film/edit/sync.py <take> …`. `assemble.py` itself starts a line
   on a pointer step 0.8 s before the press (not at the glide's start) and cuts every plain wait down
   to its line's end (keeping 0.5 s for what the action opened): a still frame with no voice is a
   pause, and the developer asked «зачем там эти 2,5 с» (26.11). What stays silent is action — glides,
   fast clicks; a silent stretch of 2 s or more still gets a short line on the first step of what
   runs there (one line per routine stretch, not a remark per click), every line is read against
   what starts under it.
5. The rules that bit (guide §10, kept there): no repeats across a chapter seam; no explaining the
   director's choices («на Байбите поджим редкий»); no narrating UI closing («палитру закроем»); no
   references back to a preset («как в готовой строчке»); UI abbreviations in words («совпадение
   таймфреймов»); «строчку», «дельта», «отодвинем»; never «места» for «мЕста» (27.11: it said «местА»), never «уже» (the voice confuses «уже» and
   «ужЕ» — say «меньше», «теснее», «к этому моменту»). The same for «стоят» (read «стОят») and
   «стоит» (read «стОит»): «разнесены», «лежат», «находится» (video 13, 26.11). «Уровень держит»
   sounds as if the level holds something — «уровень держится». A chapter never opens by repeating
   the previous chapter's last line («найдём монету, где видны все три» → «нужна монета, где видны
   все три», video 13): read the seam, cut the second one with its wait (`"edit": "cut"`).
   One word is not repeated through a chapter's lines: «алерт» sounded in every line of the «Фигуры»
   tab (video 19, 26.11) — name it once, then «галка», «линия», «такая карточка», «её звук».
   Never list which row is which colour («треугольники — жёлтые, каналы — синие») or walk the
   pointer over the rows to say it: the colours are on screen (video 18) — cut such a hover segment.
   Say a procedure once per video, never again in each chapter («остальные строчки выключены» was
   said in three chapters of video 18): what the viewer sees needs no restating.

## 5. Voice

`python -I private/film/edit/voice.py full <take> <take> …` — Egor T, eleven_v4, cached per line
(only new or edited lines cost). The server sometimes drops the connection (`RemoteDisconnected`):
run it in a loop of up to three tries; the cache keeps what was voiced. The key is read from the
registry, never printed.

The voice sometimes says a syllable twice (video 12, 28.11: «заикания на 1:55»). The assembly is
not the cause: check first that the mix plays the cached line straight (chunk-by-chunk
cross-correlation against `voice.cached(<text>)` gives one constant offset). The stutter lives in the
cached mp3 itself: a 0.15 s stretch matching another 0.4–0.7 s later at ncc ≥ 0.85, two chunks in a
row. Fix: move that cache file aside (never delete — keep it until the new one is checked) and run
`voice.py full` again: a new generation of the same text, then reassemble.

## 6. Assemble

```powershell
Set-Location <studio>\film
python <repo>\private\film\edit\assemble.py <take1> <take2> … --out <studio>\video\<NN>-<slug> --title "<video title>"
```
(no `-I`: PIL and PyAV are in the user site-packages). ~0.4x the video's length. It cuts
`wait_line` / `wait_sets` / `wait_for` and `cut` steps, runs `fast` at ×4 with a badge, holds frames where a line
is longer than its room, dissolves at cuts, adds the logo intro/outro and the series music, normalizes
loudness to −16 LUFS and writes `video.srt`. The music is one 2-minute bed looped under the whole
video (it audibly restarts every ~2 min); the developer keeps it — never regenerate it unless they ask.

Check before handing over: frames across the video (nothing foreign over the terminal), the cut
segments really gone, loudness (`volumedetect`).

Thumbnail, for every video: `python edit/thumb.py --title "1–3 слова" --subtitle "остальное"
--out <video folder>` → `thumb.jpg` (1280x720, ≤ 2 MB) and `thumb-telegram.png` (the preview check)
there. The style, the font and the size rule are in §8. Look at both before handing over. The channel's
watermark (the mark, bottom-right, whole video) is already set on the channel — nothing per video.

## 7. Hand over

The LAST message carries everything: the links (full paths to `video.mp4` and `video.srt`, no
upload unless they ask), what the video shows, what you decided alone, what you could not film and
why, and any question — never "see above". Push the overlay, record decisions and take folders in
memory `youtube-video-plan.md`, the developer's new notes in `youtube-video-review-rules.md` and guide §10.

## 8. YouTube: thumbnail, meta, private upload (when they say the video is ready)

Only on their word («готов для выкладки», «выкладывай»). Everything for one video lives in its
folder `<studio>\video\<NN>-<slug>\`, next to `video.mp4` / `video.srt`:

1. **Thumbnail** — `thumb.jpg`, one per video (the developer 24.11: «к каждому ролику в папку»):
   ```powershell
   Set-Location <repo>\private\film\edit
   python thumb.py --title "Экран терминала" --subtitle "режимы, шапка, ядро и панели" --out <studio>\video\<NN>-<slug>
   ```
   (no `-I`: PIL is in the user site-packages). Style chosen 24.11 by the developer (replaces the yellow
   caps «B»): his reference picture as the background (`<studio>\voice\brand\thumb-background.jpg`, its
   baked-in text removed), small logo top-left, the title **bottom-left** in **Montserrat SemiBold**
   (`<studio>\voice\brand\fonts\montserrat`, OFL), sentence case, warm white; subtitle Montserrat
   Regular; a short blue rule. **The title is 1–3 words at ONE size, 88 px** (the size «Автофигуры» got;
   the developer 24.11) — the rest of the name goes into the subtitle in small type («Скринер» + «уровни по
   всем монетам»); 4+ words are refused. A title line at the height of the play button Telegram draws
   over a link preview ends left of it (≈7 letters), lines below may be `COLUMN` wide (840 px) — so a
   two-word title sits on one line when the subtitle is one line (a 2-line subtitle lifts the title to
   the button's height), and a longer one becomes one word + subtitle («Арбитраж» + «и сравнение монеты
   на разных биржах», «Раскладка», «Рисование»). The titles of every assembled video (24.11) are in
   their folders' `thumb.jpg`; take the same wording when uploading.
   Writes `thumb.jpg` and `thumb-telegram.png` (the preview check) — look at both before uploading.
   No frame from the video, no lesson number.
2. **`meta.json`** — the README's flat format: title with the keywords («Экран терминала MoonTerminal:
   …»), description whose first lines carry the keywords, then the chapters, then «в отдельных
   роликах» pointers and the site `https://moonterminal.pro`; 20–25 tags (below), `category_id` 27,
   `default_language`/`default_audio_language` ru, `privacy` private, `made_for_kids` false.
   **Chapters** = the parts of `parts.txt` joined end to end: the intro card belongs to the first
   chapter, so it starts at `0:00`; each next one at the sum of the durations before it
   (`ffmpeg -i <part>` → Duration). At least 3, each ≥ 10 s. Names say what the chapter shows, not
   a number. Nothing in the description the video does not show.
   **Moonbot ↔ MoonTerminal link** (the developer 24.11, advice they got: «тегов больше, чтобы YouTube понимал
   связку»): the title says «… MoonTerminal для Moonbot: …»; the first line «MoonTerminal — торговый терминал
   для Moonbot: …» — no «(Мунбот, MoonBot)» asides, never «MoonBot» with a capital B (the developer 24.11:
   «не надо 500 раз повторять»); Moonbot 2–3 times in the whole description; links «Сайт MoonTerminal: https://moonterminal.pro» and «Сайт Moonbot: https://moonbot.pro и
   https://moonbot.eu» (both Moonbot sites, the developer 24.11); `#MoonTerminal #Moonbot`
   last (the first three hashtags show above the title). Tags 20–25, up to ~450 of 500 chars:
   the fixed core (MoonTerminal, Moonbot, Мунбот, Moon Bot, мун бот, MoonTerminal Moonbot,
   терминал для Moonbot, терминал для Мунбота, Moonbot терминал, Moonbot terminal, Мунбот терминал,
   Moonbot обучение, Мунбот обучение, торговый терминал, криптотерминал, торговый бот, криптобот)
   plus the video's own subject and the exchanges in frame. An `en` localization of title and
   description (Moonbot terminal in English search). Video 2's `meta.json` is the template. YouTube
   returns the OLD tags for a minute after an update — read back again before calling it failed.
3. **Upload, private** (the developer 24.11: «скрытым пока», «в черновик»):
   ```powershell
   Set-Location <repo>\private\film\youtube
   python yt.py status                      # the token must resolve to MoonTerminal UCQvRLYAOQUoxY1qqz47Awog
   python yt.py upload <folder>\video.mp4 --meta <folder>\meta.json --thumbnail <folder>\thumb.jpg --captions <folder>\video.srt --captions-lang ru
   ```
   The video id prints first; a failed thumbnail/captions step exits 2 and is redone alone
   (`yt.py thumbnail <id> thumb.jpg`, `yt.py captions upload <id> video.srt --lang ru`). Thumbnails
   need a phone-verified channel (youtube.com/verify). Right after an upload YouTube may answer 403
   «can't be set for the specified video» (still processing): retry that one alone a few minutes
   later. Thumbnails have their own rate limit (429 uploadRateLimitExceeded after ~a dozen in a day,
   24.11): never re-set a thumbnail that took, retry only the failed ones, and record each video's
   `thumbnail` state in its `youtube.json` (set | pending). Write the id into the folder as
   `youtube.json` (`{"id": …, "url": "https://youtu.be/<id>", "privacy": "private", "uploaded": <date>}`)
   and into memory `youtube-video-plan.md`; a re-cut of an uploaded video is a new upload — ask
   whether to replace (delete) the old one.
4. **Public** is their separate word: `python yt.py video publish <id>` (or `--at <ISO time>`).
   **Playlists = the SERIES.md sections, one each, no common one** (the developer 24.11): «Старт» (А)
   `PLEs0_06edco8`; «Стратегии и результат» (Д) `PLPFu2C3qfMtU` (created 29.11 with video 28); «Поиск монет» (Г) `PLbU4sInQgQC0` (created 03.12 with video 23); «Торговля и удалённо» (Е) `PLYSQMUSZfRGs` (created 07.12 with video 30); «График» (Б), «Автофигуры» (В) are created private (`yt.py playlist create --title … --privacy private
   --lang ru`) when their first video is uploaded, and their ids written here. Upload with
   `--playlist <id>` or `yt.py playlist add <id> <video>`. Chapters in the description are what
   YouTube turns into the clickable segments on the progress bar.
5. **FAQ links follow by themselves** (27.11): once a video is public or unlisted, the hourly task
   «MoonTerminal videos sync» (`private/film/youtube/videos_sync.py`) puts it into the site's
   `src/data/videos.json`; the site links the FAQ answers it shows (to the second) and the FAQ bot adds
   the same link under its group replies. Its chapters are read from YouTube's own description, and its
   seconds from the studio folder's `parts.txt` takes and `video.srt`, so keep both as uploaded: a re-cut
   whose `video.mp4` length differs from YouTube's is not rebuilt until it is uploaded. To ship at once:
   `python videos_sync.py`; what got linked: `npm run review:videos` in the site repo.

The channel is bound once by `connect.cmd` (README there); secrets live only in Windows Credential
Manager — never write the client JSON or a token into the repo, the studio or a log. The bound
channel `MoonTerminal` (UCQvRLYAOQUoxY1qqz47Awog) is the **Russian** channel. Ask before the first
English upload: English may get its own channel, and videos cannot be moved between channels
afterwards. Watermark and channel links are set by hand in Studio (the API's watermark call answers
204 and does nothing). Quota: 100 uploads/day per project.

## Gotchas

- **The screener's «Рассчитать» in the first minute of a take finds nothing filterable** (28.11, video 18):
  a market's 5-minute cache lags until the first recorder pass, a lagging answer passes no event filter
  (`scan::STALE_CACHE_MS`), and «Подход ≤» listed 0 of 2538 coins when pressed at 15 s. A take that calculates
  starts with a cut wait of ~75 s, above all on the day's first studio run.
- **Which coins carry ONE row's line, market-wide**: leave only that row on screen, «Рассчитать», filter
  «Подход ≤» at a wide percentage (50): a coin with no kept line has no nearest line and fails it. That is
  how the coins with a double top were found (28.11) before any coin is opened — a scouting take (all `cut`,
  `scenarios/18-formations/scout.gen.py`) then shows each listed coin full screen to choose by eye.
  **Never for a flag in the studio**: its cache holds the core's ring rows (a range, no open or close),
  a flag's pole is measured only on known opens and closes (`formations::pole`), so the screener lists
  no flag there at all (0 in twelve calculations). The chart's own series has full candles: search a flag
  on the chart over the day's movers, risers and fallers (`flaghunt.gen.py`).

- The «Отчёт» panel is on screen in most takes: ALWAYS make its total positive (the developer, 24.11) — cut
  steps at the take's start switch its period to a green day (`rep-period:trigger` →
  `rep-period:menu:item:1` «Вчера»; other days if that one is red); the director stops a take whose
  first kept frame shows a red total.
  Lessons film on studio baseline `clean` (no auto figures, arbitrage, strategy-filter captions).
- Another session's terminal window over the capture region spoils a take (24.11: a neighbour's
  `--fixture` bench opened over video 11.4 twice). Before a take, `Get-CimInstance Win32_Process
  -Filter "Name='moonterminal.exe'"`; while a take runs, ask the busy moon-terminal sessions
  (ListAgents → SendMessage) not to open terminal windows. Check every take's frames for it.
- The layout window's divider («Колонок»/«Рядов») without «Точно» is the SMALLEST count that keeps a
  chart at «Мин. высота/ширина» — on a short Main, «2» alone already splits four charts; show the
  difference with a count above what is needed (11.4: «3» gives two, «Точно» three).
- Bash heredocs with quotes break in this shell: write Python patches/scripts to files (Write
  tool) and run them.
- ffmpeg is imageio-ffmpeg's; `voice.ffmpeg()` finds it even under `python -I`.
- Deleting inside `<studio>\video\` is blocked by a hook; outputs are overwritten anyway.
- `git gc`/maintenance is off in moon-terminal (it ate 15 GB after a fetch).
- Costs: about 3 000–5 300 chars of voice per 5–8-minute video; music and card sounds are cached.
