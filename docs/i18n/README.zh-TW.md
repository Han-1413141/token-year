# Token Year · 和 AI 走過的日夜

<details>
<summary>🌐 選擇語言 (39)</summary>

[简体中文](README.zh-CN.md) · **繁體中文** · [English](README.en.md) · [Español](README.es.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [Français](README.fr.md) · [বাংলা](README.bn.md) · [Português](README.pt.md) · [Русский](README.ru.md) · [Bahasa Indonesia](README.id.md) · [اردو](README.ur.md) · [Deutsch](README.de.md) · [日本語](README.ja.md) · [ਪੰਜਾਬੀ](README.pa.md) · [मराठी](README.mr.md) · [తెలుగు](README.te.md) · [Türkçe](README.tr.md) · [தமிழ்](README.ta.md) · [Tiếng Việt](README.vi.md) · [한국어](README.ko.md) · [Italiano](README.it.md) · [فارسی](README.fa.md) · [Kiswahili](README.sw.md) · [ગુજરાતી](README.gu.md) · [ไทย](README.th.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Bahasa Melayu](README.ms.md) · [Filipino](README.fil.md) · [Nederlands](README.nl.md) · [עברית](README.he.md) · [Hausa](README.ha.md) · [ಕನ್ನಡ](README.kn.md) · [മലയാളം](README.ml.md) · [አማርኛ](README.am.md) · [Română](README.ro.md) · [မြန်မာ](README.my.md) · [नेपाली](README.ne.md)

</details>

[開啟年度報告網站](https://year.modelcost-ai.com/?lang=zh-TW) · [ModelCost 官網](https://modelcost-ai.com/?lang=zh-TW) · [ModelCost 原始碼](https://github.com/Han-1413141/ModelCost/blob/main/docs/i18n/README.zh-TW.md)

從電腦裡留下的記錄，產生一本可以離線翻閱的 2026 年度 Token 報告。看看你最晚幾點給 AI 發過訊息，哪天用量最高，最常用的模型陪你走過了多少天。

![年度列車](../../public/art/cover.webp)

網站和離線年報提供 39 種語言和地區版本，預設跟隨瀏覽器。點選右上角的語言選單即可切換，也可在網址末尾加上 `?lang=zh`、`?lang=en` 或 `?lang=ja`。切換語言不需要重新掃描，自己填寫的手記保留原文。

<details>
<summary>快速入門</summary>

請在存有對話紀錄的電腦上安裝 Git、Node.js 24 和 npm。若要分析首次提問，還需要 Python 3.11 或更新版本。

安裝相依套件時需要連上網路。安裝完成後即可離線產生報告，無須登入。

```sh
git clone https://github.com/Han-1413141/token-year.git
cd token-year
npm ci
npm start
```

用 Chrome 或 Edge 開啟 `my-year/token-year-2026.html`。在熱度圖上選取一天，即可查看每小時的用量。

同一次掃描也會產生獨立的費用年報 `my-year/cost-year-2026.html`。

再次執行時，請改用新的輸出目錄。下列指令會略過訊息內容分析，仍會讀取對話事件來統計 Token。

```sh
node cli.mjs --out ./my-year/second --no-text
```

### 統計範圍

總量包含有紀錄的輸入、輸出和快取用量，也計入背景工作的用量。已刪除的紀錄和只存放在雲端的對話可能造成漏計。

依 API 價格估算的費用可能與實際帳單有差異。

### 排行榜

參加排行榜時，可選擇 `my-year/token-year-2026.entry.json`，預覽並確認要公開的彙總資料。

### 給 AI 助理的提示詞

```text
請依照 https://github.com/Han-1413141/token-year 的指南，在本機產生我的 2026 年 Token Year 報告。
檢查相依套件，離線掃描支援的本機對話，並開啟 token-year-2026.html。
告訴我 Token 總量、用量最高的一天、用量最多的模型，以及哪些紀錄未能納入統計。
請在同一次掃描中產生用量年報 token-year-2026.html 和費用年報 cost-year-2026.html，並在回覆中提供兩個可點選的本機檔案連結。
是否參加排行榜由我自己決定。
```

</details>

## 產生自己的報告

在電腦上開啟[年報產生頁面](https://year.modelcost-ai.com/?lang=zh-TW#generate)，按「複製邀請文案」即可複製邀請文字和這個連結。也可以從手機把連結傳給自己，在保有使用紀錄的電腦上產生報告。

在有對話記錄的電腦上下載或複製 [Token Year 存放庫](https://github.com/Han-1413141/token-year)，進入專案目錄。準備 Node.js 24 和 npm。要檢視 ModelCost 首問統計，還需在本機安裝 Python 3.11 或更高版本，只用標準函式庫。安裝 npm 相依套件時需要連上網路。產生時從本機原位置讀取記錄檔，不登入服務，不傳送報告。

```sh
npm ci
npm start
```

按兩下 `my-year/token-year-2026.html`，用 Chrome 或 Edge 檢視。按左右鍵或點選底部站點切換章節。點選用量數字顯示完整整數，選中熱度圖後可用方向鍵逐格檢視。點選有用量的日期或按 Enter 開啟明細，移動滑鼠或用左右鍵檢視小時用量。封面和最後一站都能開啟「微信分享」。

| `my-year/` 裡的檔案 | 內容 |
| --- | --- |
| `token-year-2026.html` | 可獨立開啟的互動式用量年報 · 選用 (`--outcomes`) · 總支出 · 每項通過驗收的任務成本 |
| `cost-year-2026.html` | 年度費用估算 · AgentRates · 選用 (`--outcomes`) · 總支出 · 每項通過驗收的任務成本 |
| `token-year-2026.json` | 完整統計與私人手記 |
| `token-year-2026.entry.json` | 僅包含可自願上榜的全年用量、模型和使用時間彙總 |

**模型使用歷程** · Token 年報 + 年度費用報告

模型　/　首次使用　/　最後使用　/　有紀錄的天數　/　Token 用量　/　預估費用

有使用紀錄的日期會以醒目方式標示，時間以產生報告時的本機時區為準。

為防止覆蓋原有報告，再次產生時請換一個輸出目錄。

```sh
node cli.mjs --out ./my-year/second --no-text
node cli.mjs --home /path/to/profile --out ./my-year/another
```

`--home` 指向已有使用者目錄。預設使用當前系統使用者目錄和 Codex 的 `CODEX_HOME` 設定。`--no-text` 跳過字頻、短句、按首條發言分類及相關日記統計，產生用量仍需從對話檔案中解析事件。

### 把這段提示詞傳給 AI 助理

> 請用 https://github.com/Han-1413141/token-year 生成我的 2026 年 Token 和費用年報。按 README 準備 Node.js 24 和可選的 Python 3.11+，運行 node cli.mjs，彙總所有可用 AI 工具的會話和歸檔，去重後保存兩份 HTML、統計 JSON 和 token-year-2026.entry.json。幫我回顧總用量、模型使用歷程、記錄到的套餐、最忙一天的任務和主力模型、昨日高峰，以及我本人最晚發消息的日期、時刻和當時在做什麼。助手轉交和定時任務單列。結合上下文，用 --memories 和新目錄補充簡短的任務手記。再看看常用語、首問特徵、思考強度和 VBTI，按 AgentRates 公開價格估算人民幣費用。打開兩份年報，給我 token-year-2026.html 和 cost-year-2026.html 的本地鏈接。是否上榜由我自己決定。

### 每個人的手記怎麼產生

直接執行 `npm start` 即可。程式主要用本機的中英文關鍵詞表識別發言裡的任務和細節，其他語言的識別範圍有限，能找到多個時刻時會產生可展開的時間線。只保留預設的主題、細節詞和時刻，不會把整段對話拼進手記。自動歸納會標出來源，關鍵詞有可能誤判。

- **發言**只記錄直接輸入。如果最後一句是「繼續」之類的簡短追問，會在同一個工具、同一段對話裡向前找最近 12 小時的線索。跨過零點時可回看到前一晚 18 點。有時刻卻沒有可核實的主題，就只顯示時刻。
- **峰值**先按用量找到最高日，再從這一天各工具中能歸類的本人訊息裡選出最常談的兩個主題。每條只歸入一個主題。提及次數不能用來分攤 Token。
- **幕後**單列助理交接或定時觸發的工作。有明確時間才顯示。只有分時用量時仍可查用量月曆。
- 上述文字分析支援 Codex、Claude Code、WorkBuddy、DSH、OpenCode、MiMo Code 和 SClaw。僅儲存用量的工具可以參與總量、日曆和峰值統計。手記也可以進一步補充細節。

### 補充經過核實的故事（可選）

先產生一次報告，核對完整 JSON 中的 `activity.latestMessage`、`activity.background`、`peak` 和 `dates[peak]`。對照原記錄，用下面的格式儲存去識別化摘要。只填有記錄的部分，至少填一則。這裡用虛構的故事說明格式。

```json
{
  "latest": {
    "date": "2026-03-08", "minute": 85, "client": "codex",
    "title": "一列停不準的小火車",
    "summary": "旅途地圖只差最後幾像素。調整了站牌的座標，小火車終於停在了燈下。",
    "steps": [["01:12", "把動畫放慢，找出列車開始偏離的位置。"], ["01:25", "改用站牌中心定位，重新試跑。"]]
  },
  "background": {
    "date": "2026-04-06", "minute": 167, "client": "dsh", "kind": "relay",
    "title": "最後一批老照片",
    "summary": "兩個助理交接了整理相簿的工作。模糊不清的時間戳留待確認。",
    "steps": [["02:47", "第二個助理接過了相簿清單。"]]
  },
  "peak": {
    "date": "2026-08-15", "total": 2000000,
    "title": "整理舊相簿的週六",
    "summary": "先挑出重複照片，再對照車票給相機校時。",
    "steps": [["10:00", "合併幾批重複的照片。"], ["15:10", "給相簿選好封面。"]],
    "groups": [["照片整理", 1200000], ["相簿頁面", 500000]]
  }
}
```

在專案目錄執行下面的指令。

```sh
node cli.mjs --memories .local/story.memories.json --out my-year/with-notes
```

請將檔案路徑換成實際位置，原來使用的 `--home`、`--extra` 等參數也一同帶上。日期、分鐘、工具、背景事件型別或高峰日總量與重新掃描的記錄不符時會停止，避免把故事配錯。`--no-text` 與 `--memories` 不能同時使用。

- `minute` 是從本機自然日零點起的分鐘數。`latest` 只寫本人直接輸入。`background` 只寫「幕後」，`kind` 取自報告的 `relay`（任務交接）或 `schedule`（定時觸發）。舊版標有 `relayed` 的手記需要核對新記錄、移除該欄位並重新歸類。兩類時間線都不能晚於記錄時刻。凌晨五點前的記錄可用 `前晚 22:40` 等形式補上前一晚 18:00 以後的背景。
- 標題最多 24 字，摘要最多 110 字。可選 `steps` 按時間先後寫 1 至 4 條，每條最多 124 字。高峰日有時間線時可加 `groups`，最多列 3 組互不重疊的任務用量，組名不能重複，每個最多 20 字。先按響應去重，再把同一天的子任務沿父執行緒歸回主對話。歸屬不明的部分不要分攤。程式驗證欄位和合計上限，不替作者驗證事實。
- 手記會隨完整 HTML 與 JSON 儲存。微信分享圖、上榜檔案和 VBTI 單日日記不含手記。

## 能讀哪些工具

本專案透過 [Tokscale](https://github.com/junhoyeo/tokscale) 4.30.0 的離線模式讀取其用戶端列表，包含 Claude Code、OpenCode、DeepSeek Harness、Cursor、Gemini CLI、Copilot、Antigravity、Qwen、Kimi、Trae、WorkBuddy 等。取各工具的日彙總和小時彙總，按同日比對，兩份不累加。Synthetic 是從其他用戶端識別的渠道，不單列相加。Codex 和 SClaw 走單獨的本機解析器。

- Codex 同時檢視 sessions、archived_sessions、壓縮封存及遷移的日期目錄。優先用逐響應記錄，按響應 ID 去重。同一對話已存在逐響應記錄時，忽略舊版快照。只有舊格式的對話回退到 token_count，跨版本混合、記錄檔缺損或沒有 ID 時可能少計或重複。
- 統計對話裡可見的輸入、輸出和快取等用量，已經包含在總數中的推理或快取不再累加。背景任務和子代理也會產生記錄。這裡顯示的是工具報告的用量，不能直接換算成帳單。
- 雲端記錄、未快取的 Cursor 記錄、未儲存用量的工具及被清理的檔案可能缺失。首次讀取大型歷史記錄需要一些時間，請等指令完成。其他工具可用下方格式補充。

### 補充其他 Harness

每條記錄提供帶時區的時間、工具、模型和已經算好的 Token 總量，不需要正文。請只補充自動掃描沒有覆蓋的記錄，匯入檔案與自動掃描之間不做推測性去重。

若要估算費用，請附上 `tokens`。各項用量不得重複，合計須等於 `total`，省略的項目視為 0。只有總量的紀錄仍計入用量，但不計價。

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

```sh
node cli.mjs --extra usage.json --out my-year/combined
node cli.mjs --extra usage.json --extra-only --out my-year/import
```

## 數字怎麼讀

1 兆按 1 萬億計算，等於 1,000 B。1 B 是 10 億，1 M 是 100 萬，1 K 是 1,000。排名以未四捨五入的整數為準。

- **日期**按本機時區計算。全年固定為 2026 年，昨日指產生當天的前一日。22 點到次日凌晨 5 點之間有記錄算一個夜晚。跨過零點的兩部分歸併到同一晚，按開始的日期歸屬年份。晨間記錄只進入所屬年份的用量。
- **同行**按模型 Token 量排序。廠商由模型名稱歸類，首尾版本據記錄日期顯示。同一天僅有按日記錄時，不推斷精確先後。套餐按工具分別統計，以紀錄中可辨識的套餐標籤為準。天數代表觀察到該記錄的日期數，多種套餐同一天可能重合。點選「檢視套餐」可按標籤檢視各自的首尾日期與版本。模型切換時會改變星座軌跡，部分廠商和版本共用背景或立繪。
- **漢字**僅在本機彙總 Codex、Claude Code、OpenCode、MiMo Code、WorkBuddy、SClaw、DSH 可識別的使用者訊息，儘量排除工具內容、系統注入及代理訊息。貼上材料或沒有標記的自動訊息可能影響結果。字頻只保留出現最多的一個字及次數。對於不超過 1,000 字元的可識別訊息，還會統計重複出現的 2–18 字純漢字短句。同一句在每條訊息內只計一次，僅將最高頻短句和次數留在私人年報裡。使用 `--no-text` 可略過這項統計。
- **工作手記**按每個 Codex 主執行緒第一條可識別發言的關鍵詞歸類，描述方向，不作為已完成任務數。思考強度、計劃或任務等協作模式按有明確標記的主執行緒輪次統計。只有找到顯式標記時才顯示相應檔位。工具呼叫和已標明的子代理活動單列。
- **最晚發言**按本機時間把 05:00 到次日 04:59 排成一天，展示實際傳送日期，同一分鐘取較近的一天。只比較 2026 年有傳送時刻的直接輸入。凌晨發言天數按 00:00 至 04:59 的自然日去重。只有同一輪 Codex 的型號明確且一致，才寫出該輪型號。沒有可用發言或指定 `--no-text` 時跳過這一頁，絕不用用量時間代替發言時間。
- **幕後**單列能核對的助理交接、定時任務中最晚的一次。先檢查主對話、來源欄位和自動化標記。Codex 的非互動式 exec、子代理、無介面任務等不算個人發言。針對一些用戶端把接收的指令也標成 user 的情況，先在記憶體中索引 Codex 向其他工具傳送任務的指令，再核對接收工具、可用的對話標識、先後時間（10 分鐘內）和訊息內容。短句需匹配傳送參數，較長的訊息按正規化後的完整內容核對。按接收時間逐條配對，避免把下一次相同的本人發言也算成交接。只標有 RPC 編號不能判定來源。記錄檔或標記缺失、很短的轉交內容、使用其他指令碼時可能漏判。用量仍歸入相應的自然日。工作記錄只表明有任務交接或觸發，不代表任務已完成。
- **用量最高的一天**按自然日合計，跨工具合併同名模型。日均只計算有用量的日期。並列最高先展示較早的日期或小時。點選「看看其他高峰日」可檢視用量最高的五天。每個有用量的日期都可從全年熱度圖進入明細，檢視模型、工具和當天在全年排第幾。小時合計與日彙總一致才畫分時圖，只有型號明細覆蓋了整個小時的用量才顯示該小時的主要型號。具體時刻和每日精確用量留在本機報告和完整 JSON，不寫入上榜檔案、微信圖片或二維碼。主動勾選「全年熱度圖」後，微信圖片會顯示每天的相對用量。
- **AI 夥伴**從右上方進入經典立繪圖鑑，共有 14 個模型系列。同行頁和圖鑑使用同一份透明立繪。DeepSeek 固定展示藍白長裙、右側鯨尾的經典形象。未識別的模型保留用量。

## 人民幣等值

兩份報告都使用 [AgentRates](https://rates.modelcost-ai.com/) (`agentrates@0.3.0`, `2026-12-28.20`) 的離線價目表，依已記錄的用量明細及 API 標準基本費率估算。寫入快取採短期費率。費用年報按月、日、模型、工具與費用項目彙整。所有已記錄的用量都計入全年總量，費用只彙整有計價依據的部分。彙整紀錄無法還原每次請求的條件，因此不套用長上下文、分時或加速費率。估算不另加工具回傳的金額或訂閱費，實際支出以帳單為準。

[人民幣匯率中間價](https://www1.xinhuanet.com/fortune/20261231/84274289c8bb42bdbfc99fe53ad90667/c.html) · 2026-12-31 · 1 USD = 6.6988 CNY

主數字只含已計價部分。明細裡的全年試算以這部分的平均價為預設值，使用者可更改綜合單價。未計價部分的模型和快取比例可能不同。以上只供估算 API 等值，實際支出看帳單。

## 性價比與使用習慣

### 相同用量下的牌價排行 · 僅限本機

依照已計價的輸入、快取讀寫和輸出比例，比較每百萬 Token 的人民幣牌價。快取寫入採用各家業者預設的短期費率。價格不代表回答品質。

**我的使用習慣** · 活躍天數 · 用過的模型數 · 主力模型的用量占比 · 用量最高那天的占比

**下次可以試試** · 把會重複使用的長篇資料放在提問開頭，每次不同的要求放在最後。下次再看看快取命中率有什麼變化。挑幾項同類任務交給兩個模型，採用相同的驗收標準，記下重試次數和總成本。

### [任務類別與複雜度](https://year.modelcost-ai.com/?lang=zh-TW#tasks)

每個 Codex 主要對話都依你當年在該對話中的第一次提問分類。事前複雜度依任務類別、分析深度、步驟、驗證需求、篇幅和程式碼估算。分類規則對中文和英文的涵蓋較完整。

**任務類別** · 程式設計 · 寫作 · 研究 · 資料 · 數學 · 翻譯 · 規劃 · 創作 · 支援 · 操作 · 資訊查詢 · 其他

**首次提問的複雜度** · 低 · 中 · 高 · 未分類

按對話彙整的用量和牌價只包含能對應到主要對話的紀錄。後續可能換話題，使用多個模型的對話可能出現在多列。追問和要求重做反映使用需求。

**[任務執行](https://year.modelcost-ai.com/?lang=zh-TW#execution)** · 每回合耗時中位數 · 工具呼叫 · 工具明確回報的錯誤 · 子代理回合 · 切換至此模型的次數

資料來自 Codex 記錄的執行事件。耗時可能包含等待時間，回合結束不代表任務已通過驗收。空白表示紀錄不足。 只統計你在 Codex 主要對話中傳送的後續訊息。一則訊息可以有多個意圖。要求查核或表示確認，都不代表任務已通過驗收。

### [同類任務比較](https://year.modelcost-ai.com/?lang=zh-TW#business)

模型 · Harness · 訂閱方案

每次只變更一項條件，依每件驗收通過任務的成本由低到高排列。成本包含失敗、放棄和重試的費用。只有第一次嘗試就通過驗收，才算首次通過。 僅比較同一群組內已記錄的結果，無法保證改用其他方案後也有相同成效。

- [匯入 ModelCost 驗收紀錄](../delivery-boards.md) · `--delivery-boards`
- [按週和月回顧用量與費用](../period-report.md) · `scripts/period-report.mjs`
- [ModelCost Stats · 600 (207 + 393)](../feature-report.md) · `scripts/feature-report.py`
- [OpenCost Stats 0.5.0 · pool-v1](../pool-report.md) · `scripts/pool-report.py`

使用本機的用量與費用報告產生週報、月報及用量預測。檔案不會上傳。

### [社群實測排行榜](https://year.modelcost-ai.com/?lang=zh-TW#community)

每個方案僅採計同一月份、同類型且驗收條件相同的任務。每個方案至少須有 20 項任務、5 個來源，單一來源占比不得超過 35%。僅顯示已查證的社群彙整資料。 這裡僅顯示公開的彙整資料。想知道自己的相對位置，請選擇「和其他人比較」。

**和其他人比較** · 至少有 20 個已完成判定的首次提問時，你可以選擇只上傳 3 項彙整數據，包括類別數、高複雜度占比和樣本數。各類別名稱、具體任務和對話內容都不會傳送。 首次提問的類別和複雜度都能判定，才會納入比較。

### 每項通過驗收的任務成本 · 選用

[匯入 ModelCost 驗收紀錄](../modelcost-outcomes.md) · `--outcomes`

僅比較同一組的任務。總支出包含失敗和重試的費用，除以通過驗收的任務數，即為每項成本。少於 10 項時請謹慎解讀。

```sh
node cli.mjs --out my-year/with-outcomes --outcomes ../ModelCost/.local/outcomes.json
```

### 你如何交代任務

本機最多彙整 168 個欄位，包含 12 個基本欄位和其餘可判斷的延伸欄位。首問分析涵蓋 10 個面向，缺乏依據的面向不顯示。計算比例時只採計有依據的紀錄，同一則首問可以符合多個面向。

提供資料或範例 · 拆解步驟或指定順序 · 明訂驗收條件 · 限定修改範圍 · 要求先確認或限制操作 · 指定交付格式 · 要求查核來源 · 比較方案或權衡利弊 · 要求多次修改 · 允許自行決定

[在本機彙整的欄位](../../src/request-stats.py) · 匯出本機指標 · `modelcost-local-2026.json`

### [2026 年度比較](../../worker/peers.md) · 匿名比較

你可自由選擇是否參加 ModelCost 年度比較，這項活動與公開年度排行榜分開進行。先在本機選擇彙總數字並預覽，到網站確認後才上傳，不會傳送對話、檔案、帳號、確切費用或日期。

- 必選 · 活躍天數 · 用過的模型數 · 主力模型的用量占比 · 用量最高那天的占比
- 選用 · 輸入快取命中率 · 你的平均單價 + 輸出占比 + 計價涵蓋率 (≥ 90%) · 明訂驗收條件的首次提問比例 + 首次提問樣本 (≥ 10)

**和其他人比較 → 預覽比較資料 → 確認上傳並比較**

每項指標至少需要 10 筆其他紀錄。平均單價只比較計價涵蓋率達 90% 以上且輸出占比落在相同區間的紀錄。以下比例顯示其他參與紀錄中，該項數值低於你的比率，以 10 個百分點為單位四捨五入。自願參與的樣本無法代表所有使用者，數值高低也不代表好壞。

參加後即可查看自己在同組中的位置。你可在此瀏覽器更新或撤回紀錄。清除網站資料會一併刪除管理這筆紀錄所需的憑證。

儲存比較檔案 · `modelcost-compare-2026.json` · [管理比較紀錄](https://year.modelcost-ai.com/?lang=zh-TW#peers)

## ModelCost 與 VBTI

首頁點「什麼是去識別化摘要？」即可試用一張虛構工作卡。在「怎樣用 ModelCost 比較成本？」中檢視工作貢獻與私人日記的區別。開啟這兩頁、切換類別或儲存日記都不提交資料。

年報採用了 [ModelCost Stats](https://github.com/Han-1413141/ModelCost/blob/main/modelcost-stats/i18n/README.zh-TW.md) 0.5.0 的本機提取程式碼，欄位版本為 `task-features/1.3`。600 個欄位中，207 個只使用請求發起時可得的證據。單任務版本還能讀取執行、費用、驗收等記錄。年報按 Codex 主對話彙總首問，每段取當年最早可辨認的發言，沿用本專案的清洗規則，至多取前 8,192 個 UTF-16 碼元。透過本機管道交給 Python，年報儲存 12 個布林特徵的命中和可判斷數量、對話數、截短數與版本資訊。這些特徵可同時出現，不能據此判斷交付成功。缺 Python 或解析失敗時仍會產生基礎年報。使用 `--no-text` 就會跳過該步驟。

原始碼中的 `src/modelcost_stats/` 僅包含本機計算相依套件，遵循 [OpenCost contributors 的 MIT 授權](../../public/opencost.LICENSE.txt)，網頁建置不包含 Python 原始碼和本機統計。用真實業務比較費用時，請另行選取工作內容與驗收標準相近的任務，在 ModelCost 用戶端核對貢獻欄位、費用依據和分享範圍。

本機採用 [ModelCost 的 VBTI 規則](https://github.com/Han-1413141/ModelCost/blob/main/docs/vbti.md)，使用有證據支援的代理、輪次、深度和工具指標，不能替代完整測評。可以直接到 [VBTI 頁面](https://modelcost-ai.com/vbti/test/?lang=zh-TW) 體驗測評，或檢視 [ModelCost 首頁](https://modelcost-ai.com/?lang=zh-TW)的成本比較與去識別化摘要。

需要把資料用於自己的 VBTI 回饋時，在年報裡選一天，預覽、匯出 ModelCost 私人日記。只帶當天的 Codex 彙總計量。可自行勾選少量已核對的任務類別。預設不帶任務，不傳對話、路徑、帳號、對話標識、用量或金額。匯出檔案包含日期、時區和計量。

將匯出的 JSON 交給 [ModelCost 官方用戶端](https://github.com/Han-1413141/ModelCost/blob/main/docs/i18n/README.zh-TW.md#contribute)，按頁面提示用 `journal-prepare` 本機驗證。只有本人確認預覽和儲存範圍後才可另行提交。此流程獨立於排行榜。

## 公開與分享

- 年報 HTML 內嵌圖片和指令碼，禁用網路資料請求。微信分享有「月夜列車卡」和「AI 夥伴卡」。夥伴卡優先選用最常用模型對應的經典立繪，也能在 14 位夥伴間切換。角色可獨立選擇，不代表使用過該模型。立繪有獨立的署名與非商業使用條件，詳見下方素材說明。
- 卡片預設展示縮寫後的全年總量、活躍天數和邀請二維碼。公開型號或可識別的系列、活躍夜晚、熱度圖都要自行勾選。分享前請檢查預覽。用「複製圖片」寫入系統剪貼簿，在微信聊天視窗貼上，或用「儲存 PNG」匯出 1200 × 1600 的圖片。程式不會自動發給好友。
- 邀請二維碼由本機產生，只編碼年度報告網站首頁的 HTTPS 地址。掃碼人可以檢視產生說明、在自己的電腦上產生報告。二維碼不含分享者的統計、檔案位置、帳號、日記或排行榜憑證。
- 按兩下年報，在封面點「直接上榜」。年報只把三類彙總傳給新開啟的排行榜頁面預覽，點「確認上傳並上榜」才會向介面提交。頁面同時提供「年度排行榜」入口，支援更新和撤回。瀏覽器攔截彈窗時，可在排行榜中選擇同目錄的 `token-year-2026.entry.json`。檔案在瀏覽器內解析，伺服器只接收確認後的欄位。
- 預設展示全年 Token 總量、Token 最多的單個型號及其用量、全年活躍天數。有明確記錄時附帶 Codex 主回合累計執行分鐘數，含等待，並行回合分別計時。沒有對應記錄就跳過。模型名僅從公開清單中選擇，其他名稱只顯示可識別的系列。可取消模型、使用時間兩項的勾選，只傳總量。更新時沿用上次公開的範圍。具體日期、聊天、常用語、費用、任務分析、ModelCost 收集欄位不進入排行榜。
- 排行榜預設匿名，資料由本人填報，按全年 Token 總量排名。使用同一瀏覽器更新或撤回，清除站點資料後會失去管理憑證。詳細說明見 [排行榜說明](../../worker/README.md)。
- 預設公開隨機代號和精確總量。網路請求仍需由託管方處理，應用不保留 IP。排名只反映自願提交的記錄，無法保證一人一條或驗證帳單。

### [在排行榜上顯示 GitHub](../../worker/identity.md) · 選用

預設為匿名。確認後，所有人都能看到你的 GitHub 使用者名稱和榜上資料。你可以隨時取消顯示。

在排行榜上顯示 GitHub → 登入 ModelCost → 登入後重新檢查 → 確認公開 GitHub 使用者名稱

**隱藏排行榜上的 GitHub** · 隱藏使用者名稱後，紀錄仍會留在排行榜上。更新上榜資料後需要重新確認署名。

## 本機開發

```sh
npm test
npm run dev
npm run build
```

開發頁預設在 `http://127.0.0.1:4326/`。本機版用記憶體 SQLite 執行 Worker 的同一份 SQL，重啟清空。`npm run demo` 只產生固定的虛構範例。建置指令驗證 Cloudflare Build Output 並打包含公開頁面和排行榜服務的產物，不會部署。自託管詳見[部署說明](../../worker/README.md)。預設 Worker 名為 `modelcost-token-year`，D1 名為 `modelcost-year-2026`。請設定 `cloudflare.config.ts` 中的資料庫和速率限制命名空間。更換年報網域名稱只需修改 `public/site.js` 裡的 `reportHost`，填入完整主機名，不帶通訊協定、路徑或參數。二維碼、年報跳轉與 Cloudflare 自訂網域名稱共用這個設定。改動後重新建置網站、產生本機年報，並重新匯出分享圖。已儲存的 HTML 和 PNG 仍會指向原網域名稱。初始化 D1 後按編號執行 `migrations/0001.sql` 到 `0006.sql`，舊庫僅補未應用的遷移。Cloudflare CLI 使用 `cf deploy --prebuilt` 釋出。

## 素材與授權

程式碼和原創風景插畫使用 [MIT](../../LICENSE)。風景由 AI 產生。第三方素材保留原授權。

- 經典立繪出自 [ZipZipPipe《AI 娘化》](https://www.pixiv.net/artworks/148186519) 和[續作](https://www.pixiv.net/artworks/150718881)，鯨魚娘原型由上善无形設計，MiMo 兔娘來自[甶丶](https://github.com/lmy414/ai-girl-stickers/issues/35)。保留來源與署名，非商業使用。各圖的授權範圍、生圖去底及轉碼說明和上游透明版來源見[立繪說明](../../public/portraits.LICENSE.txt)，請勿將整套角色按 MIT 分發。
- 本機 VBTI 排序與角色圖集來自 [OpenCost contributors](https://github.com/Han-1413141/ModelCost/tree/6cbcbd219098df8e6e33e016e0a159a131f15448/shared)，見 [MIT 聲明](../../public/opencost.LICENSE.txt)。
- 二維碼使用 [qrcode-generator 2.0.4](https://github.com/kazuhikoarase/qrcode-generator)。`public/qrcode.js` 是該版本的 `dist/qrcode.js`，見 [MIT 聲明](../../public/qrcode.LICENSE.txt)。
- 圖示選自 [Lobe Icons](https://github.com/lobehub/lobe-icons)，見 [MIT 聲明](../../public/icons.LICENSE.txt)。品牌名稱及商標歸各自權利人所有。
