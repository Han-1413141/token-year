# Token Year · 日本語

<details>
<summary>🌐 言語の選択 (39)</summary>

[简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [Español](README.es.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [Français](README.fr.md) · [বাংলা](README.bn.md) · [Português](README.pt.md) · [Русский](README.ru.md) · [Bahasa Indonesia](README.id.md) · [اردو](README.ur.md) · [Deutsch](README.de.md) · **日本語** · [ਪੰਜਾਬੀ](README.pa.md) · [मराठी](README.mr.md) · [తెలుగు](README.te.md) · [Türkçe](README.tr.md) · [தமிழ்](README.ta.md) · [Tiếng Việt](README.vi.md) · [한국어](README.ko.md) · [Italiano](README.it.md) · [فارسی](README.fa.md) · [Kiswahili](README.sw.md) · [ગુજરાતી](README.gu.md) · [ไทย](README.th.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Bahasa Melayu](README.ms.md) · [Filipino](README.fil.md) · [Nederlands](README.nl.md) · [עברית](README.he.md) · [Hausa](README.ha.md) · [ಕನ್ನಡ](README.kn.md) · [മലയാളം](README.ml.md) · [አማርኛ](README.am.md) · [Română](README.ro.md) · [မြန်မာ](README.my.md) · [नेपाली](README.ne.md)

</details>

[公式サイト](https://year.modelcost-ai.com/?lang=ja) · [ソースコード](https://github.com/Han-1413141/token-year) · [詳細ガイド · en](../../README.md) · [ライセンス · MIT](../../LICENSE)

Token Year は、このパソコンに保存された AI とのやり取りをもとに、2026 年のインタラクティブな年間レポートを作成します。

トークン使用量が最も多かった日を探したり、時間帯別の使用量や、よく使ったモデルを確認したりできます。

## クイックスタート

セッション履歴が保存されているパソコンに Git、Node.js 24、npm をインストールします。最初の依頼内容も分析する場合は、Python 3.11 以降が必要です。

依存パッケージのインストールにはインターネット接続が必要です。インストール後はログインせずにオフラインでレポートを作成できます。

```sh
git clone https://github.com/Han-1413141/token-year.git
cd token-year
npm ci
npm start
```

Chrome または Edge で `my-year/token-year-2026.html` を開きます。ヒートマップで日付を選ぶと、1 時間ごとの使用量を確認できます。

再度実行する際は、新しい出力先を指定してください。次の例ではメッセージの内容を分析せず、セッションのイベントを読み取ってトークン数を集計します。

```sh
node cli.mjs --out ./my-year/second --no-text
```

## 集計の対象

合計にはバックグラウンドでの処理を含め、記録された入力、出力、キャッシュの使用量が含まれます。削除したファイルやクラウドにしかないセッションの利用分は集計から漏れることがあります。

API 料金に換算した見積額は実際の請求額と異なる場合があります。

## プライバシー

HTML と完全版の JSON は公開しないでください。ランキングに参加する場合は、内容を確認のうえ、`my-year/token-year-2026.entry.json` に含まれる集計データだけを送信してください。

## ローカル AI アシスタント用のプロンプト

ファイルの内容やターミナルの出力を外部に送信しないアシスタントを使ってください。外部に送信される場合は、ご自身でコマンドを実行してください。

```text
https://github.com/Han-1413141/token-year のガイドに従って、このパソコンで私の 2026 年の Token Year レポートを作成してください。
依存パッケージを確認し、対応するローカルのセッションをオフラインでスキャンして、HTML を開いてください。
トークンの総数、使用量が最も多かった日、最も使ったモデル、集計から漏れた可能性のある記録をまとめてください。
私のデータを外部に送ったり、ランキングに登録したりしないでください。
```

## 関連プロジェクト

[ModelCost](https://modelcost-ai.com/?lang=ja) · [ソースコード](https://github.com/Han-1413141/ModelCost)
