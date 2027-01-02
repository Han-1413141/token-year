# Token Year 2026 leaderboard

[English guide](../README.md) · [简体中文](../README.zh-CN.md) · [日本語](../README.ja.md)

The Worker serves `/api/board`. `GET /api/community?year=2026` reads only the verified public aggregate snapshot at ModelCost. It never forwards a visitor's login, personal report, or query parameters. A valid empty snapshot is distinct from an upstream failure. The endpoint uses a fixed official upstream even on self-hosted installations. The website and API share an origin. Entries are voluntary and self-reported. The board cannot verify bills or enforce one entry per person.

The [comparison service](peers.md) uses its own credential and table. No individual rows are published. Only a contributor can read their relative position, after ten other comparable submissions exist for that metric. Clearing browser storage loses the ability to update or withdraw that entry.

The default display name is anonymous. For [optional GitHub attribution](identity.md) on the official domains, bind the same D1 database as `YEAR_DB` on the ModelCost Worker. Serve `/api/year-identity` there using `modelCostIdentity(request, env, getSession)`, where `getSession` reads the existing ModelCost session server-side. This adapter is separate from the year Worker. A self-hosted installation uses anonymous names. Login alone does not publish a username. Changing a board entry removes its attribution.

## Private research submissions

The [research preview](../public/research/index.html) shows grouped statistics and optional redacted task summaries. Report generation and preview do not submit data. Each included task or main session has its own summary, even if several have identical text. Local drafts use fixed Chinese phrases and never copy messages, commands, paths, identifiers, reports or log excerpts. Drafts can describe the goal, constraints, later requests, tool order, failures and corrections. They distinguish the last operation’s result from delivery, independent acceptance and follow-up.

Users can edit, remove or add summaries in their own language and remove individual work items. Selections under **Add an outcome** become part of the summary in Chinese as the user’s own account of acceptance and use. They do not supply independent evidence or change the counts for costs or outcomes. If any summaries remain, the user reviews them and checks one box covering all text before confirming submission. Removing every summary sends statistics alone, including any grouped combination counts.

Keep the entire submission private. Automated checks can miss sensitive details or indirect identifiers. Restrict access to the archive tables, legacy tables and usage view. Keep request bodies out of logs. The research endpoint is independent of public entries, GitHub names and peer comparisons. The local archive `modelcost-summary.local.jsonl` is for the contributor’s device only. The generator creates no submission file below 10 records and includes only grouped statistics if all summaries together would exceed the submission limit.

- `POST /api/research` saves a new submission under a fresh random UUID v4. Send uncompressed, compact UTF-8 JSON up to 8 MiB (8,388,608 bytes) including all summaries and work items. Without the top-level `briefs` array, the JSON must fit within 256 KiB (262,144 bytes).
- `GET /api/research` returns a private receipt with `saved`, `groups` and `tasks`. The receipt never includes the text or individual records.

The browser stores a random credential for each distinct SHA-256 fingerprint of the final compact JSON. Fingerprints stay on the device. The browser tracks a pending submission separately from the last confirmed one. After a lost response, it can check the pending receipt and recover the last successful receipt if the new submission was not saved. Retrying an earlier submission reuses its credential even after a different submission. Both requests send the credential in the `Authorization` header as `Bearer <UUID>`. The server stores a digest of the credential and uses a separate credential-bound check value to verify retries.

If a response is lost, retry with the same UUID and byte-for-byte identical compact JSON. The API returns HTTP 200 with the original receipt and stores no duplicate. Sending a different valid payload with the same UUID returns HTTP 409 with code `CONFLICT` and leaves the original submission intact.

The upgraded client can still check a legacy receipt before its first successful new submission. Older submissions have no local content fingerprint, so the first submission through the new client gets a fresh UUID even if the content matches an older submission.

Legacy v1 summaries have 600 fixed columns. Version 2 has 789, including counts for task subtypes, code structure, recognized public APIs, execution, delivery and cost comparisons. Public model codes may appear as bucket counts. Each document has `version`, `basis` and `groups`.

