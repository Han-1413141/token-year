# Token Year · Your 2026 with AI

<details>
<summary>🌐 Languages (39)</summary>

[简体中文](docs/i18n/README.zh-CN.md) · [繁體中文](docs/i18n/README.zh-TW.md) · [English](docs/i18n/README.en.md) · [Español](docs/i18n/README.es.md) · [हिन्दी](docs/i18n/README.hi.md) · [العربية](docs/i18n/README.ar.md) · [Français](docs/i18n/README.fr.md) · [বাংলা](docs/i18n/README.bn.md) · [Português](docs/i18n/README.pt.md) · [Русский](docs/i18n/README.ru.md) · [Bahasa Indonesia](docs/i18n/README.id.md) · [اردو](docs/i18n/README.ur.md) · [Deutsch](docs/i18n/README.de.md) · [日本語](docs/i18n/README.ja.md) · [ਪੰਜਾਬੀ](docs/i18n/README.pa.md) · [मराठी](docs/i18n/README.mr.md) · [తెలుగు](docs/i18n/README.te.md) · [Türkçe](docs/i18n/README.tr.md) · [தமிழ்](docs/i18n/README.ta.md) · [Tiếng Việt](docs/i18n/README.vi.md) · [한국어](docs/i18n/README.ko.md) · [Italiano](docs/i18n/README.it.md) · [فارسی](docs/i18n/README.fa.md) · [Kiswahili](docs/i18n/README.sw.md) · [ગુજરાતી](docs/i18n/README.gu.md) · [ไทย](docs/i18n/README.th.md) · [Polski](docs/i18n/README.pl.md) · [Українська](docs/i18n/README.uk.md) · [Bahasa Melayu](docs/i18n/README.ms.md) · [Filipino](docs/i18n/README.fil.md) · [Nederlands](docs/i18n/README.nl.md) · [עברית](docs/i18n/README.he.md) · [Hausa](docs/i18n/README.ha.md) · [ಕನ್ನಡ](docs/i18n/README.kn.md) · [മലയാളം](docs/i18n/README.ml.md) · [አማርኛ](docs/i18n/README.am.md) · [Română](docs/i18n/README.ro.md) · [မြန်မာ](docs/i18n/README.my.md) · [नेपाली](docs/i18n/README.ne.md)

</details>

**English** · [简体中文](README.zh-CN.md) · [日本語](README.ja.md)

