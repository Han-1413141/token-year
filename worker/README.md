# Token Year 2026 leaderboard

[English guide](../README.md) · [简体中文](../README.zh-CN.md) · [日本語](../README.ja.md)

The Worker serves `/api/board`. `GET /api/community?year=2026` reads only the verified public aggregate snapshot at ModelCost. It never forwards a visitor's login, personal report, or query parameters. A valid empty snapshot is distinct from an upstream failure. The endpoint uses a fixed official upstream even on self-hosted installations. The website and API share an origin. Entries are voluntary and self-reported. The board cannot verify bills or enforce one entry per person.

The [comparison service](peers.md) uses its own credential and table. No individual rows are published. Only a contributor can read their relative position, after ten other comparable submissions exist for that metric. Clearing browser storage loses the ability to update or withdraw that entry.

The [research preview](../public/research/index.html) uses a separate, private aggregate table. Generating a report and opening its browser preview do not submit a contribution. After a user confirms, `POST /api/research` replaces that browser's previous summary. Legacy summaries have 600 fixed columns. Version 2 includes additional bucket counts for task types, code structure, recognized public APIs, execution, delivery and cost comparisons. Recognized public model codes may also appear as bucket counts. No custom model labels, text or per-task rows are accepted. `GET` returns a private receipt with counts. `DELETE` withdraws the submission. Each operation uses a separate random withdrawal key sent in the Authorization header. Store only its digest on the server. Clearing browser storage can prevent withdrawal. Keep this endpoint and its data separate from the public leaderboard.

The default display name is anonymous. For [optional GitHub attribution](identity.md) on the official domains, bind the same D1 database as `YEAR_DB` on the ModelCost Worker. Serve `/api/year-identity` there using `modelCostIdentity(request, env, getSession)`, where `getSession` reads the existing ModelCost session server-side. This adapter is separate from the year Worker. A self-hosted installation uses anonymous names. Login alone does not publish a username. Changing a board entry removes its attribution.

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
3. On a new database, execute [0001.sql](../migrations/0001.sql), [0002.sql](../migrations/0002.sql), [0003.sql](../migrations/0003.sql), [0004.sql](../migrations/0004.sql), [0005.sql](../migrations/0005.sql), [0006.sql](../migrations/0006.sql) and [0007.sql](../migrations/0007.sql) in that order. Apply 0006 only once. You can use the D1 console for the selected database. For an existing board, apply only missing migrations. The later migrations preserve entries and leave new fields empty. Changing the database name alone does not copy existing data.
4. Review hosting logs and retention settings separately. Then test and build from the project root. The build validates Cloudflare Build Output and bundles the Worker and public assets. Only the last command publishes the build.

```sh
npm test
npm run build
cf deploy --prebuilt
```

Check `https://<your-host>/api/board?year=2026` for a JSON response with `count`, `leaders` and `me`. After a hostname change, rebuild and deploy the site, regenerate offline reports and export new cards. Existing HTML files and PNGs still point to the previous hostname. Browser credentials belong to the original site.

## Request limits and freshness

The optional [Cloudflare rate limiter](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/) gives each operation its own 1,800 units per 60 seconds at each location. Visitors at the same location share that operation's allowance. The Worker sends only a fixed operation key and its weight (`delta`) to the limiter. A busy public board cannot use the withdrawal allowance.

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
