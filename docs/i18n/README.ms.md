# Token Year · Bahasa Melayu

<details>
<summary>🌐 Bahasa (39)</summary>

[简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [Español](README.es.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [Français](README.fr.md) · [বাংলা](README.bn.md) · [Português](README.pt.md) · [Русский](README.ru.md) · [Bahasa Indonesia](README.id.md) · [اردو](README.ur.md) · [Deutsch](README.de.md) · [日本語](README.ja.md) · [ਪੰਜਾਬੀ](README.pa.md) · [मराठी](README.mr.md) · [తెలుగు](README.te.md) · [Türkçe](README.tr.md) · [தமிழ்](README.ta.md) · [Tiếng Việt](README.vi.md) · [한국어](README.ko.md) · [Italiano](README.it.md) · [فارسی](README.fa.md) · [Kiswahili](README.sw.md) · [ગુજરાતી](README.gu.md) · [ไทย](README.th.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · **Bahasa Melayu** · [Filipino](README.fil.md) · [Nederlands](README.nl.md) · [עברית](README.he.md) · [Hausa](README.ha.md) · [ಕನ್ನಡ](README.kn.md) · [മലയാളം](README.ml.md) · [አማርኛ](README.am.md) · [Română](README.ro.md) · [မြန်မာ](README.my.md) · [नेपाली](README.ne.md)

</details>

[Laman web](https://year.modelcost-ai.com/?lang=ms) · [Kod sumber](https://github.com/Han-1413141/token-year) · [Panduan lengkap · en](../../README.md) · [Lesen · MIT](../../LICENSE)

Token Year mengubah sejarah sesi AI pada peranti anda menjadi laporan interaktif untuk tahun 2026.

Temui hari paling sibuk anda, terokai penggunaan mengikut jam dan lihat model yang paling kerap anda gunakan.

## Panduan ringkas

Gunakan komputer yang menyimpan sesi anda. Pasang Git, Node.js 24 dan npm. Jika anda mahu menganalisis permintaan pertama, anda memerlukan Python 3.11 atau versi lebih baharu.

Pemasangan kebergantungan memerlukan akses internet. Selepas itu, anda boleh menjana laporan secara luar talian tanpa log masuk.

```sh
git clone https://github.com/Han-1413141/token-year.git
cd token-year
npm ci
npm start
```

Buka `my-year/token-year-2026.html` dalam Chrome atau Edge. Pilih satu hari pada peta haba untuk melihat butiran setiap jam.

Untuk kali kedua, pilih direktori output baharu. Contoh ini melangkau analisis mesej tetapi masih membaca peristiwa sesi untuk mengira token.

```sh
node cli.mjs --out ./my-year/second --no-text
```

## Apa yang dikira

Jumlah merangkumi penggunaan input, output dan cache yang direkodkan, termasuk kerja di latar belakang. Fail yang dipadamkan dan sesi yang hanya disimpan di awan boleh menyebabkan rekod tidak lengkap.

Anggaran kos API mungkin berbeza daripada bil anda.

## Privasi

Rahsiakan fail HTML dan JSON penuh. Jika anda memilih untuk menyertai papan kedudukan, semak dan hantar `my-year/token-year-2026.entry.json` sahaja.

## Arahan untuk pembantu AI setempat

Gunakan pembantu yang menyimpan kandungan fail dan output terminal hanya pada komputer anda. Jika tidak, jalankan perintah sendiri.

```text
Ikut panduan di https://github.com/Han-1413141/token-year untuk menjana laporan Token Year 2026 saya pada komputer ini.
Semak kebergantungan, imbas sesi setempat yang disokong secara luar talian dan buka fail HTML.
Ringkaskan jumlah token, hari paling sibuk saya, model paling kerap digunakan dan data yang tidak diliputi.
Jangan hantar data saya ke mana-mana atau sertai papan kedudukan.
```

## Projek berkaitan

[ModelCost](https://modelcost-ai.com/?lang=ms) · [Kod sumber](https://github.com/Han-1413141/ModelCost)
