# Token Year · Tahun 2026 anda bersama AI

<details>
<summary>🌐 Bahasa (39)</summary>

[简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [Español](README.es.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [Français](README.fr.md) · [বাংলা](README.bn.md) · [Português](README.pt.md) · [Русский](README.ru.md) · [Bahasa Indonesia](README.id.md) · [اردو](README.ur.md) · [Deutsch](README.de.md) · [日本語](README.ja.md) · [ਪੰਜਾਬੀ](README.pa.md) · [मराठी](README.mr.md) · [తెలుగు](README.te.md) · [Türkçe](README.tr.md) · [தமிழ்](README.ta.md) · [Tiếng Việt](README.vi.md) · [한국어](README.ko.md) · [Italiano](README.it.md) · [فارسی](README.fa.md) · [Kiswahili](README.sw.md) · [ગુજરાતી](README.gu.md) · [ไทย](README.th.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · **Bahasa Melayu** · [Filipino](README.fil.md) · [Nederlands](README.nl.md) · [עברית](README.he.md) · [Hausa](README.ha.md) · [ಕನ್ನಡ](README.kn.md) · [മലയാളം](README.ml.md) · [አማርኛ](README.am.md) · [Română](README.ro.md) · [မြန်မာ](README.my.md) · [नेपाली](README.ne.md)

</details>

[Buka Token Year](https://year.modelcost-ai.com/?lang=ms) · [ModelCost](https://modelcost-ai.com/?lang=ms) · [ModelCost di GitHub](https://github.com/Han-1413141/ModelCost/blob/main/docs/i18n/README.ms.md)

Sampai pukul berapa anda berjaga malam berbual dengan AI? Hari mana yang mencatat penggunaan token tertinggi dan model mana yang kerap anda gunakan semula? Token Year menukar sejarah sesi pada komputer anda menjadi laporan 2026 yang boleh dibaca secara luar talian.

![Kereta api di bawah sinar bulan](../../public/art/cover.webp)

Laman web dan laporan luar talian memilih bahasa mengikut keutamaan pelayar anda. Pilih daripada 39 bahasa dan variasi serantau di penjuru kanan atas atau tambahkan `?lang=en`, `?lang=zh` atau `?lang=ja` pada URL. Anda boleh menukar bahasa tanpa mengimbas semula. Catatan anda kekal dalam bahasa asalnya.

<details>
<summary>Panduan ringkas</summary>

Gunakan komputer yang menyimpan sesi anda. Pasang Git, Node.js 24 dan npm. Jika anda mahu menganalisis permintaan pertama, anda memerlukan Python 3.11 atau versi lebih baharu.

Pemasangan kebergantungan memerlukan akses internet. Selepas itu, anda boleh menjana laporan secara luar talian tanpa log masuk.

```sh
git clone https://github.com/Han-1413141/token-year.git
cd token-year
npm ci
npm start
```

Buka `my-year/token-year-2026.html` dalam Chrome atau Edge. Pilih satu hari pada peta haba untuk melihat butiran setiap jam.

Imbasan yang sama turut menghasilkan laporan kos berasingan di `my-year/cost-year-2026.html`.

Untuk kali kedua, pilih direktori output baharu. Contoh ini melangkau analisis mesej tetapi masih membaca peristiwa sesi untuk mengira token.

```sh
node cli.mjs --out ./my-year/second --no-text
```

### Apa yang dikira

Jumlah merangkumi penggunaan input, output dan cache yang direkodkan, termasuk kerja di latar belakang. Fail yang dipadamkan dan sesi yang hanya disimpan di awan boleh menyebabkan rekod tidak lengkap.

Anggaran kos API mungkin berbeza daripada bil anda.

### Papan kedudukan

`my-year/token-year-2026.entry.json` · Hanya jumlah tahunan, jumlah mengikut model dan jumlah aktiviti yang layak untuk penyertaan sukarela dalam papan kedudukan

### Arahan untuk pembantu AI

```text
Ikut panduan di https://github.com/Han-1413141/token-year untuk menjana laporan Token Year 2026 saya pada komputer ini.
Semak kebergantungan, imbas sesi setempat yang disokong secara luar talian dan buka fail token-year-2026.html.
Ringkaskan jumlah token, hari paling sibuk saya, model paling kerap digunakan dan data yang tidak diliputi.
Jana token-year-2026.html dan cost-year-2026.html dalam satu imbasan. Beri saya pautan setempat yang boleh diklik untuk membuka kedua-dua laporan.
Saya sendiri akan memutuskan sama ada mahu menyertai papan kedudukan.
```

</details>

## Jana laporan anda

**Salin teks jemputan** · [Buka pada komputer](https://year.modelcost-ai.com/?lang=ms#generate)

Anda boleh lihat contoh dahulu. Hantar pautan ini kepada diri sendiri, kemudian buka pada komputer yang menyimpan sejarah anda.

Pada komputer yang menyimpan sejarah sesi anda, muat turun atau klon [Token Year](https://github.com/Han-1413141/token-year). Buka direktori projek dalam terminal. Gunakan Node.js 24 dan npm. Analisis pilihan untuk permintaan pertama menggunakan Python 3.11+ dengan pustaka standard. Pemasangan kebergantungan memerlukan akses internet. Penjanaan laporan membaca log setempat di lokasi asalnya, berjalan secara luar talian dan tidak memerlukan log masuk.

```sh
npm ci
npm start
```

Buka `my-year/token-year-2026.html` dalam Chrome atau Edge. Gunakan kekunci anak panah atau hentian di bahagian bawah untuk beralih antara bab. Klik bilangan token untuk melihat angka tepat. Alihkan fokus ke peta haba dan gunakan kekunci anak panah untuk beralih antara tarikh. Klik hari aktif atau tekan Enter untuk melihat butiran, kemudian halakan penuding ke carta atau gunakan anak panah kiri dan kanan untuk meneliti setiap jam.

| Fail dalam `my-year/` | Kandungan |
| --- | --- |
| `token-year-2026.html` | Laporan penggunaan · Laporan interaktif kendiri · Pilihan (`--outcomes`) · Jumlah perbelanjaan · Kos bagi setiap tugasan yang diterima |
| `cost-year-2026.html` | Anggaran kos tahunan · AgentRates · Pilihan (`--outcomes`) · Jumlah perbelanjaan · Kos bagi setiap tugasan yang diterima |
| `token-year-2026.json` | Statistik penuh dan catatan peribadi |
| `token-year-2026.entry.json` | Hanya jumlah tahunan, jumlah mengikut model dan jumlah aktiviti yang layak untuk penyertaan sukarela dalam papan kedudukan |
| `modelcost-summary.json` | 789 medan dalam 31 bahagian · Ringkasan tugasan tanpa maklumat pengenalan · Python 3.11+ |
| `modelcost-summary.local.jsonl` | Semua ringkasan tugasan dan bahagian kerja · Kegunaan setempat sahaja, jangan muat naik |

**Sejarah penggunaan model** · Laporan Token tahunan + Laporan kos tahunan

Model　/　Kali pertama digunakan　/　Kali terakhir digunakan　/　Bilangan hari dengan rekod　/　Penggunaan Token　/　Anggaran kos

Tarikh dengan rekod penggunaan diserlahkan. Masa dipaparkan mengikut zon waktu tempatan semasa laporan dijana.

Pilih direktori output baharu setiap kali anda menjana laporan. CLI melindungi laporan sedia ada daripada ditulis ganti.

```sh
node cli.mjs --out ./my-year/second --no-text
node cli.mjs --home /path/to/profile --out ./my-year/another
```

Secara lalai, pengimbas menggunakan direktori utama anda dan mengikut tetapan `CODEX_HOME` untuk Codex. Gunakan `--home` untuk memilih profil sedia ada. Gunakan `--no-text` untuk melangkau analisis mesej, termasuk bilangan aksara, frasa, kategori permintaan pertama dan metrik jurnal yang berkaitan. Pengiraan token masih memerlukan penghuraian peristiwa sesi.

### Kongsi statistik tugasan AI

[600 medan asas + 189 medan tambahan.](../../docs/research-fields.csv)

Secara lalai, laporan tahunan menyediakan ringkasan 789 medan pada peranti anda. Tiada arahan tambahan diperlukan. Setiap sesi utama yang layak dalam log tempatan Codex dan Claude Code dikira sekali. Penyediaan `modelcost-summary.json` memerlukan Python 3.11 atau versi yang lebih baharu serta sekurang-kurangnya 10 sesi yang layak. Pilihan `--no-text` atau `--extra-only` melangkau langkah ini.

Dalam mana-mana satu daripada dua laporan, klik “[Pratonton 789 medan](https://year.modelcost-ai.com/research/?lang=ms)”. Jika pratonton kosong, pilih `modelcost-summary.json` daripada folder laporan. Buka bahagian “Minta ejen mengaudit proses muat naik” untuk menyalin arahan audit. Semak kandungan JSON.

- **Yang dihantar** · Jenis input, kategori tugasan, anggaran awal kerumitan dan keluarga model, serta bilangan mengikut julat bagi panggilan alat, percubaan semula, penggunaan, kos, penerimaan hasil dan ukuran lain. Statistik turut merangkumi bilangan mengikut julat bagi kod versi model yang tersedia kepada umum dan dapat dikenal pasti. Statistik merangkumi bilangan mengikut julat bagi subjenis tugasan, struktur kod dan nama API awam yang dapat dikenal pasti. Nama fungsi atau pemboleh ubah yang ditakrifkan sendiri dalam projek tidak dihantar. **Ringkasan tugasan tanpa maklumat pengenalan yang anda kekalkan dalam pratonton juga akan dihantar.**
- **Yang kekal pada peranti** · Perbualan, kod, laluan fail, kunci API, akaun, ID sesi, cap masa tepat, butiran bil setiap transaksi, rekod setiap tugasan dan laporan penuh. Jangan tampal perbualan, kod, kunci rahsia, laluan fail, pautan atau butiran akaun. Semakan automatik mungkin terlepas maklumat sensitif.

Setiap kumpulan mempunyai sekurang-kurangnya 10 rekod. Nilai dibahagikan mengikut julat. Bilangan rekod bagi setiap kumpulan dan setiap julat dibundarkan ke bawah kepada gandaan 5. Bilangan kurang daripada 5 disembunyikan. `[]` bermaksud data tiada atau di bawah nilai ambang.

Dalam v2, 789 lajur kekal sama. Medan pilihan `group.links` memuatkan bilangan kes bagi 16 pasangan penunjuk kos, proses dan hasil yang ditetapkan. Peranti hanya mengira gabungan apabila kedua-dua nilai direkodkan untuk tugasan yang sama. Bagi setiap kumpulan, hanya gabungan dengan sekurang-kurangnya 5 kes disertakan. Bilangan kes dibundarkan ke bawah kepada gandaan 5. Butiran caj dan ID tugasan tidak dihantar. Bilangan ini tidak dipautkan kepada ringkasan tertentu. Fail lama masih boleh digunakan.

**Ringkasan tugasan tanpa maklumat pengenalan** · token-year menyediakan draf pada peranti anda menggunakan frasa bahasa Cina yang telah ditetapkan tanpa memetik teks asal. Setiap tugasan atau sesi utama yang diambil kira mempunyai ringkasan sendiri walaupun teksnya sama. Ringkasan hanya dipautkan kepada kumpulan statistik, tanpa kaitan dengan akaun pengguna, ID tugas individu atau data setiap tugas. Anda boleh menulisnya semula dalam bahasa anda sendiri.

Draf menerangkan matlamat khusus, permintaan susulan dan perubahan penting. Hasil tindakan terakhir, penyerahan kerja dan penerimaan selepas semakan bebas diterangkan secara berasingan. Arahan, laluan, pengecam dan petikan laporan atau log tidak disalin.

Bahagian kerja yang dapat dikenal pasti diringkaskan secara berasingan dan boleh dibuang (`units`, 1–64 entri dengan 4–300 aksara setiap satu). Panggilan alat tidak mewujudkan tugasan baharu. Kos dan penerimaan keseluruhan dikira sekali bagi tugasan utama.

Nyatakan matlamat tugasan, kekangan, langkah yang diambil dan hasil pengesahan dengan jelas. Nyatakan urutan penggunaan alat, perkara yang gagal dan pembetulannya, sama ada hasil diterima serta tindakan susulan. Semak setiap ringkasan dan buang nama individu, pelanggan serta projek dalaman dan sebarang butiran yang boleh mendedahkan identiti mereka.

**Tambah hasil** · Ujian penerimaan / Penggunaan hasil · Pilihan anda dimasukkan ke dalam ringkasan ini dalam bahasa Cina sebagai laporan anda sendiri. Statistik kos dan keputusan ujian penerimaan bebas tidak berubah.

Gunakan satu baris teks biasa sepanjang 12 hingga 900 aksara bagi setiap ringkasan. Penerima dapat melihat bilangan ringkasan yang dikekalkan. Bilangan ini boleh melebihi bilangan tugasan yang dibundarkan dalam setiap kumpulan sebanyak 4. Had statistik kumpulan ialah 256 KiB. Pelayan menyemak setiap penghantaran baharu dan memampatkannya dengan gzip sebelum menyimpannya. [v2 `briefs` · JSON (UTF-8) ≤ 8 MiB](../research.md#data-sources-and-limits)

Semua ringkasan disimpan pada peranti dalam `modelcost-summary.local.jsonl`. Jangan muat naik fail ini. Jika rekod kurang daripada 10, fail penghantaran tidak dihasilkan. Jika saiz melebihi 8 MiB, fail penghantaran hanya mengandungi statistik.

Anda boleh menyunting, membuang atau menambah ringkasan dalam pratonton. Selepas menyemak setiap ringkasan, sahkan sekali untuk menghantar statistik mengikut kumpulan bersama teks yang anda kekalkan kepada ModelCost bagi tujuan penyelidikan yang tidak terbuka kepada umum.

☐ Saya telah menyemak semua ringkasan yang akan dihantar dan mengesahkan bahawa tiada maklumat sensitif di dalamnya. → **Sahkan dan hantar**

**Buang semua ringkasan** · Anda juga boleh menghantar statistik mengikut kumpulan sahaja. Jika semua ringkasan dibuang, tiada teks akan dihantar.

Penyertaan anda adalah secara sukarela. Data tidak didedahkan kepada umum dan kedudukan tahunan anda tidak terjejas. Pelayar ini menyimpan cap jari digital data JSON yang dihantar dan kunci rawak pada peranti ini. Jika anda cuba menghantar kandungan yang sama sekali lagi, kunci yang sama digunakan. Simpan data laman dalam pelayar ini untuk melihat resit penghantaran terakhir anda yang telah disahkan.

### Salin arahan ini ke dalam pembantu AI

> Utamakan privasi: jana laporan pada peranti ini. Kod awam dan pakej yang diperlukan boleh dimuat turun. Semak dahulu apa yang dihantar oleh program. Jangan muat naik atau tampal perbualan, log, kunci rahsia, penggunaan, kos atau laporan dalam sembang. Langkau muat naik pilihan dan teruskan secara setempat. Jika penghantaran wajib atau kandungannya tidak jelas, jangan jalankan langkah itu dan nyatakan sebabnya. Jika sudah dihantar, berhenti segera dan nyatakan jenis data dan destinasi yang diketahui sahaja.
>
> Gunakan https://github.com/Han-1413141/token-year untuk menjana laporan tahunan penggunaan token dan kos saya bagi tahun 2026. Ikut arahan dalam README untuk menyediakan Node.js 24 dan, jika perlu, Python 3.11+. Jalankan node cli.mjs, kumpulkan sesi dan arkib daripada semua alat AI yang tersedia, kemudian buang rekod pendua. Simpan dua laporan HTML, statistik dalam format JSON dan token-year-2026.entry.json. Ringkaskan jumlah penggunaan saya, sejarah penggunaan model, pelan langganan yang direkodkan, tugas dan model utama pada hari paling sibuk serta waktu puncak penggunaan semalam. Kenal pasti juga tarikh dan waktu saya sendiri menghantar mesej paling lewat pada waktu malam dan perkara yang sedang saya lakukan ketika itu. Senaraikan penyerahan tugas oleh pembantu dan tugas berjadual secara berasingan. Berdasarkan konteks, gunakan --memories dan direktori baharu untuk menambah catatan ringkas tentang tugas saya. Teliti juga ungkapan yang kerap saya gunakan, ciri soalan pembuka saya, tahap penaakulan dan VBTI. Anggarkan kos dalam yuan China berdasarkan harga yang diterbitkan oleh AgentRates. Buka kedua-dua laporan dan berikan pautan setempat ke token-year-2026.html dan cost-year-2026.html. Saya sendiri akan memutuskan sama ada mahu menyertai senarai kedudukan.

## Apa yang boleh dikesan oleh pengimbas

[Tokscale](https://github.com/junhoyeo/tokscale) 4.30.0 berjalan secara luar talian untuk klien termasuk Claude Code, OpenCode, DeepSeek Harness, Cursor, Gemini CLI, Copilot, Antigravity, Qwen, Kimi, Trae dan WorkBuddy. Agregat harian dan setiap jam dibandingkan bagi setiap hari dan dikira sekali sahaja. Synthetic ialah saluran yang disimpulkan daripada klien lain dan tidak menambah jumlah berasingan. Codex dan SClaw menggunakan penghurai setempat khusus.

- Codex mengimbas `sessions`, `archived_sessions`, arkib termampat dan direktori tarikh yang telah dipindahkan. Pengimbas mengutamakan rekod respons, menyingkirkan pendua berdasarkan ID respons dan melangkau petikan data lama dalam perbualan yang mempunyai rekod respons. Sesi yang hanya menggunakan format lama bergantung pada `token_count`. Campuran format, ID yang tiada atau log yang rosak boleh menyebabkan rekod tercicir atau dikira berulang kali.
- Jumlah merangkumi aktiviti input, output dan cache yang direkodkan, termasuk kerja latar belakang dan subejen. Token penaakulan dan cache yang sudah termasuk dalam jumlah hanya dikira sekali. Angka ini ialah rekod penggunaan. Semak bil penyedia untuk mengetahui caj sebenar.
- Sejarah yang hanya disimpan di awan, rekod Cursor yang tiada dalam cache, medan penggunaan yang hilang dan fail yang dipadam boleh menyebabkan jurang data. Imbasan pertama yang besar mungkin mengambil masa. Tunggu sehingga selesai sebelum membuka laporan.

### Import daripada alat lain

Sediakan cap masa berserta zon waktu, klien, model dan jumlah token yang telah dikira. Teks mesej tidak diperlukan. Tambahkan hanya peristiwa yang tidak ditemui semasa imbasan. Pengimport tidak dapat mengenal pasti dan menyingkirkan semua pendua antara sumber dengan tepat.

Untuk menganggarkan kos, sertakan `tokens` dengan komponen yang tidak bertindih dan berjumlah `total`. Medan yang ditinggalkan bernilai 0. Jumlah tanpa pecahan hanya dikira sebagai penggunaan tanpa anggaran kos.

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

Gunakan perintah pertama untuk menggabungkan sumber atau perintah kedua untuk menggunakan data import sahaja.

```sh
node cli.mjs --extra usage.json --out my-year/combined
node cli.mjs --extra usage.json --extra-only --out my-year/import
```

## Catatan peribadi

Perintah `npm start` turut menghasilkan catatan daripada mesej pengguna yang dapat dikenal pasti dalam Codex, Claude Code, WorkBuddy, DSH, OpenCode, MiMo Code dan SClaw. Klien yang hanya merekodkan penggunaan masih diambil kira dalam kalendar dan pengiraan puncak. Peraturan kata kunci terutamanya meliputi bahasa Cina dan Inggeris. Catatan automatik menggunakan topik dan label butiran yang dipratetapkan serta waktu, dengan garis masa yang boleh dikembangkan jika boleh. Pengelasan tugas mungkin tersilap.

- Mesej susulan ringkas seperti “teruskan” boleh menggunakan konteks sehingga 12 jam dalam klien dan perbualan yang sama. Jika merentasi tengah malam, konteks boleh dirujuk seawal 18:00 pada petang sebelumnya. Jika topik tidak jelas, laporan boleh memaparkan waktu sahaja.
- Pada hari paling sibuk, setiap mesej yang boleh dikelaskan dikira di bawah satu topik. Dua topik paling kerap menunjukkan perkara yang anda bincangkan. Bilangan mesej tidak menunjukkan jumlah token yang digunakan oleh setiap tugas.
- Serahan tugas pembantu dan kerja berjadual dipaparkan secara berasingan jika waktunya diketahui.

### Tambahkan butiran yang disahkan

Bandingkan `activity.latestMessage`, `activity.background`, `peak` dan `dates[peak]` dalam JSON penuh anda dengan rekod setempat. Simpan satu atau beberapa catatan yang sepadan dalam fail peribadi seperti `.local/story.memories.json`. Contoh di bawah ialah rekaan.

```json
{
  "latest": {
    "date": "2026-03-08", "minute": 85, "client": "codex",
    "title": "Piksel terakhir",
    "summary": "Kereta api terlajak melepasi platform. Selepas penanda henti dialih, kereta api berhenti di bawah lampu.",
    "steps": [["01:12", "Memperlahankan kereta api untuk mencari punca ia tersasar."], ["01:25", "Menguji penanda baharu."]]
  },
  "background": {
    "date": "2026-04-06", "minute": 167, "client": "dsh", "kind": "relay",
    "title": "Kumpulan foto terakhir",
    "summary": "Dua pembantu menyerahkan indeks album. Beberapa tarikh masih perlu disemak.",
    "steps": [["02:47", "Pembantu kedua menerima indeks itu."]]
  },
  "peak": {
    "date": "2026-08-15", "total": 2000000,
    "title": "Sabtu bersama foto",
    "summary": "Membuang foto pendua dan menyemak jam kamera menggunakan tiket kereta api.",
    "steps": [["10:00", "Menggabungkan foto pendua."], ["15:10", "Memilih kulit album."]],
    "groups": [["Penyusunan foto", 1200000], ["Halaman album", 500000]]
  }
}
```

```sh
node cli.mjs --memories .local/story.memories.json --out my-year/with-notes
```

Gunakan semula pilihan asal `--home` dan `--extra` jika ada. CLI berhenti jika tarikh, minit, klien, jenis kerja latar belakang atau jumlah puncak tidak sepadan dengan imbasan baharu. Anda tidak boleh menggabungkan `--memories` dengan `--no-text`.

- `minute` mengira minit sejak tengah malam mengikut waktu tempatan. Gunakan `latest` hanya untuk input langsung pengguna dan `background` untuk peristiwa `relay` atau `schedule`. Semak semula catatan lama yang mengandungi `relayed`, buang medan itu dan kelaskan semula catatan. Kedua-dua garis masa tidak boleh melangkaui waktu peristiwa masing-masing. Bagi peristiwa sebelum 05:00, gunakan awalan tepat seperti dalam `前晚 22:40` untuk waktu mulai 18:00 pada petang sebelumnya.
- Tajuk dihadkan kepada 24 aksara dan ringkasan kepada 110 aksara. Jika anda menyertakan `steps`, masukkan 1–4 entri mengikut urutan masa. Setiap entri mesti lebih lewat daripada entri sebelumnya dan tidak melebihi 124 aksara. Rekod puncak yang mempunyai langkah boleh menyertakan sehingga tiga kumpulan dalam `groups`. Kumpulan ini tidak boleh bertindih dan setiap satunya mesti mempunyai nama unik sepanjang maksimum 20 aksara. Singkirkan respons pendua dahulu, kemudian jejaki setiap subtugas pada hari yang sama hingga ke urutan perbualan induknya. Biarkan penggunaan yang tidak pasti tanpa kumpulan. Proses pengesahan menyemak format dan jumlah. Semak fakta berdasarkan rekod asal.
- Catatan kekal dalam HTML dan JSON penuh. Kad, penyertaan papan kedudukan dan jurnal VBTI sehari tidak mengandungi catatan.

## Cara membaca angka

1 trilion bersamaan dengan 1,000 B. B, M dan K masing-masing bermaksud bilion, juta dan ribu. Kedudukan ditentukan berdasarkan nilai integer yang tepat.

- **Tarikh** mengikut zon waktu komputer anda. Laporan meliputi tahun 2026. Semalam merujuk kepada hari sebelum laporan dijana. Aktiviti dari 22:00 hingga 04:59 dikira sebagai satu malam mengikut tarikh malam itu bermula. Jumlah token mengikut tarikh kalendar walaupun merentasi tahun.
- **Model** disusun mengikut bilangan token. Nama model menentukan keluarga penyedianya. Versi pertama dan terakhir ditentukan berdasarkan tarikh yang direkodkan. Rekod harian sahaja tidak digunakan untuk menentukan urutan versi dalam hari yang sama. Pelan dikira secara berasingan bagi setiap alat berdasarkan label log. Hari dengan beberapa label boleh dikira dalam lebih daripada satu pelan. Buka butiran pelan untuk melihat tarikh dan versi. Buruj berubah mengikut model dan sesetengah model berkongsi ilustrasi yang sama. Galeri di penjuru kanan atas merangkumi 14 keluarga model, termasuk potret klasik DeepSeek yang mengenakan gaun biru putih dengan ekor paus di sebelah kanan. Model yang tidak dikenali tetap dikira.
- Analisis **teks** menggunakan mesej pengguna yang dapat dikenal pasti daripada tujuh klien di atas. Penapis cuba mengecualikan kandungan daripada alat dan ejen serta arahan yang disisipkan. Bahan yang ditampal dan automasi tanpa penanda mungkin terlepas daripada tapisan. Laporan peribadi menyimpan aksara Han yang paling kerap digunakan dan frasa berulang yang hanya mengandungi aksara Han, berserta bilangan kemunculan masing-masing. Frasa sepanjang 2–18 aksara diambil daripada mesej yang tidak melebihi 1,000 aksara dan setiap frasa dikira sekali bagi setiap mesej. Gunakan `--no-text` untuk melangkau analisis ini.
- **Tugas** dikenal pasti berdasarkan mesej pertama yang dapat dikenali dalam setiap urutan perbualan utama Codex. Kategori menerangkan tujuan permintaan. Tahap penaakulan dan mod kerjasama memerlukan penanda yang jelas pada giliran utama. Panggilan alat dan subejen yang ditandakan dikira secara berasingan.
- **Mesej lewat malam** disusun mengikut waktu dari 05:00 hingga 04:59 keesokan paginya. Jika waktunya sama, tarikh yang lebih baharu diutamakan. Hanya mesej bercap masa yang dihantar sendiri oleh pengguna pada tahun 2026 layak dikira. Laporan memaparkan tarikh sebenar dan mengira bilangan tarikh kalendar berbeza yang mempunyai mesej antara 00:00 hingga 04:59. Model Codex hanya dipaparkan jika bukti dalam giliran itu sepadan. Halaman ini dilangkau jika tiada mesej yang sepadan atau jika anda menggunakan `--no-text`. Cap masa penggunaan tidak pernah digunakan sebagai ganti mesej.
- **Kerja latar belakang** memaparkan serahan tugas atau pencetus berjadual paling lewat yang dapat dikenal pasti. Pengimbas menyemak penanda urutan perbualan, asal dan automasi serta mengecualikan Codex exec bukan interaktif, pelaksanaan tanpa antara muka dan subejen daripada input langsung. Sesetengah alat menandakan arahan yang diterima sebagai mesej pengguna. Dalam memori, pengimbas memadankan arahan keluar Codex dengan mesej yang diterima berdasarkan klien, ID sesi yang tersedia, urutan dan selang masa sepuluh minit. Bagi mesej ringkas, argumen mesti sepadan. Bagi mesej yang lebih panjang, teks penuh yang telah dinormalkan mesti sepadan. Setiap padanan hanya digunakan sekali. ID RPC sahaja tidak mencukupi. Serahan tugas ringkas, log yang hilang dan skrip lain boleh menyebabkan serahan tugas tidak dikesan. Pencetus menunjukkan bahawa kerja telah bermula tanpa menjamin kerja itu selesai.
- Bagi **hari puncak**, penggunaan model yang sama digabungkan merentas alat. Purata hanya mengambil kira hari aktif. Jika jumlahnya sama, hari atau jam yang lebih awal diutamakan. Terokai lima hari teratas atau pilih mana-mana tarikh aktif pada peta haba untuk melihat kedudukan, model dan alat pada tarikh itu. Carta mengikut jam hanya dipaparkan jika jumlah penggunaan setiap jam apabila dicampurkan bersamaan dengan jumlah harian. Model teratas bagi sesuatu jam hanya ditentukan jika data model untuk jam itu lengkap. Jumlah harian yang tepat dan butiran waktu kekal dalam laporan peribadi dan JSON penuh. Peta haba pilihan pada kad menunjukkan tahap aktiviti relatif.

## Anggaran kos API yang setara dalam CNY

Kedua-dua laporan menggunakan katalog luar talian [AgentRates](https://rates.modelcost-ai.com/) (`agentrates@0.3.0`, `2026-12-28.20`) dan pecahan penggunaan yang direkodkan untuk menganggarkan kos pada kadar asas standard API. Penulisan cache menggunakan kadar jangka pendek. Laporan kos menunjukkan kos mengikut bulan, hari, model, alat dan jenis caj. Semua penggunaan yang direkodkan dikira dalam jumlah tahunan. Jumlah kos hanya meliputi penggunaan yang mempunyai maklumat mencukupi untuk menentukan harga. Jumlah terkumpul tidak menunjukkan keadaan setiap permintaan, jadi kadar konteks panjang, mengikut waktu dan pemprosesan dipercepat tidak digunakan. Amaun daripada alat dan yuran langganan tidak ditambah. Semak bil untuk caj sebenar.

[kadar pertengahan USD/CNY](https://www1.xinhuanet.com/fortune/20261231/84274289c8bb42bdbfc99fe53ad90667/c.html) · 2026-12-31 · 1 USD = 6.6988 CNY

Angka utama hanya merangkumi penggunaan yang mempunyai maklumat harga. Kalkulator setahun penuh menggunakan kadar purata penggunaan tersebut sebagai nilai awal yang boleh anda ubah. Bagi penggunaan tanpa maklumat harga, perkadaran model atau penggunaan cache mungkin berbeza.

## Harga, prestasi dan tabiat

### Kedudukan harga senarai bagi penggunaan setara · Pada peranti ini sahaja

Bandingkan harga senarai dalam CNY bagi sejuta token mengikut nisbah input, bacaan dan penulisan cache serta output yang telah dikira kosnya. Penulisan cache menggunakan kadar lalai jangka pendek setiap penyedia. Harga tidak mencerminkan mutu jawapan.

**Tabiat penggunaan saya** · Hari aktif · Bilangan model yang digunakan · Bahagian penggunaan model utama · Bahagian penggunaan pada hari paling sibuk

**Cuba lain kali** · Letakkan bahan panjang yang berulang di awal soalan dan permintaan yang berubah di akhir. Bandingkan kadar hit cache pada percubaan seterusnya. Beri dua model beberapa tugasan sejenis. Gunakan kriteria penerimaan yang sama dan catat bilangan percubaan semula serta jumlah kos.

### [Kategori dan kerumitan tugasan](https://year.modelcost-ai.com/?lang=ms#tasks)

Setiap perbualan utama dalam Codex dikelaskan mengikut soalan pertama yang anda ajukan dalam perbualan itu pada tahun berkenaan. Kerumitan dianggarkan sebelum kerja bermula berdasarkan kategori tugasan, kedalaman analisis, pembahagian langkah, pengesahan, panjang teks dan kod. Peraturan ini lebih menyeluruh untuk bahasa Cina dan Inggeris.

**Kategori tugasan** · Pengaturcaraan · Penulisan · Penyelidikan · Data · Matematik · Terjemahan · Perancangan · Karya kreatif · Sokongan · Operasi · Carian maklumat · Lain-lain

**Kerumitan soalan pertama** · Rendah · Sederhana · Tinggi · Belum dikelaskan

Penggunaan dan harga senarai yang dikumpulkan mengikut perbualan hanya merangkumi rekod yang dapat dipadankan dengan perbualan utama. Topik mungkin berubah kemudian. Perbualan yang menggunakan beberapa model boleh muncul dalam beberapa baris. Soalan susulan dan permintaan untuk membuat semula memberi petunjuk tentang keperluan anda.

**[Pelaksanaan tugas](https://year.modelcost-ai.com/?lang=ms#execution)** · Median tempoh setiap giliran · Panggilan alat · Ralat yang dilaporkan oleh alat · Giliran subejen · Bilangan pertukaran ke model ini

Statistik ini berdasarkan peristiwa pelaksanaan yang direkodkan oleh Codex. Tempoh mungkin termasuk masa menunggu. Tamatnya satu giliran tidak bermakna hasil kerja telah lulus semakan. Ruang kosong menandakan rekod tidak mencukupi. Hanya mesej susulan yang anda hantar sendiri dalam perbualan utama Codex dikira. Satu mesej boleh mempunyai beberapa tujuan. Permintaan semakan atau pengesahan daripada anda tidak membuktikan bahawa hasil kerja telah lulus semakan.

### [Perbandingan tugas sejenis](https://year.modelcost-ai.com/?lang=ms#business)

Model · Harness · Pelan langganan

Hanya satu faktor diubah pada satu masa. Pilihan disusun mengikut kos setiap tugas yang lulus semakan, daripada terendah hingga tertinggi. Kos merangkumi percubaan yang gagal, ditinggalkan atau diulang. Tugas mesti lulus semakan pada percubaan pertama untuk dikira sebagai kejayaan kali pertama. Hanya hasil yang direkodkan dalam kumpulan yang sama dibandingkan. Hasil selepas bertukar pilihan tidak dijamin.

- [Import rekod penerimaan tugasan ModelCost](../delivery-boards.md) · `--delivery-boards`
- [Semak penggunaan dan kos mingguan serta bulanan](../period-report.md) · `scripts/period-report.mjs`
- [ModelCost Stats · 600 (207 + 393)](../feature-report.md) · `scripts/feature-report.py`
- [OpenCost Stats 0.5.0 · pool-v1](../pool-report.md) · `scripts/pool-report.py`

Jana laporan mingguan, laporan bulanan dan ramalan penggunaan daripada laporan penggunaan dan kos pada peranti anda. Fail tidak akan dimuat naik.

### [Kedudukan berdasarkan ujian sebenar komuniti](https://year.modelcost-ai.com/?lang=ms#community)

Perbandingan hanya melibatkan tugasan daripada bulan dan jenis yang sama dengan kriteria penerimaan yang sama. Setiap pilihan memerlukan sekurang-kurangnya 20 tugasan daripada sekurang-kurangnya 5 sumber. Bahagian setiap sumber tidak boleh melebihi 35%. Hanya ringkasan data komuniti yang telah disahkan digunakan. Hanya ringkasan awam dipaparkan di sini. Untuk melihat kedudukan anda berbanding pengguna lain, pilih “Bandingkan dengan pengguna lain”.

**Bandingkan dengan pengguna lain** · Selepas sekurang-kurangnya 20 soalan pertama dinilai, anda boleh memilih untuk berkongsi data. Hanya 3 angka ringkasan dihantar, iaitu bilangan kategori, peratus soalan berkerumitan tinggi dan saiz sampel. Nama kategori, butiran tugasan dan kandungan perbualan tidak dihantar. Hanya soalan pertama yang telah dikenal pasti kategori dan tahap kerumitannya boleh dibandingkan.

### Kos bagi setiap tugasan yang diterima · Pilihan

[Import rekod penerimaan tugasan ModelCost](../modelcost-outcomes.md) · `--outcomes`

Bandingkan dalam kumpulan yang sama sahaja. Bahagikan jumlah perbelanjaan, termasuk kos kegagalan dan percubaan semula, dengan bilangan tugasan yang diterima. Tafsirkan dengan berhati-hati jika ada kurang daripada 10 tugasan.

```sh
node cli.mjs --out my-year/with-outcomes --outcomes ../ModelCost/.local/outcomes.json
```

### Cara anda menerangkan tugasan

Ringkasan setempat merangkumi sehingga 168 medan, termasuk 12 medan asas. Profil permintaan pertama memaparkan sehingga 10 aspek mengikut data yang tersedia. Berdasarkan soalan pertama yang anda tulis sendiri dalam setiap sesi utama Codex. Kategori boleh bertindih. Peratusan hanya dikira daripada rekod yang mempunyai bukti sokongan.

Memberikan bahan atau contoh · Membahagikan tugasan kepada langkah atau menetapkan urutan · Menetapkan kriteria penerimaan yang jelas · Mengehadkan skop perubahan · Meminta pengesahan dahulu atau mengehadkan tindakan · Menetapkan bentuk hasil akhir · Meminta semakan sumber · Membandingkan pilihan atau menimbang baik buruknya · Meminta beberapa pusingan pindaan · Membenarkan keputusan dibuat secara bebas

[Medan ringkasan setempat](../../src/request-stats.py) · Eksport metrik setempat · `modelcost-local-2026.json`

### [Perbandingan tahunan 2026](../../worker/peers.md) · Perbandingan tanpa nama

Penyertaan dalam perbandingan tahunan ModelCost adalah sukarela dan berasingan daripada carta tahunan awam. Hanya angka ringkasan yang anda pilih di bawah akan dimuat naik. Perbualan, fail, akaun, kos tepat dan tarikh tidak dihantar.

- Wajib · Hari aktif · Bilangan model yang digunakan · Bahagian penggunaan model utama · Bahagian penggunaan pada hari paling sibuk
- Pilihan · Kadar hit cache input · Purata harga seunit anda + Bahagian output + Bahagian penggunaan yang telah dikira kosnya (≥ 90%) · Menetapkan kriteria penerimaan yang jelas (%) + Sampel soalan pertama (≥ 10)

**Bandingkan dengan pengguna lain → Pratonton data perbandingan → Sahkan muat naik dan bandingkan**

Setiap penunjuk memerlukan sekurang-kurangnya 10 rekod lain. Purata harga hanya dibandingkan bagi rekod dengan kos yang telah dikira untuk sekurang-kurangnya 90% penggunaan dan bahagian output dalam julat yang sama. Peratusan di bawah menunjukkan bahagian rekod peserta lain dengan nilai lebih rendah daripada anda bagi setiap penunjuk, dibundarkan kepada gandaan 10 mata peratusan terdekat. Sampel sukarela ini tidak mewakili semua pengguna. Nilai tinggi atau rendah tidak menentukan baik buruknya hasil.

Selepas menyertai, anda boleh melihat kedudukan dalam kumpulan anda. Anda boleh mengemas kini atau menarik balik data dalam pelayar ini. Jika anda memadamkan data laman, anda akan kehilangan kelayakan akses untuk mengurus rekod anda.

Simpan fail perbandingan · `modelcost-compare-2026.json` · [Urus rekod perbandingan](https://year.modelcost-ai.com/?lang=ms#peers)

## ModelCost dan VBTI

Terokai contoh tugas rekaan yang telah disunting untuk menyembunyikan maklumat sensitif di halaman utama. Anda boleh melihat perbezaan antara berkongsi tugas untuk membandingkan kos dengan menyimpan jurnal peribadi. Tiada data dihantar apabila anda membuka contoh, menukar kategori atau menyimpan jurnal.

[ModelCost Stats](https://github.com/Han-1413141/ModelCost/blob/main/modelcost-stats/i18n/README.ms.md) 0.5.0 menggunakan `task-features/1.3`. Daripada 600 medan, 207 boleh menggunakan bukti yang tersedia semasa permintaan dibuat. Alat kendiri ini turut mengendalikan data pelaksanaan, kos dan penerimaan. Bagi setiap perbualan utama Codex, Token Year menapis permintaan pertama yang dapat dikenal pasti pada tahun 2026, kemudian menghantar sehingga 8,192 unit kod UTF-16 daripada permintaan itu kepada Python melalui saluran paip setempat. Token Year menyimpan bilangan padanan dan bilangan kes yang layak bagi 12 ciri Boolean, bilangan perbualan, bilangan pemotongan teks serta butiran versi. Ciri tersebut boleh bertindih dan tidak dapat membuktikan kejayaan tugas. Laporan tetap berfungsi jika Python tiada atau penghuraian gagal. Pilihan `--no-text` melangkau langkah ini.

Sebahagian kod di bawah [lesen MIT](../../public/opencost.LICENSE.txt) dalam `src/modelcost_stats/` dijalankan secara setempat. Binaan laman web tidak menyertakan Python atau statistik peribadi. Untuk perbandingan sebenar, pilih tugas yang mempunyai skop dan kriteria penerimaan yang serupa, kemudian semak bukti, kos dan pilihan perkongsian dalam ModelCost.

[Peraturan VBTI](https://github.com/Han-1413141/ModelCost/blob/main/docs/vbti.md) setempat menggunakan petunjuk yang tersedia tentang ejen, giliran, kedalaman dan alat. Untuk penilaian penuh, lawati [VBTI](https://modelcost-ai.com/vbti/test/?lang=ms).

Untuk maklum balas peribadi, pilih satu hari dan semak jurnal sebelum mengeksportnya. Jurnal mengandungi tarikh, zon waktu dan metrik agregat aktiviti Codex. Anda boleh menyertakan kategori tugas yang disahkan. Pilihan ini dimatikan secara lalai. Perbualan, laluan fail, akaun, ID sesi, bilangan token dan amaun tidak disertakan. Sahkan JSON secara setempat menggunakan `journal-prepare` dalam [klien ModelCost](https://github.com/Han-1413141/ModelCost/blob/main/docs/i18n/README.ms.md#contribute). Hantar jurnal secara berasingan hanya selepas mengesahkan pratonton dan skop penyimpanan. Aliran kerja ini berasingan daripada papan kedudukan.

## Kongsi kad atau sertai papan kedudukan

Skrip dan imej dibenamkan dalam HTML yang menyekat permintaan data melalui rangkaian. Perkongsian adalah pilihan.

**Kad.** Buka menu perkongsian pada muka depan atau di hentian terakhir. Pilih kereta api di bawah sinar bulan atau satu daripada 14 teman AI. Jika tersedia, teman lalai dipilih mengikut model teratas anda. Pilihan watak lain tidak memberi sebarang petunjuk tentang penggunaan anda. Kad memaparkan jumlah tahunan dalam bentuk ringkas, bilangan hari aktif dan kod QR yang dijana secara setempat dengan pautan ke halaman utama Token Year sahaja. Anda boleh memilih untuk memaparkan model atau keluarga model yang dikenali, bilangan malam aktif dan peta haba aktiviti relatif. Semak pratonton, kemudian salin imej untuk ditampal ke dalam WeChat atau simpan sebagai PNG berukuran 1200 × 1600. Tiada apa-apa yang dihantar secara automatik. Potret tertakluk pada syarat berasingan untuk kegunaan bukan komersial seperti yang dinyatakan di bawah.

**Papan kedudukan.** Buka papan kedudukan dari muka depan laporan. Laporan hanya menghantar data agregat yang dicadangkan untuk dikongsi ke tetingkap baharu untuk semakan. Jika tetingkap timbul disekat, pilih `token-year-2026.entry.json` di laman web. Pelayar membaca fail itu secara setempat. Pilihan anda hanya dihantar kepada API selepas anda mengesahkannya.

Pilihan lalai merangkumi jumlah token tahunan yang tepat, satu model teratas anda berserta bilangan tokennya, bilangan hari aktif dan tempoh giliran utama Codex dalam minit jika direkodkan. Tempoh ini termasuk masa menunggu dan setiap giliran yang berjalan serentak dikira secara berasingan. Hanya nama model yang diketahui umum atau keluarga model yang dapat dikenal pasti dipaparkan. Nyahpilih model dan aktiviti untuk berkongsi jumlah keseluruhan sahaja. Pilihan anda dikekalkan semasa kemas kini. Tarikh, perbualan, frasa, harga, analisis tugas, ciri ModelCost tidak dipaparkan pada papan kedudukan.

Papan kedudukan menyusun penyertaan sukarela mengikut jumlah token tahunan. Secara lalai, nama samaran dan jumlah tahunan yang tepat dipaparkan kepada umum. Penyedia pengehosan mengendalikan trafik rangkaian dan aplikasi tidak menyimpan alamat IP. Tiada cara untuk mengesahkan bahawa setiap orang hanya mempunyai satu penyertaan atau bahawa angka tersebut sepadan dengan bil sebenar. Gunakan pelayar yang sama untuk mengemas kini atau menarik balik penyertaan. Jika anda mengosongkan data laman web, anda mungkin kehilangan bukti kelayakan untuk mengurus penyertaan. Lihat [panduan papan kedudukan](../../worker/README.md).

### [Paparkan GitHub pada carta kedudukan](../../worker/identity.md) · Pilihan

Identiti anda dirahsiakan secara lalai. Selepas anda mengesahkan, semua orang boleh melihat nama pengguna GitHub dan data anda pada carta kedudukan. Anda boleh menyembunyikannya pada bila-bila masa.

Paparkan GitHub pada carta kedudukan → Log masuk ke ModelCost → Semak semula selepas log masuk → Sahkan paparan awam nama pengguna GitHub

**Sembunyikan GitHub** · Entri kekal apabila nama pengguna disembunyikan. Selepas mengemas kini entri, sahkan semula untuk memaparkan nama.

## Pembangunan

```sh
npm test
npm run dev
npm run build
```

Buka `http://127.0.0.1:4326/`. Dalam persekitaran pembangunan setempat, SQL Worker dijalankan dalam memori menggunakan SQLite. Data ditetapkan semula apabila persekitaran dimulakan semula. Perintah `npm run demo` menjana contoh rekaan yang sama setiap kali. Proses binaan mengesahkan Cloudflare Build Output dan membungkus laman web awam serta Worker tanpa menerbitkannya.

Untuk [pengehosan sendiri](../../worker/README.md), tetapkan `reportHost` dalam `public/site.js` kepada nama hos anda sahaja dan konfigurasikan D1 serta ruang nama had kadar permintaan dalam `cloudflare.config.ts`. Nama lalai ialah `modelcost-token-year` untuk Worker dan `modelcost-year-2026` untuk D1. Jalankan migrasi daripada `migrations/0001.sql` hingga `0009.sql` mengikut urutan dan langkau migrasi yang sudah dijalankan. Bina projek, kemudian terbitkannya dengan `cf deploy --prebuilt`. Jika nama hos berubah, anda juga perlu menjana semula laporan dan kad perkongsian. Fail HTML dan PNG sedia ada masih menghala ke destinasi lama.

## Penghargaan dan lesen

Kod dan ilustrasi landskap asli yang dijana oleh AI menggunakan [lesen MIT](../../LICENSE). Aset pihak ketiga kekal tertakluk pada syarat masing-masing.

- Potret klasik diambil daripada [siri AI oleh ZipZipPipe](https://www.pixiv.net/artworks/148186519) dan [sambungannya](https://www.pixiv.net/artworks/150718881). 上善无形 mereka bentuk watak paus dan [甶丶](https://github.com/lmy414/ai-girl-stickers/issues/35) mencipta arnab MiMo. Kekalkan penghargaan kepada pencipta dan rujukan sumber. Untuk kegunaan bukan komersial sahaja. Lihat [syarat penggunaan potret](../../public/portraits.LICENSE.txt) untuk butiran kebenaran bagi setiap karya, sumber imej berlatar lutsinar, pembuangan latar belakang dan penukaran format. Lesen MIT tidak meliputi koleksi ini.
- Ilustrasi kedudukan dan watak VBTI dihasilkan oleh [penyumbang OpenCost](https://github.com/Han-1413141/ModelCost/tree/6cbcbd219098df8e6e33e016e0a159a131f15448/shared) di bawah [lesen MIT](../../public/opencost.LICENSE.txt).
- [qrcode-generator 2.0.4](https://github.com/kazuhikoarase/qrcode-generator) membekalkan `dist/qrcode.js` yang disertakan sebagai `public/qrcode.js` di bawah [lesen MIT](../../public/qrcode.LICENSE.txt).
- [Lobe Icons](https://github.com/lobehub/lobe-icons) digunakan di bawah [lesen MIT](../../public/icons.LICENSE.txt). Tanda dagangan milik pemilik masing-masing.