Only v2 permits the optional array `group.links` within a group. Each entry is `[pairIndex, binA, binB, count]`. The first three integers index one of [16 predefined pairs](../docs/research.md#同一任务中哪些情况一起出现) and its two bins, starting at zero. The generator pairs cost, process and outcome measures on the device only when both values are recorded for the same task. Each group has at least 10 records. The 256 KiB statistics budget determines how many groups fit in a submission. Within a group, a combination needs at least 5 records and its count is rounded down to a multiple of 5. The array contains no task IDs, itemized charges or links to individual summaries. Older v2 files without this field remain valid. Combination counts are part of the 256 KiB statistics limit.

Only v2 permits the optional top-level `briefs` array. A single entry looks like `{"group":0,"text":"A reviewer accepted the import fix after the failed test was rerun."}`. The zero-based index selects a group. There is no task identifier or individual metric row.

Each summary has a single line of plain `text` containing 12–900 Unicode code points. The optional `units` array holds 1–64 entries of the form `[role, action, text]`. Each work item uses a recognized role and action and 4–300 Unicode code points of plain text. Both levels must pass the [shared text checks](../public/brief-privacy.js). Omit empty arrays. Work items and tool calls never increase the task count, costs or acceptance totals. See the [schema](../public/research-schema.js) and [research guide](../docs/research.md#data-sources-and-limits).

Count repeated descriptions separately. The exact number of retained summaries is visible to the recipient. Because group counts round down, each group can have up to `tasks + 4` summaries. The task count in the receipt is the sum of the rounded group counts.

### Private storage and migration

Apply [0009.sql](../migrations/0009.sql) **before deploying the new Worker**, after all earlier migrations. This adds two archive tables, the `research_usage` view and a trigger that stops in-flight legacy inserts from reusing an archived credential. It leaves earlier data in place, without copying, rewriting or compressing old submissions. Once the new Worker handles uploads, use only builds that support the archive tables. Rolling back to a legacy writer can hide new receipts.

**New submissions.** After validating the uncompressed request, the Worker losslessly compresses the entire compact JSON with gzip. It saves the archive and any continuation blocks in one transaction.

- `research_archives` holds `digest`, `group_count`, `task_count`, the original byte length `payload_bytes`, a retry check value `proof` and the first 512 KiB or less of the gzip stream in `payload` (BLOB).
- If the compressed stream exceeds 512 KiB, `research_archive_parts` stores the remaining blocks as BLOBs in `payload`. Match `digest` and append these blocks to the first one in ascending `part` order, starting at 1. Decompress the concatenated stream once. Check its uncompressed length against `payload_bytes` before parsing the UTF-8 JSON.
- `proof` binds the exact request bytes to the submission credential. The Worker uses it only to check retries. The browser’s local content fingerprint stays on the device. Even a change in JSON field order changes the bytes checked for new archives.

**Earlier submissions.** The Worker reads `research_contributions` and `research_brief_parts` for legacy receipts and retries. Small submissions have the complete JSON in `research_contributions.payload`. For split submissions, read the base document and concatenate the `briefs` arrays by matching `digest` and sorting by `part` from 0. Keep the original order and duplicates. Legacy split records preserve the content but omit the original position of the top-level `briefs` key. Moving just that key therefore yields the same receipt for those records.

**Usage.** The read-only `research_usage` view reports `records` and `payload_bytes` across new and legacy submissions. Bytes refer to original JSON sizes before compression. The Worker ignores the legacy `research_capacity` counter. Check actual storage and CPU use with synthetic submissions on your host.

## Run locally

From the repository root with Node.js 24 and npm installed, run the following commands.

```sh
npm ci
node --test test/board.test.js
npm run dev
```

Open `http://127.0.0.1:4326/`. Tests run the migrations and SQL in memory using SQLite and a D1 batch adapter. The development server also uses in-memory SQLite. Restarting it clears the local board. Neither step needs a production database.

## Deploy to Cloudflare

1. Use a Cloudflare account with access to the target domain and D1. Authenticate the `cf` CLI for that account. In [public/site.js](../public/site.js), set `reportHost` to a hostname you control, without a scheme, path or query. The project default is `year.modelcost-ai.com`. This one value sets the custom domain, the report's HTTPS destination and the invitation QR code.
2. Review [cloudflare.config.ts](../cloudflare.config.ts). The default Worker is `modelcost-token-year`. Create or select the D1 database `modelcost-year-2026` or set your own name, keeping the `DB` binding. Choose a rate-limit namespace for this service. Deploy the `LIMITER` configuration and Worker together so the budget matches the request weights below.
3. On a new database, execute [0001.sql](../migrations/0001.sql), [0002.sql](../migrations/0002.sql), [0003.sql](../migrations/0003.sql), [0004.sql](../migrations/0004.sql), [0005.sql](../migrations/0005.sql), [0006.sql](../migrations/0006.sql), [0007.sql](../migrations/0007.sql), [0008.sql](../migrations/0008.sql) and [0009.sql](../migrations/0009.sql) in that order. Apply 0006 only once. You can use the D1 console for the selected database. For an existing board, apply only missing migrations. Confirm the [archive tables and usage view](#private-storage-and-migration) exist before deploying the Worker. Changing the database name alone does not copy existing data.
4. Review hosting logs and retention settings separately. Then test and build from the project root. The build validates Cloudflare Build Output and bundles the Worker and public assets. Only the last command publishes the build.

```sh
npm test
npm run build
cf deploy --prebuilt
```

Check `https://<your-host>/api/board?year=2026` for a JSON response with `count`, `leaders` and `me`. After a hostname change, rebuild and deploy the site, regenerate offline reports and export new cards. Existing HTML files and PNGs still point to the previous hostname. Browser credentials belong to the original site.

## Request limits and freshness

For `/api/research`, the optional limiter tracks each research credential and operation separately at each Cloudflare location. Requests from other contributors do not consume that credential’s allowance.

For the public leaderboard, the optional [Cloudflare rate limiter](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/) gives each operation its own 1,800 units per 60 seconds at each location. Visitors at the same location share that operation's allowance. The Worker sends only a fixed operation key and its weight (`delta`) to the limiter. A busy public board cannot use the withdrawal allowance.

| Operation | Units per request | Approximate requests per minute per location |
| --- | ---: | ---: |
| Public GET | 1 | 1,800 |
| GET with a credential | 3 | 600 |
| POST | 10 | 180 |
| DELETE | 5 | 360 |

Counts update asynchronously. These thresholds can be exceeded and do not guarantee database throughput. A rejected request returns HTTP 429 with `Retry-After: 60`. Local preview runs without a limiter. For weighted limits in local Wrangler, use version 4.157.0 or newer. Older adapters that ignore `delta` still check the operation key but count one unit per request.

Each response uses a fresh [D1 batch](https://developers.cloudflare.com/d1/worker-api/d1-database/#batch). A write and its resulting board share a transaction. The Worker never caches a previous response or shares a pending read across requests. Personal ranking uses up to 31 entries ordered by digest to choose which side to count first. All ranks and percentages are exact. A skewed sample or a large group of tied scores can still require work proportional to the board size.

## What leaves the report

Opening the leaderboard from a local report sends only the candidate fields below to the designated HTTPS window using `postMessage`. They stay out of the URL. The page checks the sending window and local-file origin, validates the data and shows a preview. If a popup is blocked, select or drop `token-year-2026.entry.json` on the leaderboard. The browser reads it locally and rejects full reports and malformed entries. Only confirmation submits the selected fields to the API.

The browser creates and stores a random UUID v4 when the user confirms a submission. It sends the credential as `Authorization: Bearer <UUID>`. Anyone with the credential can change or remove the entry. Clearing site data can permanently remove that access. Keep the credential private.

D1 stores the SHA-256 digest of the credential, the annual total and any selected model and activity fields. Public results include an alias derived from the digest, the exact total, rank and any selected fields. Exact numbers can identify someone who is known to other participants. The application does not log requests or store IPs. The host still processes network traffic.

## HTTP API

These limits and examples apply to the public leaderboard. The [research endpoint](#private-research-submissions) has separate rules.

| Request | Result |
| --- | --- |
| `GET /api/board?year=2026` | Entry count, top 50 and the caller's rank. `me` is `null` without a matching credential. |
| `POST /api/board` | Create or replace the entry for this credential. Send UTF-8 `application/json` up to 256 bytes. |
| `DELETE /api/board?year=2026` | Withdraw the entry. Send no request body. |

Both writes require a matching `Origin` and a valid credential. They return the updated board. GET accepts anonymous requests and checks `Origin` when present. Language parameters belong on the website URL only.

A minimal entry shares only the annual total.

```json
{"year":2026,"total":123456}
```

A report can also supply model and activity details.

```json
{"year":2026,"total":123456,"model":"GPT","modelName":"gpt-5.2","modelTotal":65432,"activeDays":51,"codexMinutes":7221}
```

- `year` must equal `2026`. `total` must be a positive safe integer written in decimal. Duplicate keys, decimals, exponents and unknown fields are rejected.
- `model` is an approved family. Optional `modelName` must belong to that family in the [public catalog](../public/entry.js). Optional `modelTotal` counts the single top model's tokens, from 1 through `total`. Both fields require `model`. The report excludes custom endpoints and private aliases.
- `activeDays` counts local calendar days with usage, from 1 to 365. `codexMinutes` requires `activeDays` and counts whole minutes after summing recorded durations of completed Codex main turns. Tool waits count. Parallel turns can overlap. Subagents are excluded. If no full minute is recorded, omit this field. It does not measure time spent at the keyboard.
- The browser remembers the two sharing choices. Updating an entry clears any omitted optional fields from both public and personal results. Older submissions with only a total or a total and family still work.

Only `total` determines rank. Ties share a rank, as in 1, 2, 2, 4. The personal `percentile` equals 100 times the number of strictly lower totals divided by the number of other entries. It is `null` for a lone participant.
