# Token Year · Tahun 2026 Anda bersama AI

<details>
<summary>🌐 Bahasa (39)</summary>

[简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [Español](README.es.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [Français](README.fr.md) · [বাংলা](README.bn.md) · [Português](README.pt.md) · [Русский](README.ru.md) · **Bahasa Indonesia** · [اردو](README.ur.md) · [Deutsch](README.de.md) · [日本語](README.ja.md) · [ਪੰਜਾਬੀ](README.pa.md) · [मराठी](README.mr.md) · [తెలుగు](README.te.md) · [Türkçe](README.tr.md) · [தமிழ்](README.ta.md) · [Tiếng Việt](README.vi.md) · [한국어](README.ko.md) · [Italiano](README.it.md) · [فارسی](README.fa.md) · [Kiswahili](README.sw.md) · [ગુજરાતી](README.gu.md) · [ไทย](README.th.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Bahasa Melayu](README.ms.md) · [Filipino](README.fil.md) · [Nederlands](README.nl.md) · [עברית](README.he.md) · [Hausa](README.ha.md) · [ಕನ್ನಡ](README.kn.md) · [മലയാളം](README.ml.md) · [አማርኛ](README.am.md) · [Română](README.ro.md) · [မြန်မာ](README.my.md) · [नेपाली](README.ne.md)

</details>

[Buka Token Year](https://year.modelcost-ai.com/?lang=id) · [ModelCost](https://modelcost-ai.com/?lang=id) · [ModelCost di GitHub](https://github.com/Han-1413141/ModelCost/blob/main/docs/i18n/README.id.md)

Sampai jam berapa Anda pernah begadang mengobrol dengan AI? Pada hari apa Anda menggunakan token terbanyak, dan model mana yang sering Anda gunakan kembali? Token Year mengubah riwayat sesi di komputer Anda menjadi laporan 2026 yang dapat dibaca secara luring.

![Kereta api di bawah sinar bulan](../../public/art/cover.webp)

Situs web dan laporan luring memilih bahasa berdasarkan preferensi peramban Anda. Pilih salah satu dari 39 bahasa dan varian regional di kanan atas atau tambahkan `?lang=en`, `?lang=zh`, atau `?lang=ja` ke URL. Anda dapat berganti bahasa tanpa memindai ulang. Catatan pribadi tetap menggunakan bahasa yang Anda gunakan saat menulisnya.

<details>
<summary>Mulai cepat</summary>

Gunakan komputer tempat sesi Anda tersimpan. Instal Git, Node.js 24, dan npm. Analisis opsional atas permintaan pertama memerlukan Python 3.11 atau yang lebih baru.

Instalasi dependensi memerlukan akses internet. Setelah itu, Anda bisa membuat laporan secara luring tanpa masuk ke akun.

```sh
git clone https://github.com/Han-1413141/token-year.git
cd token-year
npm ci
npm start
```

Buka `my-year/token-year-2026.html` di Chrome atau Edge. Pilih satu hari di peta panas untuk melihat rincian per jam.

Pemindaian yang sama juga membuat laporan biaya terpisah di `my-year/cost-year-2026.html`.

Saat menjalankannya lagi, pilih direktori keluaran baru. Contoh ini melewati analisis pesan, tetapi tetap membaca peristiwa sesi untuk menghitung token.

```sh
node cli.mjs --out ./my-year/second --no-text
```

### Apa saja yang dihitung

Total mencakup penggunaan input, output, dan cache yang tercatat, termasuk aktivitas di latar belakang. Berkas yang terhapus dan sesi yang hanya tersimpan di cloud bisa membuat data tidak lengkap.

Estimasi biaya API bisa berbeda dari tagihan Anda.

### Papan peringkat

`my-year/token-year-2026.entry.json` · Hanya total tahunan, total per model, dan total aktivitas yang memenuhi syarat untuk dibagikan secara sukarela di papan peringkat

### Prompt untuk asisten AI

```text
Ikuti panduan di https://github.com/Han-1413141/token-year untuk membuat laporan Token Year 2026 saya secara lokal.
Periksa dependensi, pindai sesi lokal yang didukung secara luring, lalu buka token-year-2026.html.
Ringkas total token, hari tersibuk saya, model yang paling sering digunakan, dan bagian yang belum tercakup.
Buat token-year-2026.html dan cost-year-2026.html dalam satu pemindaian. Berikan tautan lokal yang bisa saya klik untuk membuka kedua laporan.
Saya sendiri yang akan memutuskan apakah akan ikut papan peringkat.
```

</details>

## Buat laporan Anda

**Salin undangan** · [Buka di komputer](https://year.modelcost-ai.com/?lang=id#generate)

Kamu bisa melihat contoh dulu. Kirim tautan ini ke diri sendiri, lalu buka di komputer yang menyimpan riwayatmu.

Di komputer yang menyimpan riwayat sesi Anda, unduh atau klon [Token Year](https://github.com/Han-1413141/token-year). Buka direktori proyek di terminal. Gunakan Node.js 24 dan npm. Analisis opsional untuk permintaan pertama menggunakan Python 3.11+ dengan pustaka standar. Pemasangan dependensi memerlukan koneksi internet. Pembuatan laporan membaca log lokal langsung dari lokasinya, dapat berjalan secara luring, dan tidak mengharuskan Anda masuk.

```sh
npm ci
npm start
```

Buka `my-year/token-year-2026.html` di Chrome atau Edge. Gunakan tombol panah atau titik pemberhentian di bagian bawah untuk berpindah bab. Klik jumlah token untuk melihat angka persisnya. Arahkan fokus ke peta panas dan gunakan tombol panah untuk berpindah tanggal. Klik hari aktif atau tekan Enter untuk melihat detail, lalu arahkan penunjuk ke grafik atau gunakan panah kiri dan kanan untuk menelusuri data per jam.

| Berkas di `my-year/` | Isi |
| --- | --- |
| `token-year-2026.html` | Laporan penggunaan · Laporan interaktif yang dapat dibuka secara mandiri · Opsional (`--outcomes`) · Total pengeluaran · Biaya per tugas yang diterima |
| `cost-year-2026.html` | Estimasi biaya tahunan · AgentRates · Opsional (`--outcomes`) · Total pengeluaran · Biaya per tugas yang diterima |
| `token-year-2026.json` | Statistik lengkap dan catatan pribadi |
| `token-year-2026.entry.json` | Hanya total tahunan, total per model, dan total aktivitas yang memenuhi syarat untuk dibagikan secara sukarela di papan peringkat |
| `modelcost-summary.json` | 789 kolom dalam 31 bagian · Ringkasan tugas tanpa informasi pengenal · Python 3.11+ |
| `modelcost-summary.local.jsonl` | Semua ringkasan tugas dan bagian pekerjaan · Hanya untuk penggunaan lokal, jangan unggah |

**Riwayat penggunaan model** · Laporan Token tahunan + Laporan biaya tahunan

Model　/　Pertama digunakan　/　Terakhir digunakan　/　Jumlah hari dengan catatan　/　Pemakaian Token　/　Estimasi biaya

Tanggal saat model digunakan ditandai dengan warna. Waktu ditampilkan sesuai zona waktu lokal saat laporan dibuat.

Pilih direktori keluaran baru setiap kali menjalankan perintah. CLI mencegah laporan yang sudah ada tertimpa.

```sh
node cli.mjs --out ./my-year/second --no-text
node cli.mjs --home /path/to/profile --out ./my-year/another
```

Secara default, pemindai menggunakan direktori beranda Anda dan mengikuti pengaturan `CODEX_HOME` untuk Codex. Gunakan `--home` untuk memilih profil yang sudah ada. Gunakan `--no-text` untuk melewati analisis pesan, termasuk jumlah karakter, frasa, kategori permintaan pertama, dan metrik jurnal terkait. Penghitungan token tetap memerlukan penguraian peristiwa sesi.

### Bagikan statistik tugas AI

[600 kolom dasar + 189 kolom tambahan.](../../docs/research-fields.csv)

Secara default, laporan tahunan menyiapkan 789 kolom statistik di perangkat ini. Anda tidak perlu menjalankan perintah tambahan. Setiap sesi utama yang memenuhi syarat di log lokal Codex dan Claude Code dihitung sekali. Pembuatan `modelcost-summary.json` memerlukan Python 3.11 atau lebih baru dan minimal 10 sesi yang memenuhi syarat. Opsi `--no-text` atau `--extra-only` akan melewati pembuatan ringkasan.

Di salah satu dari kedua laporan, klik “[Pratinjau 789 kolom](https://year.modelcost-ai.com/research/?lang=id)”. Jika pratinjau kosong, pilih `modelcost-summary.json` di folder laporan. Buka bagian “Minta agen mengaudit proses unggah” untuk menyalin petunjuk audit. Periksa isi JSON.

- **Yang dikirim** · Jenis masukan, kategori tugas, perkiraan kompleksitas awal, dan keluarga model, serta jumlah per rentang untuk pemanggilan alat, percobaan ulang, penggunaan, biaya, penerimaan hasil, dan ukuran lainnya. Statistik juga mencakup jumlah per rentang untuk kode versi model yang tersedia bagi publik dan dapat dikenali. Statistik mencakup jumlah per rentang untuk subjenis tugas, struktur kode, dan nama API publik yang dikenali. Nama fungsi atau variabel yang didefinisikan sendiri dalam proyek tidak dikirim. **Ringkasan tugas tanpa informasi pengenal yang Anda pertahankan di pratinjau juga akan dikirim.**
- **Yang tetap di perangkat** · Percakapan, kode, jalur berkas, kunci API, akun, ID sesi, waktu persis, rincian tagihan per transaksi, catatan tiap tugas, dan laporan lengkap. Jangan tempelkan percakapan, kode, kunci rahasia, jalur berkas, tautan, atau detail akun. Pemeriksaan otomatis bisa melewatkan informasi sensitif.

Tiap kelompok berisi minimal 10 entri. Nilai dikelompokkan menurut rentang. Jumlah entri per kelompok dan per rentang dibulatkan ke bawah ke kelipatan 5. Jumlah di bawah 5 disembunyikan. `[]` berarti data tidak tersedia atau di bawah ambang batas.

Di v2, 789 kolom tetap sama. Bidang opsional `group.links` memuat jumlah kasus untuk 16 pasangan indikator biaya, proses, dan hasil yang telah ditentukan. Perangkat hanya menghitung kombinasi jika kedua nilai tercatat untuk tugas yang sama. Di setiap grup, hanya kombinasi dengan setidaknya 5 kasus yang disertakan. Jumlahnya dibulatkan ke bawah ke kelipatan 5. Rincian tagihan dan ID tugas tidak dikirim. Angka ini tidak terkait dengan ringkasan tertentu. File lama tetap dapat digunakan.

**Ringkasan tugas tanpa informasi pengenal** · token-year membuat draf di perangkat Anda dengan frasa bahasa Mandarin yang sudah ditentukan tanpa mengutip teks asli. Setiap tugas atau sesi utama yang disertakan mendapat ringkasan tersendiri meskipun teksnya sama. Ringkasan hanya ditautkan ke kelompok statistik, tanpa kaitan dengan akun pengguna, ID tugas, atau data tiap tugas. Anda dapat menulis ulang draf dalam bahasa Anda sendiri.

Draf menjelaskan tujuan spesifik, permintaan lanjutan, dan perubahan penting. Hasil tindakan terakhir dibedakan dari penyerahan pekerjaan dan pemeriksaan penerimaan secara independen. Draf tidak menyalin perintah, jalur, pengenal, atau kutipan laporan dan log.

Bagian pekerjaan yang dapat dibedakan diringkas satu per satu dan bisa dihapus (`units`, 1–64 entri, masing-masing 4–300 karakter). Panggilan alat tidak membuat tugas baru. Biaya dan penerimaan keseluruhan dihitung sekali untuk tugas utama.

Jelaskan tujuan, batasan, langkah pengerjaan, dan hasil verifikasi. Sebutkan urutan penggunaan alat, kegagalan dan perbaikannya, apakah hasilnya diterima, serta tindak lanjutnya. Periksa setiap ringkasan dan hapus nama orang, klien, proyek internal, serta detail apa pun yang dapat mengungkap identitas mereka.

**Tambahkan hasil** · Uji penerimaan / Penggunaan hasil · Pilihan Anda ditambahkan ke ringkasan ini dalam bahasa Mandarin sebagai laporan pribadi. Statistik biaya dan hasil uji penerimaan independen tidak berubah.

Gunakan satu baris teks biasa sepanjang 12 hingga 900 karakter untuk setiap ringkasan. Penerima dapat melihat jumlah ringkasan yang dipertahankan. Jumlah ini bisa melebihi jumlah tugas yang dibulatkan per grup hingga 4. Batas statistik grup adalah 256 KiB. Server memvalidasi setiap kiriman baru, lalu mengompresnya dengan gzip sebelum menyimpannya. [v2 `briefs` · JSON (UTF-8) ≤ 8 MiB](../research.md#data-sources-and-limits)

Seluruh ringkasan disimpan di perangkat dalam `modelcost-summary.local.jsonl`. Jangan unggah file ini. Jika ada kurang dari 10 catatan, file kiriman tidak dibuat. Jika ukuran melebihi 8 MiB, file kiriman hanya berisi statistik.

Di pratinjau, Anda dapat mengedit, menghapus, atau menambahkan ringkasan. Periksa satu per satu, lalu konfirmasikan sekali untuk mengirim statistik per kelompok beserta teks yang Anda pertahankan ke ModelCost untuk penelitian yang tidak terbuka untuk umum.

☐ Saya telah memeriksa semua ringkasan yang akan dikirim dan memastikan tidak ada informasi sensitif di dalamnya. → **Konfirmasi dan kirim**

**Hapus semua ringkasan** · Anda juga dapat mengirim statistik yang dikelompokkan saja. Jika semua ringkasan dihapus, tidak ada teks yang dikirim.

Anda memberikan data secara sukarela. Data tidak dipublikasikan dan tidak memengaruhi peringkat tahunan Anda. Peramban ini menyimpan sidik digital data JSON yang dikirim dan kunci acak di perangkat Anda. Jika Anda mencoba lagi dengan isi yang sama, kunci yang sama digunakan. Simpan data situs di peramban ini untuk melihat bukti penerimaan kiriman terakhir Anda yang sudah dikonfirmasi.

### Salin prompt ini ke asisten AI

> Utamakan privasi: buat laporan di perangkat ini. Kode publik dan dependensi boleh diunduh. Periksa dulu apa yang dikirim program. Jangan unggah atau tempel percakapan, log, kunci, penggunaan, biaya, atau laporan ke obrolan. Lewati unggahan opsional dan lanjutkan secara lokal. Jika pengiriman wajib atau isinya tidak jelas, jangan jalankan langkah itu dan beri tahu alasannya. Jika data sudah terkirim, segera berhenti dan sebutkan hanya jenis data dan tujuan yang diketahui.
>
> Gunakan https://github.com/Han-1413141/token-year untuk membuat laporan tahunan pemakaian token dan biaya saya pada 2026. Ikuti README untuk menyiapkan Node.js 24 dan, jika perlu, Python 3.11+. Jalankan node cli.mjs, kumpulkan sesi dan arsip dari semua alat AI yang tersedia, lalu hapus duplikat. Simpan dua laporan HTML, statistik dalam format JSON, dan token-year-2026.entry.json. Ulas total pemakaian saya, riwayat penggunaan model, paket langganan yang tercatat, tugas dan model utama pada hari tersibuk, serta puncak pemakaian kemarin. Cari juga tanggal dan jam ketika saya sendiri mengirim pesan paling larut serta apa yang sedang saya kerjakan saat itu. Cantumkan pengalihan tugas oleh asisten dan tugas terjadwal secara terpisah. Berdasarkan konteks, gunakan --memories dan direktori baru untuk menambahkan catatan singkat tentang tugas saya. Tinjau juga ungkapan yang sering saya pakai, ciri khas pertanyaan pembuka saya, tingkat penalaran, dan VBTI. Gunakan harga yang dipublikasikan AgentRates untuk memperkirakan biaya dalam yuan Tiongkok. Buka kedua laporan dan berikan tautan lokal ke token-year-2026.html dan cost-year-2026.html. Saya sendiri yang akan memutuskan apakah akan ikut dalam peringkat.

## Data yang dapat dibaca pemindai

[Tokscale](https://github.com/junhoyeo/tokscale) 4.30.0 berjalan secara luring untuk berbagai klien, termasuk Claude Code, OpenCode, DeepSeek Harness, Cursor, Gemini CLI, Copilot, Antigravity, Qwen, Kimi, Trae, dan WorkBuddy. Agregat harian dan per jam dibandingkan untuk setiap hari dan dihitung hanya sekali. Synthetic merupakan kanal yang disimpulkan dari klien lain sehingga tidak menambah total tersendiri. Codex dan SClaw menggunakan pengurai lokal khusus.

- Pemindai Codex memeriksa `sessions`, `archived_sessions`, arsip terkompresi, dan direktori tanggal hasil migrasi. Pemindai mengutamakan catatan respons, menghapus duplikat berdasarkan ID respons, dan melewati rekaman status lama dalam percakapan yang memiliki catatan respons. Untuk sesi yang hanya memakai format lama, pemindai menggunakan `token_count`. Campuran format, ID yang hilang, atau log yang rusak dapat membuat sebagian data terlewat atau terhitung ganda.
- Total mencakup masukan, keluaran, dan aktivitas cache yang tercatat, termasuk pekerjaan di latar belakang dan subagen. Token penalaran dan cache yang sudah masuk dalam total hanya dihitung sekali. Angka ini menunjukkan penggunaan yang tercatat. Periksa tagihan penyedia untuk mengetahui biaya sebenarnya.
- Riwayat yang hanya ada di cloud, catatan Cursor yang tidak tersimpan di cache, kolom penggunaan yang hilang, dan berkas yang dihapus dapat membuat data tidak lengkap. Pemindaian pertama untuk data berukuran besar bisa memakan waktu. Tunggu hingga selesai sebelum membuka laporan.

### Impor data dari alat lain

Sertakan stempel waktu dengan zona waktu, klien, model, dan total token yang telah dihitung. Teks pesan tidak diperlukan. Tambahkan hanya peristiwa yang belum tercakup dalam pemindaian. Pengimpor tidak dapat mengenali duplikat lintas sumber secara andal.

Untuk estimasi biaya, tambahkan `tokens` dengan komponen yang tidak tumpang tindih dan berjumlah `total`. Kolom yang dihilangkan bernilai 0. Total tanpa perincian hanya dihitung sebagai penggunaan tanpa estimasi biaya.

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

Gunakan perintah pertama untuk menggabungkan sumber atau perintah kedua untuk hanya menggunakan data impor.

```sh
node cli.mjs --extra usage.json --out my-year/combined
node cli.mjs --extra usage.json --extra-only --out my-year/import
```

## Catatan pribadi

Menjalankan `npm start` juga menghasilkan catatan dari pesan pengguna yang dapat dikenali di Codex, Claude Code, WorkBuddy, DSH, OpenCode, MiMo Code, dan SClaw. Klien yang hanya menyediakan data penggunaan tetap diperhitungkan dalam kalender dan penentuan waktu puncak. Aturan kata kunci terutama mencakup bahasa Mandarin dan Inggris. Catatan otomatis menggunakan topik dan label detail yang telah ditentukan serta informasi waktu, dengan linimasa yang dapat diperluas jika memungkinkan. Pengelompokan tugas bisa keliru.

- Pesan tindak lanjut singkat seperti “lanjutkan” dapat menggunakan konteks hingga 12 jam sebelumnya dalam klien dan percakapan yang sama. Jika melewati tengah malam, penelusuran hanya sampai pukul 18:00 pada hari sebelumnya. Jika topiknya tidak jelas, laporan dapat menampilkan waktunya saja.
- Pada hari tersibuk, setiap pesan yang dapat diklasifikasikan dihitung dalam 1 topik. Dua topik yang paling sering muncul menggambarkan isi pembicaraan Anda. Jumlah pesan tidak menunjukkan berapa token yang digunakan setiap tugas.
- Pengalihan tugas antarasisten dan pekerjaan terjadwal ditampilkan secara terpisah jika waktunya diketahui.

### Tambahkan detail yang telah diverifikasi

Cocokkan `activity.latestMessage`, `activity.background`, `peak`, dan `dates[peak]` dalam JSON lengkap dengan catatan lokal. Simpan 1 atau beberapa catatan yang sesuai dalam berkas pribadi seperti `.local/story.memories.json`. Contoh berikut bersifat fiktif.

```json
{
  "latest": {
    "date": "2026-03-08", "minute": 85, "client": "codex",
    "title": "Beberapa piksel terakhir",
    "summary": "Kereta melewati peron. Setelah penanda digeser, kereta berhenti di bawah lampu.",
    "steps": [["01:12", "Saya memperlambat kereta untuk menemukan penyebab pergeseran."], ["01:25", "Saya menguji penanda baru."]]
  },
  "background": {
    "date": "2026-04-06", "minute": 167, "client": "dsh", "kind": "relay",
    "title": "Kumpulan foto terakhir",
    "summary": "Seorang asisten menyerahkan indeks album kepada rekannya. Beberapa tanggal masih perlu dicek.",
    "steps": [["02:47", "Asisten kedua menerima indeks."]]
  },
  "peak": {
    "date": "2026-08-15", "total": 2000000,
    "title": "Sabtu bersama foto",
    "summary": "Saya menghapus duplikat dan memeriksa jam kamera dengan tiket kereta.",
    "steps": [["10:00", "Saya menggabungkan foto yang sama."], ["15:10", "Saya memilih sampul."]],
    "groups": [["Menyortir foto", 1200000], ["Halaman album", 500000]]
  }
}
```

```sh
node cli.mjs --memories .local/story.memories.json --out my-year/with-notes
```

Gunakan kembali opsi `--home` dan `--extra` jika sebelumnya digunakan. CLI berhenti jika tanggal, menit, klien, jenis aktivitas latar belakang, atau total puncak tidak cocok dengan hasil pemindaian baru. Anda tidak dapat menggabungkan `--memories` dengan `--no-text`.

- `minute` menyatakan jumlah menit sejak tengah malam waktu setempat. Gunakan `latest` hanya untuk masukan langsung pengguna dan `background` untuk peristiwa `relay` atau `schedule`. Periksa kembali catatan lama yang memuat `relayed`, hapus kolom itu, lalu klasifikasikan ulang. Kedua linimasa tidak boleh melewati waktu peristiwa masing-masing. Untuk peristiwa sebelum pukul 05:00, gunakan awalan persis seperti pada `前晚 22:40` untuk waktu mulai pukul 18:00 pada hari sebelumnya.
- Panjang judul maksimal 24 karakter dan ringkasan 110 karakter. Jika digunakan, `steps` memuat 1–4 entri yang masing-masing harus memiliki waktu lebih akhir dari entri sebelumnya dan panjang maksimal 124 karakter. Data puncak yang memiliki langkah dapat menyertakan hingga 3 `groups` yang tidak tumpang tindih, masing-masing dengan nama unik sepanjang maksimal 20 karakter. Hapus dahulu respons duplikat, lalu telusuri subtugas pada hari yang sama ke utas induknya. Jangan tetapkan penggunaan yang belum pasti ke kelompok mana pun. Validasi memeriksa format dan total. Cocokkan fakta dengan catatan asli.
- Catatan hanya tersimpan dalam HTML dan JSON lengkap. Kartu, entri papan peringkat, dan jurnal VBTI harian tidak memuat catatan.

## Cara membaca angka

1 triliun sama dengan 1.000 B. B, M, dan K masing-masing berarti miliar, juta, dan ribu. Peringkat menggunakan bilangan bulat tanpa pembulatan.

- **Tanggal** mengikuti zona waktu komputer Anda. Laporan mencakup tahun 2026. Kemarin berarti sehari sebelum laporan dibuat. Aktivitas dari pukul 22:00 hingga 04:59 dihitung sebagai 1 malam dengan tanggal saat malam itu dimulai. Total token mengikuti tanggal kalender, termasuk saat pergantian tahun.
- **Model** diurutkan berdasarkan jumlah token. Nama model menentukan kelompok penyedianya. Versi pertama dan terakhir mengikuti tanggal yang tercatat. Data harian saja tidak digunakan untuk menyimpulkan urutan versi dalam hari yang sama. Paket dihitung terpisah untuk setiap alat berdasarkan label dalam log. Hari dengan beberapa label dapat tercakup dalam beberapa paket. Buka detail paket untuk melihat tanggal dan versi. Rasi bintang berubah sesuai model dan beberapa model menggunakan ilustrasi yang sama. Galeri di kanan atas mencakup 14 keluarga model, termasuk potret klasik DeepSeek dengan gaun biru putih dan ekor paus di sebelah kanan. Model yang tidak dikenali tetap dihitung.
- Analisis **teks** menggunakan pesan pengguna yang dapat dikenali dari 7 klien di atas. Filter berupaya menyisihkan pesan alat, instruksi yang disisipkan, dan pesan agen. Materi yang ditempel dan otomatisasi tanpa penanda dapat lolos. Laporan pribadi menyimpan karakter Han yang paling sering muncul dan frasa berulang yang hanya terdiri dari karakter Han beserta jumlah kemunculannya. Frasa terdiri dari 2–18 karakter dalam pesan sepanjang maksimal 1.000 karakter dan dihitung sekali per pesan. Gunakan `--no-text` untuk melewati analisis ini.
- **Tugas** disimpulkan dari pesan pertama yang dapat dikenali di setiap utas utama Codex. Kategori menggambarkan maksud pengguna. Tingkat upaya penalaran dan mode kolaborasi memerlukan penanda eksplisit pada giliran utama. Panggilan alat dan subagen yang ditandai dihitung secara terpisah.
- **Pesan larut malam** diurutkan dari pukul 05:00 hingga 04:59 keesokan paginya. Jika waktunya sama, tanggal yang lebih baru diutamakan. Hanya pesan langsung dengan stempel waktu yang dikirim pada 2026 yang memenuhi syarat. Laporan menampilkan tanggal sebenarnya dan menghitung jumlah tanggal kalender yang berbeda dengan pesan antara pukul 00:00 dan 04:59. Model Codex hanya ditampilkan jika bukti dalam giliran tersebut konsisten. Halaman ini dilewati jika tidak ada pesan yang cocok atau jika `--no-text` digunakan. Stempel waktu penggunaan tidak pernah menggantikan waktu pesan.
- **Pekerjaan di latar belakang** menampilkan pengalihan tugas atau pemicu terjadwal paling larut yang dapat dikenali. Pemindai memeriksa penanda utas, asal, dan otomatisasi. Codex exec noninteraktif, eksekusi tanpa antarmuka, dan subagen dikecualikan dari masukan langsung. Beberapa alat menandai instruksi masuk sebagai pesan pengguna. Di memori, pemindai memasangkan instruksi keluar Codex dengan pesan yang diterima berdasarkan klien, ID sesi yang tersedia, urutan, rentang waktu 10 menit, serta kecocokan argumen untuk pesan singkat atau teks lengkap yang dinormalisasi untuk pesan lebih panjang. Setiap kecocokan hanya digunakan sekali. ID RPC saja tidak cukup. Pengalihan tugas singkat, log yang hilang, dan skrip lain dapat luput dari deteksi. Pemicu menunjukkan bahwa pekerjaan dimulai, tanpa menjamin pekerjaan selesai.
- **Hari puncak** menggabungkan penggunaan model yang sama di berbagai alat. Rata-rata hanya memperhitungkan hari aktif. Jika nilainya sama, hari atau jam yang lebih awal diutamakan. Telusuri 5 hari teratas atau pilih tanggal aktif mana pun di peta panas untuk melihat peringkat, model, dan alatnya. Grafik per jam hanya tersedia jika jumlah seluruh jam sama dengan total harian. Model teratas per jam hanya ditampilkan jika data model untuk jam tersebut lengkap. Total harian yang persis dan informasi waktu tetap tersimpan dalam laporan pribadi dan JSON lengkap. Peta panas opsional pada kartu menunjukkan aktivitas relatif.

## Perkiraan nilai penggunaan API dalam CNY

Kedua laporan memakai katalog luring [AgentRates](https://rates.modelcost-ai.com/) (`agentrates@0.3.0`, `2026-12-28.20`) dan perincian penggunaan yang tercatat untuk menaksir biaya dengan tarif dasar standar API. Penulisan cache memakai tarif jangka pendek. Laporan biaya merinci biaya per bulan, hari, model, alat, dan komponen biaya. Semua penggunaan yang tercatat masuk dalam total tahunan. Total biaya hanya mencakup penggunaan dengan data yang cukup untuk menentukan harga. Data gabungan tidak menunjukkan kondisi setiap permintaan sehingga tarif konteks panjang, waktu tertentu, dan akselerasi tidak berlaku. Nominal dari alat dan biaya langganan tidak ditambahkan. Periksa tagihan untuk biaya aktual.

[kurs tengah USD/CNY](https://www1.xinhuanet.com/fortune/20261231/84274289c8bb42bdbfc99fe53ad90667/c.html) · 2026-12-31 · 1 USD = 6.6988 CNY

Angka utama hanya mencakup penggunaan yang diketahui harganya. Kalkulator setahun penuh menggunakan tarif rata-rata penggunaan tersebut sebagai nilai awal yang dapat Anda ubah. Penggunaan tanpa data harga mungkin memiliki komposisi model atau cache yang berbeda.

## Harga, kinerja, dan kebiasaan

### Peringkat harga resmi untuk penggunaan setara · Hanya di perangkat ini

Bandingkan harga resmi dalam CNY per sejuta token berdasarkan proporsi input, pembacaan dan penulisan cache, serta output yang sudah dihitung biayanya. Penulisan cache memakai tarif standar jangka pendek tiap penyedia. Harga tidak mencerminkan kualitas jawaban.

**Kebiasaan penggunaan saya** · Hari aktif · Jumlah model yang digunakan · Porsi penggunaan model utama · Porsi penggunaan pada hari tersibuk

**Coba lain kali** · Letakkan materi panjang yang berulang di awal pertanyaan dan permintaan yang berubah di akhir. Bandingkan rasio hit cache pada percobaan berikutnya. Berikan beberapa tugas sejenis kepada dua model. Gunakan kriteria penerimaan yang sama, lalu catat jumlah percobaan ulang dan total biaya.

### [Kategori dan kompleksitas tugas](https://year.modelcost-ai.com/?lang=id#tasks)

Setiap percakapan utama Codex diklasifikasikan berdasarkan permintaan pertama yang Anda kirim di percakapan tersebut pada tahun itu. Sebelum tugas dikerjakan, kompleksitasnya diperkirakan dari kategori tugas, kedalaman analisis, tahapan, verifikasi, panjang teks, dan kode. Aturan ini paling baik mencakup permintaan dalam bahasa Mandarin dan Inggris.

**Kategori tugas** · Pemrograman · Penulisan · Riset · Data · Matematika · Penerjemahan · Perencanaan · Karya kreatif · Dukungan · Operasi · Pencarian informasi · Lainnya

**Kompleksitas permintaan pertama** · Rendah · Sedang · Tinggi · Belum diklasifikasikan

Penggunaan dan biaya berdasarkan harga resmi per percakapan hanya mencakup catatan yang dapat dikaitkan dengan percakapan utama. Topik bisa berubah. Percakapan yang memakai beberapa model dapat muncul di beberapa baris. Pesan lanjutan dan permintaan pengerjaan ulang memberi petunjuk tentang kebutuhan Anda.

**[Pelaksanaan tugas](https://year.modelcost-ai.com/?lang=id#execution)** · Median durasi per putaran · Pemanggilan alat · Kesalahan yang dilaporkan langsung oleh alat · Putaran subagen · Peralihan ke model ini

Data berasal dari catatan pelaksanaan tugas di Codex. Durasi bisa mencakup waktu tunggu. Berakhirnya putaran tidak berarti hasil tugas sudah diperiksa dan diterima. Kolom kosong berarti catatan belum cukup. Hanya pesan lanjutan Anda di percakapan utama Codex yang dihitung. Satu pesan bisa memiliki beberapa tujuan. Permintaan pemeriksaan atau konfirmasi tidak membuktikan bahwa hasil tugas sudah diperiksa dan diterima.

### [Perbandingan tugas sejenis](https://year.modelcost-ai.com/?lang=id#business)

Model · Harness · Paket langganan

Hanya satu kondisi yang berubah dalam setiap perbandingan. Opsi diurutkan dari biaya terendah per tugas yang diterima. Biaya mencakup percobaan yang gagal, dihentikan, atau diulang. Tugas dianggap langsung lolos jika hasilnya diterima pada percobaan pertama. Perbandingan hanya mencakup hasil yang tercatat dalam kelompok yang sama. Hasil setelah beralih opsi tidak dijamin sama.

- [Impor catatan penerimaan tugas ModelCost](../delivery-boards.md) · `--delivery-boards`
- [Tinjau penggunaan dan biaya per minggu dan per bulan](../period-report.md) · `scripts/period-report.mjs`
- [ModelCost Stats · 600 (207 + 393)](../feature-report.md) · `scripts/feature-report.py`
- [OpenCost Stats 0.5.0 · pool-v1](../pool-report.md) · `scripts/pool-report.py`

Buat laporan mingguan, laporan bulanan, dan perkiraan penggunaan dari laporan penggunaan dan biaya di perangkat Anda. Tidak ada berkas yang diunggah.

### [Peringkat berdasarkan hasil nyata komunitas](https://year.modelcost-ai.com/?lang=id#community)

Setiap opsi harus mencakup setidaknya 20 tugas sejenis dari minimal 5 sumber pada bulan yang sama, dengan kriteria penerimaan yang sama. Porsi tiap sumber maksimal 35%. Hanya data agregat komunitas yang telah diverifikasi yang ditampilkan. Di sini hanya ditampilkan data agregat yang tersedia untuk umum. Untuk melihat posisi Anda, pilih “Bandingkan dengan pengguna lain”.

**Bandingkan dengan pengguna lain** · Jika setidaknya 20 permintaan pertama telah diklasifikasikan, Anda dapat memilih untuk membagikan hanya 3 angka agregat, yaitu jumlah kategori, persentase permintaan berkompleksitas tinggi, dan ukuran sampel. Nama kategori, tugas spesifik, dan isi percakapan tidak dikirim. Perbandingan hanya mencakup permintaan pertama yang kategori dan kompleksitasnya sama-sama teridentifikasi.

### Biaya per tugas yang diterima · Opsional

[Impor catatan penerimaan tugas ModelCost](../modelcost-outcomes.md) · `--outcomes`

Bandingkan hanya dalam kelompok yang sama. Bagi total pengeluaran, termasuk biaya kegagalan dan percobaan ulang, dengan jumlah tugas yang diterima. Tafsirkan dengan hati-hati jika jumlah tugas kurang dari 10.

```sh
node cli.mjs --out my-year/with-outcomes --outcomes ../ModelCost/.local/outcomes.json
```

### Cara Anda menjelaskan tugas

Ringkasan lokal mencakup hingga 168 kolom, termasuk 12 kolom dasar. Profil permintaan pertama menampilkan hingga 10 aspek sesuai data yang tersedia. Berdasarkan pertanyaan pertama yang Anda tulis sendiri di setiap sesi utama Codex. Kategori bisa tumpang tindih. Persentase hanya dihitung dari catatan yang memiliki bukti pendukung.

Memberi materi atau contoh · Membagi tugas menjadi langkah atau menentukan urutan · Menetapkan kriteria penerimaan yang jelas · Membatasi cakupan perubahan · Meminta konfirmasi dulu atau membatasi tindakan · Menentukan format hasil akhir · Meminta pemeriksaan sumber · Membandingkan opsi atau menimbang untung rugi · Meminta beberapa putaran revisi · Mengizinkan pengambilan keputusan mandiri

[Kolom ringkasan lokal](../../src/request-stats.py) · Ekspor metrik lokal · `modelcost-local-2026.json`

### [Perbandingan tahunan 2026](../../worker/peers.md) · Perbandingan anonim

Partisipasi dalam perbandingan tahunan ModelCost bersifat sukarela dan terpisah dari peringkat tahunan publik. Hanya angka ringkasan yang Anda pilih di bawah ini yang diunggah. Percakapan, file, akun, biaya persis, dan tanggal tidak dikirim.

- Wajib · Hari aktif · Jumlah model yang digunakan · Porsi penggunaan model utama · Porsi penggunaan pada hari tersibuk
- Opsional · Rasio hit cache input · Harga satuan rata-rata Anda + Porsi output + Porsi penggunaan yang sudah dihitung biayanya (≥ 90%) · Menetapkan kriteria penerimaan yang jelas (%) + Sampel pertanyaan pertama (≥ 10)

**Bandingkan dengan pengguna lain → Pratinjau data perbandingan → Konfirmasi unggahan dan bandingkan**

Setiap indikator memerlukan setidaknya 10 catatan lain. Harga rata-rata hanya dibandingkan untuk catatan dengan biaya yang sudah dihitung untuk minimal 90% penggunaan dan porsi output dalam rentang yang sama. Persentase di bawah menunjukkan porsi catatan peserta lain dengan nilai lebih rendah dari Anda untuk tiap indikator, dibulatkan ke kelipatan 10 poin persentase terdekat. Sampel sukarela ini tidak mewakili semua pengguna. Nilai lebih tinggi atau lebih rendah tidak menunjukkan baik buruknya hasil.

Setelah ikut, Anda bisa melihat posisi Anda dalam kelompok. Anda bisa memperbarui atau menarik data di peramban ini. Menghapus data situs akan menghilangkan kredensial untuk mengelola data Anda.

Simpan file perbandingan · `modelcost-compare-2026.json` · [Kelola catatan perbandingan](https://year.modelcost-ai.com/?lang=id#peers)

## ModelCost dan VBTI

Jelajahi contoh tugas fiktif dengan informasi sensitif yang disamarkan di beranda untuk melihat perbedaan antara berbagi tugas guna membandingkan biaya dan membuat jurnal pribadi. Membuka contoh, berganti kategori, dan menyimpan jurnal tidak mengirim data apa pun.

[ModelCost Stats](https://github.com/Han-1413141/ModelCost/blob/main/modelcost-stats/i18n/README.id.md) 0.5.0 menggunakan `task-features/1.3`. Dari 600 kolomnya, 207 dapat menggunakan bukti yang tersedia saat permintaan diajukan. Alat mandiri ini juga menangani data pelaksanaan, biaya, dan penerimaan hasil. Untuk setiap percakapan utama Codex, Token Year menyaring permintaan pertama yang dapat dikenali pada 2026, lalu meneruskan hingga 8.192 unit kode UTF-16 dari permintaan itu ke Python melalui pipa lokal. Data yang disimpan mencakup jumlah kecocokan dan jumlah yang memenuhi syarat untuk 12 fitur Boolean, jumlah percakapan dan pemotongan teks, serta detail versi. Fitur dapat tumpang tindih dan tidak dapat membuktikan keberhasilan. Laporan tetap berfungsi jika Python tidak tersedia atau penguraian gagal. `--no-text` melewati langkah ini.

Sebagian kode [berlisensi MIT](../../public/opencost.LICENSE.txt) di `src/modelcost_stats/` dijalankan secara lokal. Hasil build situs tidak menyertakan Python atau statistik pribadi. Untuk membandingkan pekerjaan nyata, pilih tugas dengan cakupan dan kriteria penerimaan serupa, lalu tinjau bukti, biaya, dan opsi berbagi di ModelCost.

[Aturan VBTI](https://github.com/Han-1413141/ModelCost/blob/main/docs/vbti.md) lokal menggunakan sinyal yang tersedia mengenai agen, giliran, kedalaman, dan alat. Untuk penilaian lengkap, kunjungi [VBTI](https://modelcost-ai.com/vbti/test/?lang=id).

Untuk memberikan umpan balik pribadi, pilih 1 hari dan tinjau jurnal sebelum mengekspornya. Jurnal memuat tanggal, zona waktu, dan metrik agregat aktivitas Codex. Kategori tugas yang telah diverifikasi bersifat opsional dan dinonaktifkan secara default. Percakapan, jalur berkas, akun, ID sesi, jumlah token, dan nilai uang tidak disertakan. Validasi JSON secara lokal dengan `journal-prepare` di [klien ModelCost](https://github.com/Han-1413141/ModelCost/blob/main/docs/i18n/README.id.md#contribute). Kirim secara terpisah hanya setelah Anda mengonfirmasi pratinjau dan cakupan penyimpanan. Alur kerja ini terpisah dari papan peringkat.

## Bagikan kartu atau ikuti papan peringkat

Berkas HTML menyematkan skrip dan gambar serta memblokir permintaan data melalui jaringan. Anda bebas memilih apakah ingin berbagi.

**Kartu.** Buka menu berbagi dari sampul atau pemberhentian terakhir. Pilih kereta di bawah sinar bulan atau salah satu dari 14 pendamping AI. Jika tersedia, pendamping awal mengikuti model teratas Anda. Memilih karakter lain tidak mencerminkan penggunaan Anda. Kartu menampilkan total tahunan dalam bentuk singkat, jumlah hari aktif, dan kode QR yang dibuat secara lokal dan hanya mengarah ke beranda Token Year. Anda dapat memilih untuk menampilkan model atau keluarga model yang dikenali, jumlah malam aktif, dan peta panas relatif. Periksa pratinjau, lalu salin gambar untuk ditempel di WeChat atau simpan sebagai PNG berukuran 1200 × 1600. Tidak ada data yang dikirim secara otomatis. Potret memiliki ketentuan penggunaan nonkomersial tersendiri di bawah ini.

**Papan peringkat.** Buka papan peringkat dari sampul laporan. Laporan hanya meneruskan data agregat yang diusulkan ke jendela baru untuk ditinjau. Jika jendela pop-up diblokir, pilih `token-year-2026.entry.json` di situs. Peramban membacanya secara lokal. Pilihan Anda hanya dikirim ke API setelah Anda mengonfirmasinya.

Pilihan default mencakup jumlah token tahunan tanpa pembulatan, 1 model teratas beserta jumlah tokennya, jumlah hari aktif, serta durasi giliran utama Codex dalam menit jika tercatat. Durasi mencakup waktu tunggu dan menghitung setiap giliran paralel secara terpisah. Hanya nama model publik atau keluarga model yang dikenali yang ditampilkan. Batalkan pilihan model dan aktivitas untuk membagikan total saja. Pilihan Anda diingat saat memperbarui entri. Tanggal, percakapan, frasa, harga, analisis tugas, fitur ModelCost tidak dimuat di papan peringkat.

Papan peringkat mengurutkan entri sukarela berdasarkan jumlah token tahunan. Secara default, nama samaran dan total tahunan yang tepat ditampilkan untuk umum. Penyedia hosting menangani lalu lintas jaringan dan aplikasi tidak menyimpan alamat IP. Tidak ada cara untuk memastikan setiap orang hanya mengirim 1 entri atau angka yang dikirim sesuai dengan tagihan. Gunakan peramban yang sama untuk memperbarui atau menarik entri. Menghapus data situs dapat menghilangkan kredensial untuk mengelola entri Anda. Lihat [panduan papan peringkat](../../worker/README.md).

### [Tampilkan GitHub di papan peringkat](../../worker/identity.md) · Opsional

Secara default, identitas Anda anonim. Setelah Anda mengonfirmasi, semua orang bisa melihat nama pengguna GitHub dan data Anda di papan peringkat. Anda bisa menyembunyikannya kapan saja.

Tampilkan GitHub di papan peringkat → Masuk ke ModelCost → Periksa lagi setelah masuk → Konfirmasi publikasi nama pengguna GitHub

**Sembunyikan GitHub** · Menyembunyikan nama pengguna tidak menghapus entri. Setelah memperbarui entri, konfirmasi ulang untuk menampilkan nama.

## Pengembangan

```sh
npm test
npm run dev
npm run build
```

Buka `http://127.0.0.1:4326/`. Lingkungan pengembangan lokal menjalankan SQL Worker di memori dengan SQLite dan diatur ulang setiap kali dimulai ulang. `npm run demo` menghasilkan contoh fiktif yang selalu sama. Proses build memvalidasi Cloudflare Build Output dan mengemas situs publik serta Worker tanpa menerapkannya ke server.

Untuk [menghosting sendiri](../../worker/README.md), isi `reportHost` di `public/site.js` hanya dengan nama host Anda, lalu konfigurasikan D1 dan namespace pembatasan laju permintaan di `cloudflare.config.ts`. Nama default adalah `modelcost-token-year` untuk Worker dan `modelcost-year-2026` untuk D1. Terapkan migrasi dari `migrations/0001.sql` hingga `0009.sql` secara berurutan dengan melewati migrasi yang sudah diterapkan. Jalankan build, lalu publikasikan dengan `cf deploy --prebuilt`. Jika nama host berubah, buat ulang laporan dan kartu berbagi. Berkas HTML dan PNG yang sudah ada tetap mengarah ke tujuan lama.

## Kredit dan lisensi

Kode dan ilustrasi lanskap orisinal yang dibuat dengan AI menggunakan [lisensi MIT](../../LICENSE). Aset pihak ketiga tetap tunduk pada ketentuan masing-masing.

- Potret klasik berasal dari [seri AI karya ZipZipPipe](https://www.pixiv.net/artworks/148186519) dan [lanjutannya](https://www.pixiv.net/artworks/150718881). 上善无形 merancang karakter paus dan [甶丶](https://github.com/lmy414/ai-girl-stickers/issues/35) membuat kelinci MiMo. Pertahankan atribusi dan sumber. Hanya untuk penggunaan nonkomersial. Lihat [ketentuan potret](../../public/portraits.LICENSE.txt) untuk izin masing-masing karya, sumber dengan latar transparan, penghapusan latar belakang, dan konversi. Lisensi MIT tidak mencakup koleksi ini.
- Peringkat VBTI dan ilustrasi karakter merupakan karya [kontributor OpenCost](https://github.com/Han-1413141/ModelCost/tree/6cbcbd219098df8e6e33e016e0a159a131f15448/shared) dengan [lisensi MIT](../../public/opencost.LICENSE.txt).
- [qrcode-generator 2.0.4](https://github.com/kazuhikoarase/qrcode-generator) menyediakan `dist/qrcode.js` sebagai `public/qrcode.js` dengan [lisensi MIT](../../public/qrcode.LICENSE.txt).
- [Lobe Icons](https://github.com/lobehub/lobe-icons) menggunakan [lisensi MIT](../../public/icons.LICENSE.txt). Merek dagang merupakan milik pemiliknya masing-masing.
