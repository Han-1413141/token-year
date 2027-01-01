# Token Year · Bahasa Indonesia

<details>
<summary>🌐 Bahasa (39)</summary>

[简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [Español](README.es.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [Français](README.fr.md) · [বাংলা](README.bn.md) · [Português](README.pt.md) · [Русский](README.ru.md) · **Bahasa Indonesia** · [اردو](README.ur.md) · [Deutsch](README.de.md) · [日本語](README.ja.md) · [ਪੰਜਾਬੀ](README.pa.md) · [मराठी](README.mr.md) · [తెలుగు](README.te.md) · [Türkçe](README.tr.md) · [தமிழ்](README.ta.md) · [Tiếng Việt](README.vi.md) · [한국어](README.ko.md) · [Italiano](README.it.md) · [فارسی](README.fa.md) · [Kiswahili](README.sw.md) · [ગુજરાતી](README.gu.md) · [ไทย](README.th.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Bahasa Melayu](README.ms.md) · [Filipino](README.fil.md) · [Nederlands](README.nl.md) · [עברית](README.he.md) · [Hausa](README.ha.md) · [ಕನ್ನಡ](README.kn.md) · [മലയാളം](README.ml.md) · [አማርኛ](README.am.md) · [Română](README.ro.md) · [မြန်မာ](README.my.md) · [नेपाली](README.ne.md)

</details>

[Situs web](https://year.modelcost-ai.com/?lang=id) · [Kode sumber](https://github.com/Han-1413141/token-year) · [Panduan lengkap · en](../../README.md) · [Lisensi · MIT](../../LICENSE)

Token Year mengubah riwayat sesi AI di perangkat Anda menjadi laporan interaktif tahun 2026.

Temukan hari tersibuk Anda, telusuri penggunaan per jam, dan lihat model yang paling sering Anda gunakan.

## Mulai cepat

Gunakan komputer tempat sesi Anda tersimpan. Instal Git, Node.js 24, dan npm. Analisis opsional atas permintaan pertama memerlukan Python 3.11 atau yang lebih baru.

Instalasi dependensi memerlukan akses internet. Setelah itu, Anda bisa membuat laporan secara luring tanpa masuk ke akun.

```sh
git clone https://github.com/Han-1413141/token-year.git
cd token-year
npm ci
npm start
```

Buka `my-year/token-year-2026.html` di Chrome atau Edge. Pilih satu hari di peta panas untuk melihat rincian per jam.

Saat menjalankannya lagi, pilih direktori keluaran baru. Contoh ini melewati analisis pesan, tetapi tetap membaca peristiwa sesi untuk menghitung token.

```sh
node cli.mjs --out ./my-year/second --no-text
```

## Apa saja yang dihitung

Total mencakup penggunaan input, output, dan cache yang tercatat, termasuk aktivitas di latar belakang. Berkas yang terhapus dan sesi yang hanya tersimpan di cloud bisa membuat data tidak lengkap.

Estimasi biaya API bisa berbeda dari tagihan Anda.

## Privasi

Jaga kerahasiaan berkas HTML dan JSON lengkap. Jika Anda memilih ikut papan peringkat, periksa dan kirim hanya `my-year/token-year-2026.entry.json`.

## Prompt untuk asisten AI lokal

Gunakan asisten yang menyimpan isi berkas dan keluaran terminal hanya di komputer Anda. Jika tidak, jalankan perintah sendiri.

```text
Ikuti panduan di https://github.com/Han-1413141/token-year untuk membuat laporan Token Year 2026 saya secara lokal.
Periksa dependensi, pindai sesi lokal yang didukung secara luring, lalu buka HTML.
Ringkas total token, hari tersibuk saya, model yang paling sering digunakan, dan bagian yang belum tercakup.
Jangan kirim data saya ke mana pun atau ikut papan peringkat.
```

## Proyek terkait

[ModelCost](https://modelcost-ai.com/?lang=id) · [Kode sumber](https://github.com/Han-1413141/ModelCost)
