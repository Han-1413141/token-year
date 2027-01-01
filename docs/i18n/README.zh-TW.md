# Token Year · 繁體中文

<details>
<summary>🌐 選擇語言 (39)</summary>

[简体中文](README.zh-CN.md) · **繁體中文** · [English](README.en.md) · [Español](README.es.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [Français](README.fr.md) · [বাংলা](README.bn.md) · [Português](README.pt.md) · [Русский](README.ru.md) · [Bahasa Indonesia](README.id.md) · [اردو](README.ur.md) · [Deutsch](README.de.md) · [日本語](README.ja.md) · [ਪੰਜਾਬੀ](README.pa.md) · [मराठी](README.mr.md) · [తెలుగు](README.te.md) · [Türkçe](README.tr.md) · [தமிழ்](README.ta.md) · [Tiếng Việt](README.vi.md) · [한국어](README.ko.md) · [Italiano](README.it.md) · [فارسی](README.fa.md) · [Kiswahili](README.sw.md) · [ગુજરાતી](README.gu.md) · [ไทย](README.th.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Bahasa Melayu](README.ms.md) · [Filipino](README.fil.md) · [Nederlands](README.nl.md) · [עברית](README.he.md) · [Hausa](README.ha.md) · [ಕನ್ನಡ](README.kn.md) · [മലയാളം](README.ml.md) · [አማርኛ](README.am.md) · [Română](README.ro.md) · [မြန်မာ](README.my.md) · [नेपाली](README.ne.md)

</details>

[官方網站](https://year.modelcost-ai.com/?lang=zh-TW) · [原始碼](https://github.com/Han-1413141/token-year) · [完整指南 · zh-CN](../../README.zh-CN.md) · [授權條款 · MIT](../../LICENSE)

Token Year 根據本機儲存的 AI 對話紀錄，產生一份互動式的 2026 年度報告。

找出用量最高的一天，逐小時查看用量變化，看看自己最常用哪些模型。

## 快速入門

請在存有對話紀錄的電腦上安裝 Git、Node.js 24 和 npm。若要分析首次提問，還需要 Python 3.11 或更新版本。

安裝相依套件時需要連上網路。安裝完成後即可離線產生報告，無須登入。

```sh
git clone https://github.com/Han-1413141/token-year.git
cd token-year
npm ci
npm start
```

用 Chrome 或 Edge 開啟 `my-year/token-year-2026.html`。在熱度圖上選取一天，即可查看每小時的用量。

再次執行時，請改用新的輸出目錄。下列指令會略過訊息內容分析，仍會讀取對話事件來統計 Token。

```sh
node cli.mjs --out ./my-year/second --no-text
```

## 統計範圍

總量包含有紀錄的輸入、輸出和快取用量，也計入背景工作的用量。已刪除的紀錄和只存放在雲端的對話可能造成漏計。

依 API 價格估算的費用可能與實際帳單有差異。

## 隱私權

HTML 和完整的 JSON 請留在本機。若決定加入排行榜，請先核對資料，僅提交 `my-year/token-year-2026.entry.json` 中的彙總資訊。

## 可複製給本機 AI 助理的提示詞

請選用能讓檔案內容和終端機輸出留在本機的助理。如果助理會將這些內容傳至雲端，請自行執行指令。

```text
請依照 https://github.com/Han-1413141/token-year 的指南，在本機產生我的 2026 年 Token Year 報告。
檢查相依套件，離線掃描支援的本機對話，並開啟 HTML。
告訴我 Token 總量、用量最高的一天、用量最多的模型，以及哪些紀錄未能納入統計。
請勿對外傳送我的資料，也不要替我加入排行榜。
```

## 相關專案

[ModelCost](https://modelcost-ai.com/?lang=zh-TW) · [原始碼](https://github.com/Han-1413141/ModelCost)
