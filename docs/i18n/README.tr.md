# Token Year · Türkçe

<details>
<summary>🌐 Diller (39)</summary>

[简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [Español](README.es.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [Français](README.fr.md) · [বাংলা](README.bn.md) · [Português](README.pt.md) · [Русский](README.ru.md) · [Bahasa Indonesia](README.id.md) · [اردو](README.ur.md) · [Deutsch](README.de.md) · [日本語](README.ja.md) · [ਪੰਜਾਬੀ](README.pa.md) · [मराठी](README.mr.md) · [తెలుగు](README.te.md) · **Türkçe** · [தமிழ்](README.ta.md) · [Tiếng Việt](README.vi.md) · [한국어](README.ko.md) · [Italiano](README.it.md) · [فارسی](README.fa.md) · [Kiswahili](README.sw.md) · [ગુજરાતી](README.gu.md) · [ไทย](README.th.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Bahasa Melayu](README.ms.md) · [Filipino](README.fil.md) · [Nederlands](README.nl.md) · [עברית](README.he.md) · [Hausa](README.ha.md) · [ಕನ್ನಡ](README.kn.md) · [മലയാളം](README.ml.md) · [አማርኛ](README.am.md) · [Română](README.ro.md) · [မြန်မာ](README.my.md) · [नेपाली](README.ne.md)

</details>

[Web sitesi](https://year.modelcost-ai.com/?lang=tr) · [Kaynak kodu](https://github.com/Han-1413141/token-year) · [Ayrıntılı kılavuz · en](../../README.md) · [Lisans · MIT](../../LICENSE)

Token Year, cihazınızdaki yapay zekâ oturum geçmişini 2026 yılına ait etkileşimli bir rapora dönüştürür.

En yoğun gününüzü bulun, saatlik kullanımı inceleyin ve en çok hangi modelleri kullandığınızı görün.

## Hızlı başlangıç

Oturumlarınızın kayıtlı olduğu bilgisayarı kullanın. Git, Node.js 24 ve npm kurun. İlk isteklerin isteğe bağlı analizi için Python 3.11 veya üzeri gerekir.

Bağımlılıkları kurmak için internet bağlantısı gerekir. Ardından oturum açmadan raporu çevrimdışı oluşturabilirsiniz.

```sh
git clone https://github.com/Han-1413141/token-year.git
cd token-year
npm ci
npm start
```

`my-year/token-year-2026.html` dosyasını Chrome veya Edge ile açın. Saatlik ayrıntıları görmek için ısı haritasında bir gün seçin.

İkinci çalıştırmada yeni bir çıktı dizini seçin. Bu örnekte mesaj analizi atlanır, ancak token sayımı için oturum olayları okunur.

```sh
node cli.mjs --out ./my-year/second --no-text
```

## Neler sayılır?

Toplamlara arka plandaki işler de dâhil olmak üzere kayıtlı girdi, çıktı ve önbellek kullanımı girer. Silinen dosyalar ve yalnızca bulutta bulunan oturumlar eksiklere yol açabilir.

Tahmini API maliyeti, fatura tutarınızdan farklı olabilir.

## Gizlilik

HTML ve tam JSON dosyalarını gizli tutun. Sıralamaya katılmayı seçerseniz yalnızca `my-year/token-year-2026.entry.json` dosyasını inceleyip gönderin.

## Yerel yapay zekâ asistanı için istem

Dosya içeriklerini ve terminal çıktılarını bilgisayarınızda tutan bir asistan kullanın. Aksi hâlde komutları kendiniz çalıştırın.

```text
https://github.com/Han-1413141/token-year adresindeki kılavuzu izleyerek 2026 Token Year raporumu bilgisayarımda oluştur.
Bağımlılıkları kontrol et, desteklenen yerel oturumları çevrimdışı tara ve HTML dosyasını aç.
Toplam token sayısını, en yoğun günümü, en çok kullandığım modeli ve kapsam eksiklerini özetle.
Verilerimi hiçbir yere gönderme ve sıralamaya katılma.
```

## İlgili proje

[ModelCost](https://modelcost-ai.com/?lang=tr) · [Kaynak kodu](https://github.com/Han-1413141/ModelCost)
