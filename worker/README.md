# Token Year 2026 leaderboard

[English guide](../README.md) · [简体中文](../README.zh-CN.md) · [日本語](../README.ja.md)

The Worker serves `/api/board`. The website and API share an origin. Entries are voluntary and self-reported. The board cannot verify bills or enforce one entry per person.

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
2. Review [cloudflare.config.ts](../cloudflare.config.ts). The default Worker is `modelcost-token-year`. Create or select the D1 database `modelcost-year-2026` or set your own name, keeping the `DB` binding. Choose a rate-limit namespace for this service. The optional `LIMITER` groups requests by method at each Cloudflare location, with a default of 180 requests per 60 seconds per method. Requests share the allowance. The key contains no IP address.
3. On a new database, execute [0001.sql](../migrations/0001.sql), [0002.sql](../migrations/0002.sql) and [0003.sql](../migrations/0003.sql) in that order. You can use the D1 console for the selected database. For an existing board, apply only missing migrations. The later migrations preserve entries and leave new fields empty. Changing the database name alone does not copy existing data.
4. Review hosting logs and retention settings separately. Then test and build from the project root. The build validates Cloudflare Build Output and bundles the Worker and public assets. Only the last command publishes the build.

```sh
npm test
npm run build
cf deploy --prebuilt
```

Check `https://<your-host>/api/board?year=2026` for a JSON response with `count`, `leaders` and `me`. After a hostname change, rebuild and deploy the site, regenerate offline reports and export new cards. Existing HTML files and PNGs still point to the previous hostname. Browser credentials belong to the original site.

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
