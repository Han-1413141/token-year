# Token Year · Your 2026 with AI

<details>
<summary>🌐 Languages (39)</summary>

[简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · **English** · [Español](README.es.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [Français](README.fr.md) · [বাংলা](README.bn.md) · [Português](README.pt.md) · [Русский](README.ru.md) · [Bahasa Indonesia](README.id.md) · [اردو](README.ur.md) · [Deutsch](README.de.md) · [日本語](README.ja.md) · [ਪੰਜਾਬੀ](README.pa.md) · [मराठी](README.mr.md) · [తెలుగు](README.te.md) · [Türkçe](README.tr.md) · [தமிழ்](README.ta.md) · [Tiếng Việt](README.vi.md) · [한국어](README.ko.md) · [Italiano](README.it.md) · [فارسی](README.fa.md) · [Kiswahili](README.sw.md) · [ગુજરાતી](README.gu.md) · [ไทย](README.th.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Bahasa Melayu](README.ms.md) · [Filipino](README.fil.md) · [Nederlands](README.nl.md) · [עברית](README.he.md) · [Hausa](README.ha.md) · [ಕನ್ನಡ](README.kn.md) · [മലയാളം](README.ml.md) · [አማርኛ](README.am.md) · [Română](README.ro.md) · [မြန်မာ](README.my.md) · [नेपाली](README.ne.md)

</details>

[Open Token Year](https://year.modelcost-ai.com/?lang=en) · [ModelCost](https://modelcost-ai.com/?lang=en) · [ModelCost on GitHub](https://github.com/Han-1413141/ModelCost/blob/main/docs/i18n/README.en.md)

How late did you stay up talking to AI? Which day used the most tokens, and which model did you keep coming back to? Token Year turns the session history on your computer into a 2026 report you can read offline.

![A train under the moon](../../public/art/cover.webp)

The website and offline report pick a language from your browser preferences. Choose from 39 languages and regional variants in the upper right or add `?lang=en`, `?lang=zh` or `?lang=ja` to the URL. Switching languages requires no new scan. Your own notes stay in the language you wrote them in.

<details>
<summary>Quick start</summary>

Use the computer where your sessions are stored. Install Git, Node.js 24 and npm. Optional analysis of first requests requires Python 3.11 or later.

Installing dependencies requires internet access. You can then generate the report offline without signing in.

```sh
git clone https://github.com/Han-1413141/token-year.git
cd token-year
npm ci
npm start
```

Open `my-year/token-year-2026.html` in Chrome or Edge. Select a day on the heatmap to explore individual hours.

Each scan also creates a separate cost report at `my-year/cost-year-2026.html`.

For a second run, choose a new output directory. This example skips message analysis while still reading session events to count tokens.

```sh
node cli.mjs --out ./my-year/second --no-text
```

### What gets counted

Totals include recorded input, output and cache usage, including background work. Deleted files and cloud-only sessions can leave gaps.

An estimated API cost may differ from your bill.

### Privacy

Keep both HTML files and full JSON private. If you choose to join the leaderboard, review and submit only `my-year/token-year-2026.entry.json`.

### Prompt for a local AI assistant

Use an assistant that keeps file contents and terminal output on your computer. Otherwise, run the commands yourself.

```text
Follow the guide at https://github.com/Han-1413141/token-year to generate my 2026 Token Year report locally.
Check dependencies, scan supported local sessions offline and open token-year-2026.html.
Summarize total tokens, my busiest day, top model and gaps in coverage.
Do not send my data anywhere or join the leaderboard.
Generate token-year-2026.html and cost-year-2026.html in the same scan. Give me clickable local links to both reports without uploading anything.
```

</details>

## Generate your report

On the computer that holds your session history, download or clone [Token Year](https://github.com/Han-1413141/token-year). Open the project directory in a terminal. Use Node.js 24 and npm. Optional first-request analysis uses Python 3.11+ with the standard library. Installing dependencies needs internet access. Generation reads local logs in place, works offline and requires no sign-in.

```sh
npm ci
npm start
```

Open `my-year/token-year-2026.html` in Chrome or Edge. Use the arrow keys or the stops along the bottom to move between chapters. Click a token count for the exact number. Focus the heatmap and use the arrow keys to move between dates. Click an active day or press Enter to see details, then point at the chart or use the left and right arrows to explore individual hours.

Keep all four files on your computer and out of public repositories.

| File in `my-year/` | Contents |
| --- | --- |
| `token-year-2026.html` | Self-contained interactive usage report |
| `cost-year-2026.html` | Annual cost estimate · AgentRates |
| `token-year-2026.json` | Full statistics and private notes |
| `token-year-2026.entry.json` | Only the annual, model and activity totals eligible for the optional leaderboard |

**Model usage history** · Annual Token report + Annual cost report

Models　/　First used　/　Last used　/　Days with records　/　Token usage　/　Estimated cost

Highlighted dates show when the model was used. Times are shown in the local time zone in effect when the report was generated.

Choose a fresh output directory for each run. The CLI protects existing reports from overwrites.

```sh
node cli.mjs --out ./my-year/second --no-text
node cli.mjs --home /path/to/profile --out ./my-year/another
```

By default the scanner uses your home directory and honors `CODEX_HOME` for Codex. Use `--home` to select an existing profile. Use `--no-text` to skip message analysis, including character counts, phrases, first-request categories and related journal metrics. Counting tokens still requires parsing session events.

### Copy this prompt into a local AI assistant

Use an assistant that can keep private data on your computer. If it sends file contents or terminal output to a cloud service, run the commands above yourself.

> Generate my 2026 Token Year report on this computer using https://github.com/Han-1413141/token-year. Review the code and dependencies, check Node.js 24 and optional Python 3.11+, then follow the README. Scan all supported local AI tools offline, including compressed and archived sessions, and deduplicate where possible. Generate token-year-2026.html, cost-year-2026.html, the full JSON and token-year-2026.entry.json in a single scan. Use the timestamps and tools to verify the message I sent latest at night and the main tasks on my highest-usage day. For short follow-ups, look back only in the same conversation. Exclude handoffs, scheduled runs and background continuations from my own messages. If you can verify details, use --memories and a fresh output directory to describe the tasks and turning points in your own words. Keep handoffs and scheduled runs in the background section. Open token-year-2026.html in English. Summarize annual tokens, the date, time and task of that message, the busiest day with its leading model and peak hours, yesterday’s peak, the top model and data coverage. Estimate the API equivalent in CNY by model, input, cache and output. Include pricing coverage and the price date. Analyze phrases, first requests, task summaries, reasoning effort, collaboration modes and VBTI locally. Skip anything without evidence. Never send logs, conversations, reports or personal information elsewhere. Do not enter me on the leaderboard. Give me clickable local links to the final usage and cost reports without uploading anything.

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
- Notes stay in the full HTML and JSON. Leave out quotes, paths, names, accounts and credentials. Cards, leaderboard entries and one-day VBTI journals omit notes.

## Reading the numbers

1 trillion equals 1,000 B. B, M and K mean billion, million and thousand. Rankings use exact integers.

- **Dates** follow your computer's time zone. The report covers 2026. Yesterday is the day before generation. Activity from 22:00 through 04:59 counts as one night assigned to its starting date. Token totals follow calendar dates across year boundaries.
- **Models** are sorted by token count. Names determine provider families. First and last versions follow recorded dates, with no ordering inferred within a day from daily records alone. Codex plans come from log labels. Days with multiple labels can overlap. Open the plan details for dates and versions. The constellation changes by model, and some models share artwork. The gallery in the upper right covers 14 families, including the classic DeepSeek portrait in a blue and white dress with a whale tail on the right. Unrecognized models still count.
- **Text** analysis uses recognizable user messages from the seven clients above. Filters try to exclude tools, injected instructions and agents. Pasted material and unmarked automation may slip through. The private report retains the most frequent Han character and recurring Han-only phrase with their counts. Phrases span 2–18 characters in messages up to 1,000 characters and count once per message. Names or sensitive details can survive filtering. Use `--no-text` to skip this.
- **Tasks** are inferred from the first recognizable message in each Codex main thread. Categories describe intent. Reasoning effort and collaboration modes require explicit main-turn markers. Tool calls and marked subagents are counted separately.
- **Late-night messages** are ordered from 05:00 through 04:59 the next morning, with ties going to the more recent date. Only direct, timestamped messages sent in 2026 qualify. The report shows the actual date and counts distinct calendar dates with messages from 00:00 to 04:59. A Codex model appears only when evidence agrees within the turn. With no matching message or with `--no-text`, the page is skipped. Usage timestamps never stand in for messages.
- **Background work** shows the latest identifiable handoff or scheduled trigger. The scanner checks thread, origin and automation markers, excluding noninteractive Codex exec, headless runs and subagents from direct input. Some tools mark incoming instructions as user messages. The scanner pairs outgoing Codex instructions with received messages in memory using client, available session IDs, order, a ten-minute window and matching arguments for short messages or normalized full text for longer ones. Each match is used once. RPC IDs alone are insufficient. Short handoffs, missing logs and other scripts can evade detection. A trigger shows that work started, with no guarantee of completion.
- **Peak days** combine the same model across tools. Averages use active days only. Earlier days or hours win ties. Explore the top five days or choose any active date on the heatmap to see its rank, models and tools. Hourly charts require the hours to sum to the day. An hourly leader requires full model coverage for that hour. Exact daily totals and times stay in the private report and full JSON. Optional card heatmaps show relative activity.

## Estimated API value in CNY

Both reports use the offline [AgentRates](https://rates.modelcost-ai.com/) (`agentrates@0.3.0`, `2026-12-28.20`) catalog and recorded usage components to estimate costs at standard base API list prices. Cache writes use the short-term rate. The cost report groups estimates by month, day, model, tool and charge type. Usage with missing evidence or an unclear billing route is listed separately. Aggregates cannot establish individual request conditions, so long-context, time-of-day and accelerated rates are excluded. The estimate does not include tool-reported amounts or subscription payments. Check your bill for actual charges.

[USD/CNY midpoint](https://www1.xinhuanet.com/fortune/20261231/84274289c8bb42bdbfc99fe53ad90667/c.html) · 2026-12-31 · 1 USD = 6.6988 CNY

The main figure covers priced usage only. The full-year calculator starts with its average rate, which you can edit. Unpriced usage may have a different model or cache mix.

## ModelCost and VBTI

Explore a fictional redacted task on the homepage to see how sharing a task for cost comparison differs from a private journal. Opening the examples, switching categories and saving a journal submit nothing.

[ModelCost Stats](https://github.com/Han-1413141/ModelCost/blob/main/modelcost-stats/i18n/README.en.md) 0.5.0 uses `task-features/1.3`. Of its 600 fields, 207 can use evidence available at request time. The standalone tool also handles execution, cost and acceptance data. Token Year sends up to 8,192 UTF-16 code units of the first recognizable request of 2026 per Codex main conversation to Python through a local pipe after filtering. It retains only hit and eligible counts for 12 Boolean features, conversation and truncation counts and version details. Features can overlap and cannot establish success. The report still works if Python is missing or parsing fails. `--no-text` skips this step.

The [MIT-licensed](../../public/opencost.LICENSE.txt) subset in `src/modelcost_stats/` runs locally. The site build excludes Python and personal stats. For real comparisons, choose tasks with similar scope and acceptance criteria and review the evidence, costs and sharing options in ModelCost.

Local [VBTI rules](https://github.com/Han-1413141/ModelCost/blob/main/docs/vbti.md) use available signals about agents, turns, depth and tools. For the full assessment, visit [VBTI](https://modelcost-ai.com/vbti/test/?lang=en).

For private feedback, select one day and review the journal before export. It contains the date, time zone and aggregate Codex activity metrics. Verified task categories are optional and off by default. Conversations, paths, accounts, session IDs, token counts and amounts are excluded. Validate the JSON locally with `journal-prepare` in the [ModelCost client](https://github.com/Han-1413141/ModelCost/blob/main/docs/i18n/README.en.md#contribute). Submit separately only after confirming the preview and storage scope. Keep receipts and credentials private. This workflow is independent of the leaderboard.

## Share a card or join the leaderboard

The HTML embeds scripts and images and blocks network data requests. Sharing is optional.

**Cards.** Open sharing from the cover or final stop. Choose the moonlit train or one of 14 AI companions. The default companion follows your leading model when available. Choosing another character says nothing about your usage. Cards show an abbreviated annual total, active days and a locally generated QR code linking only to the Token Year homepage. A recognized model or family, active nights and a relative heatmap are opt-in. Review the preview, copy the image to paste into WeChat or save a 1200 × 1600 PNG. Nothing is sent automatically. Portraits have separate noncommercial terms below.

**Leaderboard.** Open it from the report cover. The report passes only candidate aggregates to the new window for review. If popups are blocked, choose `token-year-2026.entry.json` on the site. The browser reads it locally. Only confirmation submits your selection to the API.

The default selection includes exact annual tokens, your top single model and its tokens, active days and any recorded Codex main-turn minutes. Minutes include waits and count parallel turns separately. Only public model names or recognizable families appear. Deselect model and activity to share only the total. Updates remember your choices. Dates, chats, phrases, prices, task analysis, ModelCost features and accounts stay off the board.

The board ranks voluntary entries by annual tokens. A public alias and exact totals can make you recognizable. The host handles network traffic and the application stores no IP addresses. One entry per person and billing accuracy cannot be verified. Use the same browser to update or withdraw. Clearing site data can lose your management credential. See the [leaderboard guide](../../worker/README.md).

## Development

```sh
npm test
npm run dev
npm run build
```

Open `http://127.0.0.1:4326/`. Local development runs the Worker's SQL in memory with SQLite and resets on restart. `npm run demo` generates a fixed fictional example. The build validates Cloudflare Build Output and bundles the public site and Worker without deploying.

For [self-hosting](../../worker/README.md), set `reportHost` in `public/site.js` to your hostname alone and configure D1 and the rate-limit namespace in `cloudflare.config.ts`. Defaults are `modelcost-token-year` for the Worker and `modelcost-year-2026` for D1. Apply `migrations/0001.sql` through `0003.sql` in order, skipping applied migrations. Build, then publish with `cf deploy --prebuilt`. A new hostname also requires regenerating reports and sharing cards. Existing HTML and PNG files retain the old destination.

## Credits and licenses

The code and original AI-generated landscapes use the [MIT license](../../LICENSE). Third-party assets retain their own terms.

- Classic portraits come from [ZipZipPipe’s AI series](https://www.pixiv.net/artworks/148186519) and [follow-up](https://www.pixiv.net/artworks/150718881). 上善无形 designed the whale character and [甶丶](https://github.com/lmy414/ai-girl-stickers/issues/35) created the MiMo rabbit. Preserve attribution and sources. Noncommercial use only. See [portrait terms](../../public/portraits.LICENSE.txt) for individual permissions, transparent sources, background removal and conversion. The MIT license does not cover this collection.
- VBTI ranking and character artwork by [OpenCost contributors](https://github.com/Han-1413141/ModelCost/tree/6cbcbd219098df8e6e33e016e0a159a131f15448/shared) under [MIT](../../public/opencost.LICENSE.txt).
- [qrcode-generator 2.0.4](https://github.com/kazuhikoarase/qrcode-generator) supplies `dist/qrcode.js` as `public/qrcode.js` under [MIT](../../public/qrcode.LICENSE.txt).
- [Lobe Icons](https://github.com/lobehub/lobe-icons) under [MIT](../../public/icons.LICENSE.txt). Trademarks belong to their respective owners.