[Open Token Year](https://year.modelcost-ai.com/?lang=en) · [ModelCost](https://modelcost-ai.com/?lang=en) · [ModelCost on GitHub](https://github.com/Han-1413141/ModelCost/blob/main/docs/i18n/README.en.md)

How late did you stay up talking to AI? Which day used the most tokens, and which model did you keep coming back to? Token Year turns the session history on your computer into a 2026 report you can read offline.

![A train under the moon](public/art/cover.webp)

The website and offline report pick a language from your browser preferences. Choose from 39 languages and regional variants in the upper right or add `?lang=en`, `?lang=zh` or `?lang=ja` to the URL. Switching languages requires no new scan. Your own notes stay in the language you wrote them in.

## Generate your report

Open [the report generator](https://year.modelcost-ai.com/?lang=en#generate) and select **Copy invitation** to copy a message and this link. On a phone, send the link to the computer that holds your history.

On the computer that holds your session history, download or clone [Token Year](https://github.com/Han-1413141/token-year). Open the project directory in a terminal. Use Node.js 24 and npm. Optional first-request analysis uses Python 3.11+ with the standard library. Installing dependencies needs internet access. Generation reads local logs in place, works offline and requires no sign-in.

```sh
npm ci
npm start
```

Open `my-year/token-year-2026.html` in Chrome or Edge. Use the arrow keys or the stops along the bottom to move between chapters. Click a token count for the exact number. Focus the heatmap and use the arrow keys to move between dates. Click an active day or press Enter to see details, then point at the chart or use the left and right arrows to explore individual hours.

Each scan also creates a separate cost report at `my-year/cost-year-2026.html`.

| File in `my-year/` | Contents |
| --- | --- |
| `token-year-2026.html` | Self-contained interactive usage report · Optional (`--outcomes`) · Total spend · Cost per accepted task |
| `cost-year-2026.html` | Annual cost estimate · AgentRates · Optional (`--outcomes`) · Total spend · Cost per accepted task |
| `token-year-2026.json` | Full statistics and private notes |
| `token-year-2026.entry.json` | Only the annual, model and activity totals eligible for the optional leaderboard |
| `modelcost-summary.json` | 789 fields in 31 sections · optional redacted task summaries · Python 3.11+ |
| `modelcost-summary.local.jsonl` | Every task summary and its work items · Local only, do not upload |

**Model usage history** · Annual Token report + Annual cost report

[Browse 60 portraits](https://year.modelcost-ai.com/portraits.html?lang=en) across 18 families with three sizes each and six model-specific illustrations. Your reports assign sizes locally from the models you used that year. Lightweight models stay small. Each of the 14 families with a classic portrait reserves it for one model, favoring frequently used flagships. See [credits and noncommercial terms](public/portraits.LICENSE.txt).

Models　/　First used　/　Last used　/　Days with records　/　Token usage　/　Estimated cost

Highlighted dates show when the model was used. Times are shown in the local time zone in effect when the report was generated.

Choose a fresh output directory for each run. The CLI protects existing reports from overwrites.

```sh
node cli.mjs --out ./my-year/second --no-text
node cli.mjs --home /path/to/profile --out ./my-year/another
```

By default the scanner uses your home directory and honors `CODEX_HOME` for Codex. Use `--home` to select an existing profile. Use `--no-text` to skip message analysis, including character counts, phrases, first-request categories and related journal metrics. Counting tokens still requires parsing session events.

### Contribute AI task statistics

[600 core fields + 189 additional fields.](docs/research-fields.csv) · [Data sources, text examples and settlements](docs/research.md#data-sources-and-limits)

The annual report prepares 789 fields locally by default. No extra command is needed. Each eligible main session in your local Codex and Claude Code logs counts once. Preparing `modelcost-summary.json` requires Python 3.11+ and at least 10 eligible sessions. Either `--no-text` or `--extra-only` skips this step.

**When you confirm, ModelCost receives the 789 grouped statistics and any redacted task summaries you keep in the preview for private research.** Generating or previewing the report does not submit data. To share statistics alone, click **Remove all summaries** first.

Open the [sharing preview](https://year.modelcost-ai.com/research/?lang=en) at the end of either report. The three feedback cards appear before confirmation and again after a successful submission. Expand the privacy details for the audit prompt.

When pricing is available, this link passes public model names, estimates, coverage and price rank to a new tab in the same browser. Prices use the annual input, cache and output mix. Outcome counts describe model families. Compare plan payments with the API cost for the same usage and period. The calculation and amounts you enter stay out of the submission. Reopen the report to see the figures again without resubmitting.

If the preview is empty, select `modelcost-summary.json` from the report folder. A standalone file only supports grouped findings and manual cost comparison.

- **Grouped statistics** cover the input source, task category and subtype, estimated complexity, model family, code structure, tool calls, retries, usage, cost and acceptance. They include counts for recognized public model versions and API names.
- **Counts for the same task** are optional in v2 (`group.links`). The 789 columns stay the same. Your device checks 16 predefined pairs of cost, process and outcome measures. One pair counts tasks that passed initial acceptance and were later used after edits. Both values must come from the same record. Within each group, counts below 5 are hidden and the rest are rounded down to multiples of 5. They contain no itemized charges or task IDs and cannot be matched to individual summaries. Older files still work.
- **Redacted task summaries** are drafted on your device, one per included task or main session. Identical summaries are kept separately. Drafts use fixed Chinese phrases and never copy messages, commands, paths, identifiers, reports or log excerpts. Check the specific goal, constraints, later requests, tool order, failures and corrections. The last operation’s result, delivery, independent acceptance and follow-up are distinct. Each summary refers only to a group, with no account or individual metric row.
- **Tasks with several goals** get an overall summary and separate descriptions of the work items that can be identified from the record. Tool calls do not create extra tasks. Costs and overall acceptance count once for the parent task. The optional `units` list holds 1–64 entries of 4–300 characters each. You can remove individual entries.
- **During review**, edit or remove drafts, or select a group and add a summary in your own language. Use **Add an outcome** to record acceptance and use of the result. Your selections appear in Chinese as your own account. They do not add independent evidence or change cost or combination counts.
- **Before submitting**, remove names, clients, internal projects and other identifying details. Do not paste chats, code, paths, links, keys, account details, precise timestamps, bills or the full report. Automated checks can miss sensitive information. Review the outgoing JSON. If you keep text, check the review box once for all summaries, then click **Confirm and submit**.

Each entry in the optional v2 `briefs` array has one line of plain text, 12–900 Unicode code points. Grouped statistics must fit within 256 KiB and the complete UTF-8 JSON within 8 MiB. The server checks each new submission before compressing it with gzip for storage. Each group must contain at least 10 records. Group sizes and bin counts round down to multiples of 5. Counts below 5 are hidden. `[]` means missing or below threshold. The recipient can see the exact number of summaries you keep. Keeping all of them can reveal up to 4 records beyond a group’s rounded count. Legacy 600-field files still work.

`modelcost-summary.local.jsonl` keeps every summary on your device. Do not upload it. Fewer than 10 records produce no submission file. If including all summaries would exceed 8 MiB, `modelcost-summary.json` contains only grouped statistics.

Participation is voluntary and independent of the annual leaderboard. For each distinct submission, the browser saves a random credential and a fingerprint of the content on your device. Retrying the same content reuses the credential to avoid duplicates. Keep this browser’s site data to view your last confirmed receipt.

### Optional local summary companion

The [year-task-editor skill](skills/year-task-editor/SKILL.md) is for an authorized project editor, not a hosted inference service. It keeps the automated draft and the editor’s summary side by side on the device. Unchanged work is reused; the default batch is at most 32 records. Generating a report does not call your model, request an API key or upload this companion. Without a designated editor, only the rule-based summaries are generated.

### Copy this prompt into an AI assistant

> Privacy first: Generate the reports locally. You may download public code and dependencies. Check what the program sends first. Do not upload conversations, logs, secrets, usage, costs or reports or paste them into chat. Skip optional uploads and continue locally. If sharing is unavoidable or the payload is unclear, skip that step and tell me why. If data has already been sent, stop immediately and report only the data types and known destinations.
>
> Use https://github.com/Han-1413141/token-year to create my 2026 token and cost reports. Follow the README to set up Node.js 24 and optional Python 3.11+. Run node cli.mjs to combine and deduplicate sessions and archives across all available AI tools. Save both HTML reports, the statistics JSON and token-year-2026.entry.json. Recap my total usage, model timeline, recorded subscription plans, the main task and model on my busiest day, yesterday’s peak, and the date, time and task when I personally messaged AI latest at night. List assistant handoffs and scheduled tasks separately. Use the conversation context, --memories and a new output folder to add brief task notes. Include favorite phrases, opening prompt patterns, reasoning effort and VBTI. Estimate the cost in CNY using published AgentRates prices. Open both reports and give me local links to token-year-2026.html and cost-year-2026.html. Leave the decision to join the leaderboard to me.

## What the scanner can see

[Tokscale](https://github.com/junhoyeo/tokscale) 4.30.0 runs offline for clients including Claude Code, OpenCode, DeepSeek Harness, Cursor, Gemini CLI, Copilot, Antigravity, Qwen, Kimi, Trae and WorkBuddy. Daily and hourly aggregates are compared for each day and counted once. Synthetic is a channel inferred from other clients and adds no separate total. Codex and SClaw use dedicated local parsers.

- Codex scans `sessions`, `archived_sessions`, compressed archives and migrated date directories. It prefers response records, deduplicates by response ID and skips older snapshots in conversations with response records. Legacy-only sessions fall back to `token_count`. Mixed formats, missing IDs or damaged logs can cause omissions or duplicates.
- Totals include recorded input, output and cache activity, including background work and subagents. Reasoning and cache tokens already included in a total count only once. These are usage records. Check provider bills for actual charges.
- Cloud-only history, uncached Cursor records, missing usage fields and deleted files may leave gaps. A large first scan can take time. Let it finish before opening the report.

### Import another tool

Supply a timestamp with time zone, client, model and precomputed token total. No message text is needed. Add only events missing from the scan. The importer cannot reliably deduplicate across sources.

For a cost estimate, include `tokens` with non-overlapping counts that add up to `total`. Omitted fields count as zero. A total alone counts toward usage but cannot be priced.

```json
[{
  "timestamp": "2026-12-30T21:20:00+08:00",
  "client": "My CLI",
  "model": "gpt-6.3-astra",
  "subscriptionPlan": "Pro",
  "total": 182900,
  "tokens": {
    "input": 10000,
    "cacheRead": 170000,
    "cacheWrite": 0,
    "output": 2500,
    "reasoning": 400
  }
}]
```

Use the first command to combine sources or the second to use only the import.

```sh
node cli.mjs --extra usage.json --out my-year/combined
node cli.mjs --extra usage.json --extra-only --out my-year/import
```

## Private notes

Running `npm start` also builds notes from recognizable user messages in Codex, Claude Code, WorkBuddy, DSH, OpenCode, MiMo Code and SClaw. Usage-only clients still count toward the calendar and peaks. Keyword rules mainly cover Chinese and English. Automatic notes use predefined topics, detail labels and times, with an expandable timeline when possible. They can misclassify a task.

- A short follow-up such as “continue” can draw on up to 12 hours of context in the same client and conversation, going back as far as 18:00 the previous evening across midnight. If the topic is unclear, the report can show just the time.
- On the busiest day, each classifiable message counts toward one topic. The two most frequent topics describe what you discussed. Message counts cannot tell you how many tokens each task used.
- Assistant handoffs and scheduled work appear separately when their times are known.

### Add verified details

Check `activity.latestMessage`, `activity.background`, `peak` and `dates[peak]` in your full JSON against local records. Save one or more matching notes in a private file such as `.local/story.memories.json`. The example below is fictional.

```json
{
  "latest": {
    "date": "2026-03-08", "minute": 85, "client": "codex",
    "title": "The last few pixels",
    "summary": "The train overshot the platform. Moving the stop marker brought it under the lamp.",
    "steps": [["01:12", "Slowed the train to find the drift."], ["01:25", "Tested the new marker."]]
  },
  "background": {
    "date": "2026-04-06", "minute": 167, "client": "dsh", "kind": "relay",
    "title": "The last photo batch",
    "summary": "Two assistants handed over the album index. A few dates still needed checking.",
    "steps": [["02:47", "The second assistant received the index."]]
  },
  "peak": {
    "date": "2026-08-15", "total": 2000000,
    "title": "A Saturday with photos",
    "summary": "Removed duplicates and used train tickets to check the camera clock.",
    "steps": [["10:00", "Merged duplicate photos."], ["15:10", "Picked a cover."]],
    "groups": [["Photo sorting", 1200000], ["Album pages", 500000]]
  }
}
```

```sh
node cli.mjs --memories .local/story.memories.json --out my-year/with-notes
```

Reuse any original `--home` and `--extra` options. The CLI stops if the date, minute, client, background type or peak total fails to match the new scan. You cannot combine `--memories` with `--no-text`.

- `minute` counts minutes since local midnight. Reserve `latest` for direct user input and `background` for a `relay` or `schedule` event. Recheck older notes containing `relayed`, remove that field and reclassify. Neither timeline may extend past its event. For events before 05:00, use the literal prefix in `前晚 22:40` for the previous evening from 18:00 onward.
- Titles allow 24 characters, summaries 110. Optional `steps` take 1–4 entries in strictly increasing time order, up to 124 characters each. A peak with steps may include up to three disjoint `groups` with unique names up to 20 characters. Deduplicate responses first, then trace same-day subtasks to parent threads. Leave uncertain usage unassigned. Validation checks the format and total. Verify the facts against the original records.
- Notes stay in the full HTML and JSON. Cards, leaderboard entries and one-day VBTI journals omit notes.

## Reading the numbers

1 trillion equals 1,000 B. B, M and K mean billion, million and thousand. Rankings use exact integers.

- **Dates** follow your computer's time zone. The report covers 2026. Yesterday is the day before generation. Activity from 22:00 through 04:59 counts as one night assigned to its starting date. Token totals follow calendar dates across year boundaries.
- **Models** are sorted by token count. Names determine provider families. First and last versions follow recorded dates, with no ordering inferred within a day from daily records alone. Plans are tracked separately for each tool using labels in the records. Days with multiple labels can overlap. Open the plan details for dates and versions. The constellation changes by model, and some models share artwork. The gallery in the upper right covers 14 families, including the classic DeepSeek portrait in a blue and white dress with a whale tail on the right. Unrecognized models still count.
- **Text** analysis uses recognizable user messages from the seven clients above. Filters try to exclude tools, injected instructions and agents. Pasted material and unmarked automation may slip through. The private report retains the most frequent Han character and recurring Han-only phrase with their counts. Phrases span 2–18 characters in messages up to 1,000 characters and count once per message. Use `--no-text` to skip this.
- **Tasks** are inferred from the first recognizable message in each Codex main thread. Categories describe intent. Reasoning effort and collaboration modes require explicit main-turn markers. Tool calls and marked subagents are counted separately.
- **Late-night messages** are ordered from 05:00 through 04:59 the next morning, with ties going to the more recent date. Only direct, timestamped messages sent in 2026 qualify. The report shows the actual date and counts distinct calendar dates with messages from 00:00 to 04:59. A Codex model appears only when evidence agrees within the turn. With no matching message or with `--no-text`, the page is skipped. Usage timestamps never stand in for messages.
- **Background work** shows the latest identifiable handoff or scheduled trigger. The scanner checks thread, origin and automation markers, excluding noninteractive Codex exec, headless runs and subagents from direct input. Some tools mark incoming instructions as user messages. The scanner pairs outgoing Codex instructions with received messages in memory using client, available session IDs, order, a ten-minute window and matching arguments for short messages or normalized full text for longer ones. Each match is used once. RPC IDs alone are insufficient. Short handoffs, missing logs and other scripts can evade detection. A trigger shows that work started, with no guarantee of completion.
- **Peak days** combine the same model across tools. Averages use active days only. Earlier days or hours win ties. Explore the top five days or choose any active date on the heatmap to see its rank, models and tools. Hourly charts require the hours to sum to the day. An hourly leader requires full model coverage for that hour. Exact daily totals and times stay in the private report and full JSON. Optional card heatmaps show relative activity.

## Estimated API value in CNY

Both reports use the offline [AgentRates](https://rates.modelcost-ai.com/) (`agentrates@0.3.0`, `2026-12-28.20`) catalog and recorded usage components to estimate costs at standard base API list prices. Cache writes use the short-term rate. The cost report groups estimates by month, day, model, tool and charge type. All recorded usage counts toward the annual total. The cost estimate includes only usage with enough information to calculate a price. Aggregates cannot establish individual request conditions, so long-context, time-of-day and accelerated rates are excluded. The estimate does not include tool-reported amounts or subscription payments. Check your bill for actual charges.

[USD/CNY midpoint](https://www1.xinhuanet.com/fortune/20261231/84274289c8bb42bdbfc99fe53ad90667/c.html) · 2026-12-31 · 1 USD = 6.6988 CNY

The main figure covers priced usage only. The full-year calculator starts with its average rate, which you can edit. Unpriced usage may have a different model or cache mix.

## Value & habits

### List prices for the same usage · On this device only

Compare list prices in CNY per million tokens using your mix of priced input, cache reads, cache writes and output. Cache writes use each provider’s default short-term rate. Prices don’t measure answer quality.

**My usage habits** · Active days · Models used · Usage share of your top model · Usage share of your busiest day

**Try this next time** · Put long, reusable material at the start of your prompt and changing instructions at the end. See how your cache hit rate changes next time. Give two models a few similar tasks. Use the same acceptance criteria and track retries and total cost.

### [Task categories and complexity](https://year.modelcost-ai.com/?lang=en#tasks)

Each main Codex conversation is classified by your first request in that conversation during the year. Complexity is estimated up front based on the task category, depth of analysis, steps, verification needs, length and code involved. The rules cover Chinese and English best.

**Task category** · Coding · Writing · Research · Data · Math · Translation · Planning · Creative work · Support · Operations · Information lookup · Other

**Initial request complexity** · Low · Medium · High · Unclassified

Usage and list prices grouped by conversation include only records that can be linked to a main conversation. Topics may change later, and conversations using multiple models may appear in several rows. Follow-ups and requests for a redo signal what you need.

**[Task execution](https://year.modelcost-ai.com/?lang=en#execution)** · Median turn duration · Tool calls · Errors reported by tools · Subagent turns · Switches to this model

Based on execution events recorded by Codex. Durations may include waiting time. A turn ending does not mean the task passed its acceptance checks. Blank fields indicate insufficient data. Only your follow-up messages in main Codex conversations are counted. A message can have multiple intents. Asking for a check or confirming something does not prove that the task passed its acceptance checks.

### [Compare similar tasks](https://year.modelcost-ai.com/?lang=en#business)

Model · Harness · Subscription plan

Only one condition changes at a time. Options are sorted by cost per accepted task, lowest first. Costs include failed attempts, abandoned work and retries. A task counts as a first-attempt success only if it passes acceptance checks on the first try. Only recorded results within the same group are compared. Switching options does not guarantee the same results.

- [Import ModelCost acceptance records](docs/delivery-boards.md) · `--delivery-boards`
- [Review weekly and monthly usage and costs](docs/period-report.md) · `scripts/period-report.mjs`
- [ModelCost Stats · 600 (207 + 393)](docs/feature-report.md) · `scripts/feature-report.py`
- [OpenCost Stats 0.5.0 · pool-v1](docs/pool-report.md) · `scripts/pool-report.py`

Generate weekly reports, monthly reports and usage forecasts from a local usage and cost report. Your file stays on your device.

### [Community rankings based on real tasks](https://year.modelcost-ai.com/?lang=en#community)

Each option needs at least 20 tasks from 5 or more sources in the same month, all of the same type and subject to the same acceptance criteria. No single source may account for more than 35% of tasks. Only verified community summaries are shown. Only public summaries are shown here. To see where you stand, select “Compare with others”.

**Compare with others** · Once at least 20 initial requests have been classified, you can opt to upload just 3 aggregate figures, covering the number of categories, the share of high-complexity requests and the sample size. Category names, individual tasks and chats are never sent. An initial request is included in the comparison only if both its category and complexity are identified.

### Cost per accepted task · Optional

[Import ModelCost acceptance records](docs/modelcost-outcomes.md) · `--outcomes`

Use the guide to export complete cost and acceptance records from ModelCost before running this command. Within each group, divide total spending, including failures, abandoned tasks and retries, by the number of accepted tasks. With no accepted tasks, only spending is shown. Interpret results for models with fewer than 10 tasks cautiously.

```sh
node cli.mjs --out my-year/with-outcomes --outcomes ../ModelCost/.local/outcomes.json
```

### How you describe tasks

Local summaries cover up to 168 fields, including the 12 core fields. The first-prompt profile shows up to 10 dimensions, depending on the available evidence. A prompt can count toward several dimensions. Each percentage uses only requests that could be assessed for that dimension.

Provide materials or examples · Break work into steps or set an order · Define acceptance criteria · Limit the scope of changes · Require confirmation or restrict actions · Specify the delivery format · Ask for source checks · Compare options or weigh trade-offs · Request multiple revisions · Allow independent decisions

[Locally aggregated fields](src/request-stats.py) · Export local metrics · `modelcost-local-2026.json`

### [2026 annual comparison](worker/peers.md) · Anonymous comparison

Participation in the ModelCost annual comparison is voluntary and separate from the public annual leaderboard. Choose the figures locally, preview them and confirm the upload on the website. We never send chats, files, account details, exact costs or dates.

- Required · Active days · Models used · Usage share of your top model · Usage share of your busiest day
- Optional · Input cache hit rate · Your average unit price + Output share + Pricing coverage (≥ 90%) · Share of opening prompts with acceptance criteria + Opening prompts sampled (≥ 10)

**Compare with others → Preview comparison data → Confirm upload and compare**

Each metric needs at least 10 other entries. Average prices are compared only among entries with at least 90% pricing coverage and the same output share range. Each percentage shows the share of other entries with a lower value than yours, rounded to the nearest 10 percentage points. Volunteers don’t represent all users. Higher or lower doesn’t mean better or worse.

Join to see where you stand in your group. You can update or withdraw your entry in this browser. Clearing site data deletes the credentials you need to manage it.

Save comparison file · `modelcost-compare-2026.json` · [Manage my comparison entry](https://year.modelcost-ai.com/?lang=en#peers)

## ModelCost and VBTI

Explore a fictional redacted task on the homepage to see how sharing a task for cost comparison differs from a private journal. Opening the examples, switching categories and saving a journal submit nothing.

[ModelCost Stats](https://github.com/Han-1413141/ModelCost/blob/main/modelcost-stats/i18n/README.en.md) 0.5.0 uses `task-features/1.3`. Of its 600 fields, 207 can use evidence available at request time. The standalone tool also handles execution, cost and acceptance data. Token Year sends up to 8,192 UTF-16 code units of the first recognizable request of 2026 per Codex main conversation to Python through a local pipe after filtering. It retains hit and eligible counts for 12 Boolean features, conversation and truncation counts and version details. Features can overlap and cannot establish success. The report still works if Python is missing or parsing fails. `--no-text` skips this step.

The [MIT-licensed](public/opencost.LICENSE.txt) subset in `src/modelcost_stats/` runs locally. The site build excludes Python and personal stats. For real comparisons, choose tasks with similar scope and acceptance criteria and review the evidence, costs and sharing options in ModelCost.

Local [VBTI rules](https://github.com/Han-1413141/ModelCost/blob/main/docs/vbti.md) use available signals about agents, turns, depth and tools. For the full assessment, visit [VBTI](https://modelcost-ai.com/vbti/test/?lang=en).

For private feedback, select one day and review the journal before export. It contains the date, time zone and aggregate Codex activity metrics. Verified task categories are optional and off by default. Conversations, paths, accounts, session IDs, token counts and amounts are excluded. Validate the JSON locally with `journal-prepare` in the [ModelCost client](https://github.com/Han-1413141/ModelCost/blob/main/docs/i18n/README.en.md#contribute). Submit separately only after confirming the preview and storage scope. This workflow is independent of the leaderboard.

## Share a card or join the leaderboard

The HTML embeds scripts and images and blocks network data requests. Sharing is optional.

**Cards.** Open sharing from the cover or final stop. Choose the moonlit train or one of 14 AI companions. The default companion follows your leading model when available. Choosing another character says nothing about your usage. Cards show an abbreviated annual total, active days and a locally generated QR code linking only to the Token Year homepage. A recognized model or family, active nights and a relative heatmap are opt-in. Review the preview, copy the image to paste into WeChat or save a 1200 × 1600 PNG. Nothing is sent automatically. Portraits have separate noncommercial terms below.

**Leaderboard.** Open it from the report cover. The report passes only candidate aggregates to the new window for review. If popups are blocked, choose `token-year-2026.entry.json` on the site. The browser reads it locally. Only confirmation submits your selection to the API.

The default selection includes exact annual tokens, your top single model and its tokens, active days and any recorded Codex main-turn minutes. Minutes include waits and count parallel turns separately. Only public model names or recognizable families appear. Deselect model and activity to share only the total. Updates remember your choices. Dates, chats, phrases, prices, task analysis and ModelCost features stay off the board.

The board ranks voluntary entries by annual tokens. By default, the board shows your alias and exact annual total. The host handles network traffic and the application stores no IP addresses. One entry per person and billing accuracy cannot be verified. Use the same browser to update or withdraw. Clearing site data can lose your management credential. See the [leaderboard guide](worker/README.md).

### [Show GitHub on the leaderboard](worker/identity.md) · Optional

You’re anonymous by default. Once you confirm, anyone can see your GitHub username and leaderboard data. You can hide your username at any time.

Show GitHub on the leaderboard → Sign in to ModelCost → Check again after signing in → Confirm public display of my GitHub username

**Hide GitHub on the leaderboard** · Hiding your username keeps the entry on the board. Updating the entry clears your username until you confirm again.

## Development

```sh
npm test
npm run dev
npm run build
```

Open `http://127.0.0.1:4326/`. Local development runs the Worker's SQL in memory with SQLite and resets on restart. `npm run demo` generates a fixed fictional example. The build validates Cloudflare Build Output and bundles the public site and Worker without deploying.

For [self-hosting](worker/README.md), set `reportHost` in `public/site.js` to your hostname alone and configure D1 and the rate-limit namespace in `cloudflare.config.ts`. Defaults are `modelcost-token-year` for the Worker and `modelcost-year-2026` for D1. Apply `migrations/0001.sql` through `0009.sql` in order, skipping applied migrations. Build, then publish with `cf deploy --prebuilt`. A new hostname also requires regenerating reports and sharing cards. Existing HTML and PNG files retain the old destination.

## Credits and licenses

The code and original AI-generated landscapes use the [MIT license](LICENSE). Third-party assets retain their own terms.

- Classic portraits come from [ZipZipPipe’s AI series](https://www.pixiv.net/artworks/148186519) and [follow-up](https://www.pixiv.net/artworks/150718881). 上善无形 designed the whale character and [甶丶](https://github.com/lmy414/ai-girl-stickers/issues/35) created the MiMo rabbit. Preserve attribution and sources. Noncommercial use only. See [portrait terms](public/portraits.LICENSE.txt) for individual permissions, transparent sources, background removal and conversion. The MIT license does not cover this collection.
- VBTI ranking and character artwork by [OpenCost contributors](https://github.com/Han-1413141/ModelCost/tree/6cbcbd219098df8e6e33e016e0a159a131f15448/shared) under [MIT](public/opencost.LICENSE.txt).
- [qrcode-generator 2.0.4](https://github.com/kazuhikoarase/qrcode-generator) supplies `dist/qrcode.js` as `public/qrcode.js` under [MIT](public/qrcode.LICENSE.txt).
- [Lobe Icons](https://github.com/lobehub/lobe-icons) under [MIT](public/icons.LICENSE.txt). Trademarks belong to their respective owners.
