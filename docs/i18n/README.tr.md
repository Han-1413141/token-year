# Token Year · Yapay zekâyla geçen 2026 yılınız

<details>
<summary>🌐 Diller (39)</summary>

[简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [Español](README.es.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [Français](README.fr.md) · [বাংলা](README.bn.md) · [Português](README.pt.md) · [Русский](README.ru.md) · [Bahasa Indonesia](README.id.md) · [اردو](README.ur.md) · [Deutsch](README.de.md) · [日本語](README.ja.md) · [ਪੰਜਾਬੀ](README.pa.md) · [मराठी](README.mr.md) · [తెలుగు](README.te.md) · **Türkçe** · [தமிழ்](README.ta.md) · [Tiếng Việt](README.vi.md) · [한국어](README.ko.md) · [Italiano](README.it.md) · [فارسی](README.fa.md) · [Kiswahili](README.sw.md) · [ગુજરાતી](README.gu.md) · [ไทย](README.th.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Bahasa Melayu](README.ms.md) · [Filipino](README.fil.md) · [Nederlands](README.nl.md) · [עברית](README.he.md) · [Hausa](README.ha.md) · [ಕನ್ನಡ](README.kn.md) · [മലയാളം](README.ml.md) · [አማርኛ](README.am.md) · [Română](README.ro.md) · [မြန်မာ](README.my.md) · [नेपाली](README.ne.md)

</details>

[Token Year’ı açın](https://year.modelcost-ai.com/?lang=tr) · [ModelCost](https://modelcost-ai.com/?lang=tr) · [GitHub’da ModelCost](https://github.com/Han-1413141/ModelCost/blob/main/docs/i18n/README.tr.md)

Yapay zekâyla sohbet ederken en geç saat kaça kadar uyanık kaldınız? En çok hangi gün token kullandınız, hangi modele tekrar tekrar döndünüz? Token Year, bilgisayarınızdaki oturum geçmişini çevrimdışı okuyabileceğiniz bir 2026 raporuna dönüştürür.

![Ay ışığında bir tren](../../public/art/cover.webp)

Web sitesi ve çevrimdışı rapor, tarayıcı tercihlerinize göre dil seçer. Sağ üstteki 39 dil ve bölgesel dil seçeneğinden birini seçin veya URL’ye `?lang=en`, `?lang=zh` ya da `?lang=ja` ekleyin. Dili değiştirmek için yeniden tarama gerekmez. Kendi notlarınız yazdığınız dilde kalır.

<details>
<summary>Hızlı başlangıç</summary>

Oturumlarınızın kayıtlı olduğu bilgisayarı kullanın. Git, Node.js 24 ve npm kurun. İlk isteklerin isteğe bağlı analizi için Python 3.11 veya üzeri gerekir.

Bağımlılıkları kurmak için internet bağlantısı gerekir. Ardından oturum açmadan raporu çevrimdışı oluşturabilirsiniz.

```sh
git clone https://github.com/Han-1413141/token-year.git
cd token-year
npm ci
npm start
```

`my-year/token-year-2026.html` dosyasını Chrome veya Edge ile açın. Saatlik ayrıntıları görmek için ısı haritasında bir gün seçin.

Aynı taramada ayrıca `my-year/cost-year-2026.html` adlı ayrı bir maliyet raporu oluşturulur.

İkinci çalıştırmada yeni bir çıktı dizini seçin. Bu örnekte mesaj analizi atlanır, ancak token sayımı için oturum olayları okunur.

```sh
node cli.mjs --out ./my-year/second --no-text
```

### Neler sayılır?

Toplamlara arka plandaki işler de dâhil olmak üzere kayıtlı girdi, çıktı ve önbellek kullanımı girer. Silinen dosyalar ve yalnızca bulutta bulunan oturumlar eksiklere yol açabilir.

Tahmini API maliyeti, fatura tutarınızdan farklı olabilir.

### Liderlik tablosu

`my-year/token-year-2026.entry.json` · Yalnızca isteğe bağlı liderlik tablosuna uygun yıllık toplamlar, model ve etkinlik toplamları

### Yapay zekâ asistanı için istem

```text
https://github.com/Han-1413141/token-year adresindeki kılavuzu izleyerek 2026 Token Year raporumu bilgisayarımda oluştur.
Bağımlılıkları kontrol et, desteklenen yerel oturumları çevrimdışı tara ve token-year-2026.html dosyasını aç.
Toplam token sayısını, en yoğun günümü, en çok kullandığım modeli ve kapsam eksiklerini özetle.
Tek taramada token-year-2026.html ve cost-year-2026.html dosyalarını oluştur. İki raporu da açabileceğim tıklanabilir yerel bağlantılar ver.
Sıralamaya katılıp katılmayacağıma ben karar vereceğim.
```

</details>

## Raporunuzu oluşturun

**Davet metnini kopyala** · [Bilgisayarda aç](https://year.modelcost-ai.com/?lang=tr#generate)

Önce bir örneğe bakabilirsin. Bu bağlantıyı kendine gönder, ardından geçmişinin kayıtlı olduğu bilgisayarda aç.

Oturum geçmişinizin bulunduğu bilgisayara [Token Year](https://github.com/Han-1413141/token-year) projesini indirin veya klonlayın. Terminalde proje dizinini açın. Node.js 24 ve npm kullanın. İsteğe bağlı ilk istek analizi, Python 3.11+ ve standart kitaplığını kullanır. Bağımlılıkları kurmak için internet bağlantısı gerekir. Rapor oluşturulurken yerel günlükler bulundukları yerde okunur. İşlem çevrimdışı çalışır ve oturum açmayı gerektirmez.

```sh
npm ci
npm start
```

Chrome veya Edge’de `my-year/token-year-2026.html` dosyasını açın. Bölümler arasında geçmek için ok tuşlarını veya alttaki durakları kullanın. Tam değeri görmek için token sayısına tıklayın. Isı haritasına odaklanıp ok tuşlarıyla tarihler arasında gezinin. Ayrıntılar için etkin bir güne tıklayın veya Enter tuşuna basın. Saatleri tek tek incelemek için imleci grafik üzerinde gezdirin veya sol ve sağ ok tuşlarını kullanın.

| `my-year/` içindeki dosya | İçerik |
| --- | --- |
| `token-year-2026.html` | Kullanım raporu · Tek başına çalışan etkileşimli rapor · İsteğe bağlı (`--outcomes`) · Toplam harcama · Kabul edilen görev başına maliyet |
| `cost-year-2026.html` | Tahmini yıllık maliyet · AgentRates · İsteğe bağlı (`--outcomes`) · Toplam harcama · Kabul edilen görev başına maliyet |
| `token-year-2026.json` | Tüm istatistikler ve özel notlar |
| `token-year-2026.entry.json` | Yalnızca isteğe bağlı liderlik tablosuna uygun yıllık toplamlar, model ve etkinlik toplamları |
| `modelcost-summary.json` | 31 bölümde 789 alan · Kimlik bilgileri çıkarılmış görev özetleri · Python 3.11+ |
| `modelcost-summary.local.jsonl` | Tüm görev özetleri ve iş kalemleri · Yalnızca cihazında kullan, yükleme |

**Model kullanım geçmişi** · Yıllık Token raporu + Yıllık maliyet raporu

Modeller　/　İlk kullanım　/　Son kullanım　/　Kayıt olan gün sayısı　/　Token kullanımı　/　Tahmini maliyet

Modelin kullanıldığı günler vurgulanır. Saatler, rapor oluşturulurken geçerli olan yerel saat dilimine göre gösterilir.

Her çalıştırmada yeni bir çıktı dizini seçin. CLI mevcut raporların üzerine yazılmasını önler.

```sh
node cli.mjs --out ./my-year/second --no-text
node cli.mjs --home /path/to/profile --out ./my-year/another
```

Tarayıcı varsayılan olarak kullanıcı ana dizininizi kullanır ve Codex için `CODEX_HOME` ayarını dikkate alır. Mevcut bir profili seçmek için `--home` kullanın. Karakter sayıları, ifadeler, ilk istek kategorileri ve ilgili günlük ölçümleri dahil mesaj analizini atlamak için `--no-text` kullanın. Token sayımı için yine de oturum olaylarının ayrıştırılması gerekir.

### Yapay zekâ görev istatistiklerini paylaş

[600 temel alan + 189 ek alan.](../../docs/research-fields.csv)

Yıllık rapor varsayılan olarak 789 alanın özetini cihazında hazırlar. Ek bir komut çalıştırman gerekmez. Cihazındaki Codex ve Claude Code kayıtlarında koşulları sağlayan her ana oturum bir kez sayılır. `modelcost-summary.json` dosyası için Python 3.11 veya sonraki bir sürüm ve koşulları sağlayan en az 10 oturum gerekir. `--no-text` veya `--extra-only` seçeneğini kullanırsan özet oluşturulmaz.

İki rapordan birinde “[789 alanı önizle](https://year.modelcost-ai.com/research/?lang=tr)” bağlantısına tıkla. Önizleme boşsa rapor klasöründen `modelcost-summary.json` dosyasını seç. Denetim talimatlarını kopyalamak için “Bir yapay zekâ aracısından yükleme sürecini denetlemesini iste” bölümünü aç. JSON içeriğini kontrol et.

- **Gönderilenler** · Kaynak türü, görev kategorisi, önceden tahmin edilen karmaşıklık ve model ailesi ile araç çağrıları, yeniden denemeler, kullanım, maliyet, sonuçların kabulü ve diğer ölçütler için aralıklara göre kayıt sayıları. İstatistikler, tanınabilen ve kamuya açık olan model sürüm kodlarına ait aralıklara göre gruplandırılmış sayıları da içerir. İstatistikler, görev alt türleri, kod yapıları ve tanınabilen herkese açık API adları için aralıklara göre gruplandırılmış sayıları içerir. Projede özel olarak tanımlanan işlevlerin veya değişkenlerin adları gönderilmez. **Önizlemede bıraktığın, kimlik bilgileri çıkarılmış görev özetleri de gönderilir.**
- **Cihazında kalanlar** · Sohbetler, kod, dosya yolları, API anahtarları, hesaplar, oturum kimlikleri, kesin zaman damgaları, ayrıntılı faturalar, tek tek görev kayıtları ve yıllık raporun tamamı. Yazışma, kod, gizli anahtar, dosya yolu, bağlantı veya hesap bilgisi yapıştırma. Otomatik denetim bazı hassas bilgileri gözden kaçırabilir.

Her grupta en az 10 kayıt bulunur. Değerler aralıklara ayrılır. Her gruptaki ve her aralıktaki kayıt sayısı, 5’in en yakın katına aşağı yuvarlanır. 5’ten küçük sayılar gizlenir. `[]` verinin eksik olduğunu veya eşiğe ulaşılmadığını gösterir.

v2’de 789 sütun aynı kalır. İsteğe bağlı `group.links` alanı maliyet, süreç ve sonuç göstergelerinden oluşan 16 sabit çiftin kombinasyon sayılarını içerir. Cihazın yalnızca her iki değerin de aynı görevde kayıtlı olduğu durumları sayar. Her grupta en az 5 kez görülen kombinasyonlar kalır. Sayılar 5’in katlarına aşağı yuvarlanır. Tek tek ücretler ve görev kimlikleri gönderilmez. Sayılar belirli özetlerle eşleştirilmez. Eski dosyalar da kullanılabilir.

**Kimlik bilgileri çıkarılmış görev özetleri** · token-year, özgün metinden alıntı yapmadan cihazında önceden belirlenmiş Çince ifadelerle taslaklar oluşturur. Kapsama alınan her görev veya ana oturum için, metinler aynı olsa bile ayrı bir özet oluşturulur. Özetler yalnızca istatistik gruplarıyla ilişkilendirilir. Kullanıcı hesapları, tek tek görevlerin kimlikleri veya görev bazındaki verilerle ilişkilendirilmez. Bunları kendi dilinde yeniden yazabilirsin.

Taslaklar somut hedefi, sonraki istekleri ve önemli değişiklikleri açıklar. Son işlemin sonucu, teslim ve bağımsız kabul değerlendirmesi ayrı ayrı belirtilir. Komutlar, yollar, kimlik bilgileri, rapor ve günlük alıntıları kopyalanmaz.

Ayırt edilebilen iş kalemleri ayrı ayrı özetlenir ve bunları kaldırabilirsin (`units`, her biri 4–300 karakter olan 1–64 kayıt). Araç çağrıları yeni görev oluşturmaz. Maliyet ve genel kabul ana görev için bir kez sayılır.

Görevin amacını, kısıtları, izlediğin adımları ve doğrulama sonuçlarını açıkça yaz. Araçların hangi sırayla kullanıldığını, nelerin başarısız olduğunu, bunları nasıl düzelttiğini, sonucun kabul edilip edilmediğini ve sonrasında neler olduğunu belirt. Her özeti gözden geçir. Kişi, müşteri ve kurum içi proje adlarını ve bunların tanınmasını sağlayabilecek ayrıntıları kaldır.

**Sonuç ekle** · Kabul testi / Sonucun kullanımı · Seçimlerin kendi beyanın olarak bu özete Çince eklenir. Maliyet istatistikleri ve bağımsız kabul testi sonuçları değişmez.

Her özeti 12 ila 900 karakterlik tek satır düz metin olarak yaz. Korunan özet sayısı görünür ve her gruptaki yuvarlanmış görev sayısını en fazla 4 aşabilir. Toplam sınır 1.000.000 görev ve gruplandırılmış istatistikler için 256 KiB’dir. [v2 `briefs` · JSON (UTF-8) ≤ 8 MiB](../research.md#data-sources-and-limits)

Tüm özetler cihazında `modelcost-summary.local.jsonl` içinde saklanır. Bu dosyayı yükleme. 10 kayıttan azsa gönderim dosyası oluşturulmaz. 8 MiB aşılırsa yalnızca istatistikler eklenir.

Önizlemede özetleri düzenleyebilir, kaldırabilir veya yeni özetler ekleyebilirsin. Her birini kontrol ettikten sonra tek bir onayla gruplandırılmış istatistikleri ve sakladığın metinleri birlikte ModelCost’a, kamuya açık olmayan araştırmalarda kullanılmak üzere gönderebilirsin.

☐ Gönderilecek tüm özetleri gözden geçirdim ve hassas bilgi içermediklerini onaylıyorum. → **Onayla ve gönder**

**Tüm özetleri kaldır** · Yalnızca gruplandırılmış istatistikleri de gönderebilirsin. Tüm özetleri kaldırırsan hiç metin gönderilmez. İstatistikleri ve özetleri birlikte değiştirebilir veya geri çekebilirsin.

İstatistiklerini kendi beyanınla, gönüllü olarak paylaşırsın. Verilerin yayımlanmaz ve onları geri çekebilirsin. Yıllık sıralaman etkilenmez. Bu tarayıcı, gönderimini yönetmen için ayrı bir anahtar saklar. Site verilerini silersen veya bu tarayıcıya erişimini kaybedersen gönderdiğin istatistikleri değiştiremeyebilir ya da geri çekemeyebilirsin.

### Bu istemi bir yapay zekâ asistanına kopyalayın

> Önce gizlilik: Raporları bu cihazda oluştur. Açık kodu ve bağımlılıkları indirebilirsin. Önce programın ne gönderdiğini kontrol et. Konuşmaları, kayıtları, anahtarları, kullanımı, maliyetleri veya raporları yükleme ya da sohbete yapıştırma. İsteğe bağlı yüklemeleri atla, yerel olarak devam et. Gönderim zorunluysa veya içerik belirsizse o adımı çalıştırma ve nedenini söyle. Veri zaten gönderildiyse hemen dur ve yalnızca veri türlerini ve bilinen alıcıları bildir.
>
> Lütfen https://github.com/Han-1413141/token-year ile 2026 yılı token kullanım ve maliyet raporlarımı oluştur. README dosyasındaki talimatlara göre Node.js 24 ve isteğe bağlı olarak Python 3.11+ ortamlarını hazırla. node cli.mjs komutunu çalıştırıp erişilebilen tüm yapay zekâ araçlarındaki oturumları ve arşivleri bir araya getir. Yinelenen kayıtları kaldırdıktan sonra iki HTML raporunu, istatistikleri içeren JSON dosyasını ve token-year-2026.entry.json dosyasını kaydet. Toplam kullanımımı, zaman içinde hangi modelleri kullandığımı, kayıtlarda görünen abonelik planlarımı, en yoğun günümdeki görevleri ve o gün en çok kullandığım modeli, ayrıca dün kullanımın zirveye ulaştığı zamanı özetle. Kendi gönderdiğim mesajlar arasında gecenin en geç saatinde yazdığım mesajın tarihini, saatini ve o sırada ne yaptığımı da belirt. Asistanın devrettiği görevleri ve zamanlanmış görevleri ayrı ayrı listele. Konuşmaların bağlamını dikkate alarak --memories seçeneği ve yeni bir dizinle görevler hakkında kısa notlar ekle. Sık kullandığım ifadeleri, ilk sorularımın özelliklerini, akıl yürütme düzeyini ve VBTI sonuçlarını da incele. AgentRates tarafından yayımlanan fiyatlara göre maliyeti Çin yuanı cinsinden tahmin et. Her iki yıllık raporu da aç ve bana token-year-2026.html ile cost-year-2026.html dosyalarının yerel bağlantılarını ver. Sıralamaya katılıp katılmayacağıma kendim karar vereceğim.

## Tarama hangi verileri görebilir?

[Tokscale](https://github.com/junhoyeo/tokscale) 4.30.0, Claude Code, OpenCode, DeepSeek Harness, Cursor, Gemini CLI, Copilot, Antigravity, Qwen, Kimi, Trae ve WorkBuddy dahil çeşitli istemciler için çevrimdışı çalışır. Her gün için günlük ve saatlik toplamlar karşılaştırılır ve yalnızca bir kez sayılır. Synthetic, diğer istemcilerden çıkarılan bir kanaldır ve toplama ayrıca eklenmez. Codex ve SClaw için özel yerel ayrıştırıcılar kullanılır.

- Codex taraması `sessions`, `archived_sessions`, sıkıştırılmış arşivler ve taşınmış tarih dizinlerini kapsar. Yanıt kayıtlarına öncelik verir, yinelenenleri yanıt kimliğine göre ayıklar ve yanıt kaydı bulunan konuşmalardaki eski anlık görüntüleri atlar. Yalnızca eski biçimi kullanan oturumlarda `token_count` kullanılır. Karışık biçimler, eksik kimlikler veya bozuk günlükler eksik ya da çift sayıma yol açabilir.
- Toplamlar, arka plandaki işler ve alt ajanlar dahil olmak üzere kayıtlı girdi, çıktı ve önbellek etkinliğini kapsar. Toplama zaten dahil edilen akıl yürütme ve önbellek tokenları yalnızca bir kez sayılır. Bunlar kullanım kayıtlarıdır. Gerçek ücretler için sağlayıcının faturalarını kontrol edin.
- Yalnızca bulutta bulunan geçmiş, önbelleğe alınmamış Cursor kayıtları, eksik kullanım alanları ve silinmiş dosyalar boşluklara yol açabilir. İlk tarama büyükse zaman alabilir. Raporu açmadan önce taramanın bitmesini bekleyin.

### Başka bir araçtan veri aktarma

Saat dilimiyle birlikte zaman damgasını, istemciyi, modeli ve önceden hesaplanmış token toplamını belirtin. Mesaj metni gerekmez. Yalnızca taramada eksik kalan olayları ekleyin. İçe aktarma aracı farklı kaynaklardaki yinelenen kayıtları güvenilir biçimde ayıklayamaz.

Maliyeti tahmin etmek için `tokens` ekleyin. Kalemler çakışmamalı ve toplamları `total` değerine eşit olmalıdır. Eksik alanlar 0 sayılır. Yalnızca toplamı olan kayıtlar kullanıma dahil edilir ancak fiyatlandırılmaz.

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

Kaynakları birleştirmek için ilk komutu, yalnızca içe aktarılan verileri kullanmak için ikinci komutu kullanın.

```sh
node cli.mjs --extra usage.json --out my-year/combined
node cli.mjs --extra usage.json --extra-only --out my-year/import
```

## Özel notlar

`npm start` komutu ayrıca Codex, Claude Code, WorkBuddy, DSH, OpenCode, MiMo Code ve SClaw’da tanınabilen kullanıcı mesajlarından notlar oluşturur. Yalnızca kullanım verisi sunan istemciler de takvim ve zirve hesaplarına katılır. Anahtar sözcük kuralları ağırlıklı olarak Çince ve İngilizceyi kapsar. Otomatik notlarda önceden tanımlanmış konular, ayrıntı etiketleri, saatler ve mümkünse genişletilebilir bir zaman çizelgesi bulunur. Görevler yanlış sınıflandırılabilir.

- “Devam et” gibi kısa bir takip mesajı için aynı istemci ve konuşmadaki en fazla 12 saatlik bağlam kullanılabilir. Gece yarısı aşılırsa en erken bir önceki akşam 18:00’e kadar geri gidilir. Konu belirsizse rapor yalnızca saati gösterebilir.
- En yoğun günde sınıflandırılabilen her mesaj tek bir konuya yazılır. En sık geçen iki konu, neler konuştuğunuzu özetler. Mesaj sayıları her görevin kaç token kullandığını göstermez.
- Asistanlar arasındaki görev devirleri ve zamanlanmış işler, saatleri biliniyorsa ayrı gösterilir.

### Doğrulanmış ayrıntılar ekleyin

Tam JSON dosyanızdaki `activity.latestMessage`, `activity.background`, `peak` ve `dates[peak]` alanlarını yerel kayıtlarla karşılaştırın. Eşleşen bir veya daha fazla notu `.local/story.memories.json` gibi özel bir dosyaya kaydedin. Aşağıdaki örnek kurgusaldır.

```json
{
  "latest": {
    "date": "2026-03-08", "minute": 85, "client": "codex",
    "title": "Son birkaç piksel",
    "summary": "Tren peronu geçti. Duruş işaretini kaydırınca tren lambanın altında durdu.",
    "steps": [["01:12", "Sapmayı bulmak için treni yavaşlattım."], ["01:25", "Yeni işareti denedim."]]
  },
  "background": {
    "date": "2026-04-06", "minute": 167, "client": "dsh", "kind": "relay",
    "title": "Son fotoğraf grubu",
    "summary": "Albüm dizini bir asistandan diğerine geçti. Birkaç tarihin daha kontrol edilmesi gerekiyordu.",
    "steps": [["02:47", "İkinci asistan dizini teslim aldı."]]
  },
  "peak": {
    "date": "2026-08-15", "total": 2000000,
    "title": "Cumartesi fotoğrafları",
    "summary": "Kopyaları sildim ve tren biletlerinden fotoğraf makinesinin saatini kontrol ettim.",
    "steps": [["10:00", "Yinelenen fotoğrafları birleştirdim."], ["15:10", "Bir kapak seçtim."]],
    "groups": [["Fotoğraf düzenleme", 1200000], ["Albüm sayfaları", 500000]]
  }
}
```

```sh
node cli.mjs --memories .local/story.memories.json --out my-year/with-notes
```

Başlangıçta kullandığınız `--home` ve `--extra` seçeneklerini tekrar kullanın. Tarih, dakika, istemci, arka plan türü veya zirve toplamı yeni taramayla eşleşmezse CLI durur. `--memories` ile `--no-text` birlikte kullanılamaz.

- `minute` yerel saatle gece yarısından itibaren geçen dakika sayısıdır. `latest` yalnızca doğrudan kullanıcı girdisi, `background` ise `relay` veya `schedule` olayı için kullanılır. `relayed` içeren eski notları yeniden kontrol edin, bu alanı kaldırın ve notları yeniden sınıflandırın. İki zaman çizelgesi de kendi olayının ötesine geçemez. 05:00’ten önceki olaylarda, bir önceki akşam 18:00 ve sonrasını belirtmek için `前晚 22:40` örneğindeki ön eki aynen kullanın.
- Başlıklar en fazla 24, özetler 110 karakter olabilir. İsteğe bağlı `steps` alanı, saatleri kesin olarak artan sırada, her biri en fazla 124 karakterlik 1–4 kayıt alır. Adımlı bir zirve kaydında, benzersiz adları en fazla 20 karakterden oluşan, birbiriyle örtüşmeyen en fazla üç `groups` grubu bulunabilir. Önce yinelenen yanıtları ayıklayın, ardından aynı günün alt görevlerini ana konuşmalarına kadar izleyin. Belirsiz kullanımı herhangi bir göreve atamayın. Doğrulama işlemi biçimi ve toplamı denetler. Bilgileri özgün kayıtlarla karşılaştırın.
- Notlar tam HTML ve JSON dosyalarında kalır. Kartlar, liderlik tablosu kayıtları ve tek günlük VBTI günlükleri not içermez.

## Sayılar ne anlama geliyor?

1 trilyon, 1.000 B’ye eşittir. B milyar, M milyon, K ise bin anlamına gelir. Sıralamada tam sayılar yuvarlanmadan kullanılır.

- **Tarihler** bilgisayarınızın saat dilimine göre belirlenir. Rapor 2026 yılını kapsar. Dün, raporun oluşturulduğu günden bir önceki gündür. 22:00 ile ertesi sabah 04:59 arasındaki etkinlik tek bir gece sayılır ve gecenin başladığı tarihe yazılır. Yıl değişse bile token toplamları takvim günlerine göre hesaplanır.
- **Modeller** token sayısına göre sıralanır. Sağlayıcı aileleri model adlarından belirlenir. İlk ve son sürümler kayıt tarihlerine göre gösterilir. Yalnızca günlük kayıtlar varsa aynı gün içindeki sürümlerin sırası hakkında varsayım yapılmaz. Planlar, kayıtlardaki etiketlere göre her araç için ayrı ayrı sayılır. Birden çok etiket taşıyan günler birden fazla planda görünebilir. Tarih ve sürümleri görmek için plan ayrıntılarını açın. Takımyıldız modele göre değişir. Bazı modeller aynı görseli paylaşır. Sağ üstteki galeri 14 aileyi kapsar. Mavi beyaz elbisesi ve sağındaki balina kuyruğuyla klasik DeepSeek portresi de galeride yer alır. Tanınmayan modeller de hesaba katılır.
- **Metin** analizinde yukarıdaki yedi istemcide kullanıcıya ait olduğu belirlenebilen mesajlar kullanılır. Filtreler araçları, sonradan eklenen talimatları ve ajanları ayıklamaya çalışır. Yapıştırılan içerikler ve işaretlenmemiş otomatik mesajlar filtreden geçebilir. Özel raporda en sık kullanılan Han karakteri ve yalnızca Han karakterlerinden oluşan en sık tekrarlanan ifade, sayılarıyla birlikte saklanır. En fazla 1.000 karakterlik mesajlarda 2–18 karakter uzunluğundaki ifadeler aranır ve her ifade mesaj başına bir kez sayılır. Bu analizi atlamak için `--no-text` kullanın.
- **Görevler** her ana Codex konuşmasında tanınabilen ilk mesajdan çıkarılır. Kategoriler kullanıcının amacını belirtir. Akıl yürütme düzeyinin ve iş birliği modlarının belirlenebilmesi için ana konuşma turunda bunların açıkça işaretlenmiş olması gerekir. Araç çağrıları ve işaretli alt ajanlar ayrı ayrı sayılır.
- **Gece geç saatlerdeki mesajlar** 05:00’ten ertesi sabah 04:59’a kadar sıralanır. Saatler eşitse daha yakın tarih seçilir. Yalnızca 2026’da doğrudan gönderilen, zaman damgalı mesajlar dikkate alınır. Rapor mesajın gerçek tarihini gösterir ve 00:00 ile 04:59 arasında mesaj gönderilen farklı takvim günlerini sayar. Codex modeli yalnızca aynı konuşma turundaki kanıtlar birbiriyle tutarlıysa gösterilir. Eşleşen mesaj yoksa veya `--no-text` kullanılırsa bu sayfa atlanır. Kullanım kayıtlarının zaman damgaları hiçbir zaman mesajların yerine kullanılmaz.
- **Arka plandaki işler** bölümünde tespit edilebilen en son görev devri veya zamanlanmış tetikleme gösterilir. Tarayıcı konuşma, kaynak ve otomasyon işaretlerini inceler. Etkileşimsiz Codex exec çalıştırmalarını, arayüzsüz çalıştırmaları ve alt ajanları doğrudan kullanıcı girdisi olarak saymaz. Bazı araçlar gelen talimatları kullanıcı mesajı olarak işaretler. Tarayıcı, Codex’ten gönderilen talimatları alınan mesajlarla bellekte eşleştirir. İstemciyi, mevcut oturum kimliklerini, sırayı ve on dakikalık zaman aralığını dikkate alır. Kısa mesajlarda bağımsız değişkenlerin, uzun mesajlarda ise normalleştirilmiş tam metnin eşleşmesini arar. Her eşleşme yalnızca bir kez kullanılır. RPC kimlikleri tek başına yeterli değildir. Kısa görev devirleri, eksik kayıtlar ve diğer betikler nedeniyle bazı işlemler tespit edilemeyebilir. Tetikleme, işin başladığını gösterir. Tamamlandığını garanti etmez.
- **En yoğun günler** hesaplanırken farklı araçlarda aynı modele ait kullanımlar toplanır. Ortalamalara yalnızca etkin günler katılır. Eşitlik durumunda daha erken gün veya saat öne geçer. En yoğun beş günü inceleyebilir veya ısı haritasında etkin bir tarih seçerek o günün sırasını, modellerini ve araçlarını görebilirsiniz. Saatlik grafikler yalnızca saatlerin toplamı günlük kullanıma eşitse gösterilir. Bir saatin lider modelini belirlemek için o saatteki tüm kullanımın hangi modellere ait olduğu bilinmelidir. Kesin günlük toplamlar ve saatler özel raporda ve tam JSON dosyasında kalır. Kartlara isteğe bağlı olarak eklenen ısı haritaları göreli etkinliği gösterir.

## CNY cinsinden tahmini API değeri

İki rapor da [AgentRates](https://rates.modelcost-ai.com/) (`agentrates@0.3.0`, `2026-12-28.20`) çevrimdışı kataloğunu ve kayıtlı kullanım bileşenlerini kullanarak standart temel API tarifesi üzerinden maliyeti tahmin eder. Önbelleğe yazma için kısa süreli tarife geçerlidir. Maliyet raporu tutarları aya, güne, modele, araca ve maliyet kalemine göre gösterir. Kayıtlı kullanımın tamamı yıllık toplama dahildir. Toplam maliyet yalnızca fiyatı hesaplamak için yeterli veri bulunan kullanımı kapsar. Toplamlar her isteğin koşullarını göstermediği için uzun bağlam, saat dilimi ve hızlandırma tarifeleri uygulanmaz. Araçlardan gelen tutarlar ve abonelik ücretleri eklenmez. Gerçek tutarı faturanızdan kontrol edin.

[USD/CNY merkez kurunu](https://www1.xinhuanet.com/fortune/20261231/84274289c8bb42bdbfc99fe53ad90667/c.html) · 2026-12-31 · 1 USD = 6.6988 CNY

Ana tutar yalnızca fiyatı bilinen kullanımı kapsar. Yıllık hesaplayıcı başlangıçta bu kullanımın ortalama birim fiyatını kullanır. Bu değeri değiştirebilirsiniz. Fiyatı bilinmeyen kullanımda modellerin veya önbellek kullanımının dağılımı farklı olabilir.

## Fiyat/performans ve alışkanlıklar

### Aynı kullanımda liste fiyatı sıralaması · Yalnızca bu cihazda

Milyon token başına liste fiyatlarını Çin yuanı cinsinden karşılaştırıyoruz. Fiyatı bilinen kullanımınızdaki girdi, önbellekten okuma, önbelleğe yazma ve çıktı oranlarını esas alıyoruz. Yazma için her sağlayıcının varsayılan kısa süreli tarifesini kullanıyoruz. Fiyat, yanıt kalitesini göstermez.

**Kullanım alışkanlıklarım** · Aktif gün sayısı · Kullanılan model sayısı · En çok kullanılan modelin payı · En yoğun günün kullanımdaki payı

**Bir dahaki sefere deneyin** · Tekrarlanan uzun metinleri isteğin başına, değişen gereksinimleri sonuna koyun. Bir sonraki istekte önbellek isabet oranını karşılaştırın. Aynı türden birkaç görevi iki modele de verin. Aynı kabul ölçütlerini kullanın, yeniden deneme sayısını ve toplam maliyeti kaydedin.

### [Görev türü ve karmaşıklığı](https://year.modelcost-ai.com/?lang=tr#tasks)

Her ana Codex sohbeti, o yıl sizin sorduğunuz ilk soruya göre sınıflandırılır. Karmaşıklık, işe başlamadan önce görev türü, beklenen analiz derinliği, adımlar, doğrulama ihtiyacı, uzunluk ve kod gereksinimine göre tahmin edilir. Kurallar Çince ve İngilizcede daha kapsamlıdır.

**Görev türü** · Programlama · Yazma · Araştırma · Veri · Matematik · Çeviri · Planlama · Yaratıcı üretim · Destek · İşlemler · Bilgi arama · Diğer

**İlk sorunun karmaşıklığı** · Düşük · Orta · Yüksek · Sınıflandırılmamış

Sohbete göre gruplandırılan kullanım ve liste fiyatlarına yalnızca ana sohbetle eşleştirilebilen kayıtlar dahildir. Konu sonradan değişebilir. Birden çok model kullanılan sohbetler birden fazla satırda görünebilir. Ek sorular ve yeniden yapma istekleri ihtiyaçlara işaret eder.

**[Görev yürütme](https://year.modelcost-ai.com/?lang=tr#execution)** · Medyan tur süresi · Araç çağrıları · Araçların açıkça bildirdiği hatalar · Alt ajan turları · Bu modele geçiş sayısı

Veriler, Codex’in görev sırasında kaydettiği olaylara dayanır. Sürelere bekleme süresi de dahil olabilir. Bir turun bitmesi, işin kontrolden geçip kabul edildiği anlamına gelmez. Boş alanlar için yeterli kayıt yoktur. Yalnızca ana Codex sohbetlerinde ilk mesajınızdan sonra yazdıklarınız sayılır. Bir mesajın birden fazla amacı olabilir. Kontrol istemeniz veya bir şeyi onaylamanız, işin kontrolden geçip kabul edildiğini göstermez.

### [Benzer görevleri karşılaştır](https://year.modelcost-ai.com/?lang=tr#business)

Model · Harness · Abonelik planı

Her seferinde tek bir koşul değişir. Seçenekler, kabul edilen görev başına maliyete göre düşükten yükseğe sıralanır. Başarısız, yarıda bırakılan ve tekrarlanan denemeler de maliyete dahildir. İlk denemede başarı için görevin daha ilk denemede kontrolden geçip kabul edilmesi gerekir. Yalnızca aynı grupta kaydedilen sonuçlar karşılaştırılır. Başka bir seçeneğe geçince aynı sonuçları alacağınız garanti edilmez.

- [ModelCost kabul kayıtlarını içe aktar](../delivery-boards.md) · `--delivery-boards`
- [Haftalık ve aylık kullanım ve maliyetleri inceleyin](../period-report.md) · `scripts/period-report.mjs`
- [ModelCost Stats · 600 (207 + 393)](../feature-report.md) · `scripts/feature-report.py`
- [OpenCost Stats 0.5.0 · pool-v1](../pool-report.md) · `scripts/pool-report.py`

Cihazınızdaki kullanım ve maliyet raporundan haftalık ve aylık raporlar ile kullanım tahminleri oluşturun. Dosyalar yüklenmez.

### [Topluluğun gerçek kullanım sıralaması](https://year.modelcost-ai.com/?lang=tr#community)

Her seçenek için aynı ayda, aynı türde ve aynı kabul koşullarına tabi en az 20 görev gerekir. Veriler en az 5 kaynaktan gelmeli ve tek bir kaynağın payı %35’i geçmemelidir. Yalnızca topluluğa ait doğrulanmış özet veriler gösterilir. Burada yalnızca herkese açık toplu veriler gösterilir. Kendi konumunuzu görmek için “Başkalarıyla karşılaştır” seçeneğini seçin.

**Başkalarıyla karşılaştır** · En az 20 ilk soru sınıflandırıldığında paylaşım yapmayı seçebilirsiniz. Yalnızca görev türü sayısı, yüksek karmaşıklıktaki soruların oranı ve örneklem büyüklüğünden oluşan üç toplu değer gönderilir. Tür adları, görev ayrıntıları ve sohbetler gönderilmez. Karşılaştırmaya yalnızca hem türü hem de karmaşıklığı belirlenmiş ilk sorular dahil edilir.

### Kabul edilen görev başına maliyet · İsteğe bağlı

[ModelCost kabul kayıtlarını içe aktar](../modelcost-outcomes.md) · `--outcomes`

Yalnızca aynı grup içinde karşılaştırın. Başarısız denemeler ve tekrarlar dahil toplam harcamayı kabul edilen görev sayısına bölüyoruz. 10’dan az görev varsa sonuçları dikkatle yorumlayın.

```sh
node cli.mjs --out my-year/with-outcomes --outcomes ../ModelCost/.local/outcomes.json
```

### Görevleri nasıl tarif ediyorsunuz?

Yerel özet, 12 temel alan dahil en fazla 168 alan içerir. İlk isteklerin profili, mevcut verilere göre en fazla 10 boyutu gösterir. Codex’te her ana sohbette gönderdiğiniz ilk isteği inceliyoruz. Bir istek birden çok kategoriye girebilir. Oranlara yalnızca ilgili gösterge için yeterli veri içeren kayıtlar dahil edilir.

Kaynak materyal veya örnek verme · Adımları veya sırayı belirleme · Kabul ölçütlerini açıkça belirtme · Değişiklik kapsamını sınırlama · Ön onay isteme veya işlemleri sınırlama · Teslim biçimini belirtme · Kaynak doğrulaması isteme · Seçenekleri veya artı ve eksileri karşılaştırma · Birden çok düzeltme turu isteme · Bağımsız karar vermeye izin verme

[Cihazda hesaplanan özet göstergeler](../../src/request-stats.py) · Yerel göstergeleri dışa aktar · `modelcost-local-2026.json`

### [2026 yıllık karşılaştırması](../../worker/peers.md) · Anonim karşılaştırma

ModelCost yıllık karşılaştırmasına katılım gönüllüdür ve herkese açık yıllık sıralamadan bağımsızdır. Yalnızca aşağıda seçtiğiniz sayısal özetler yüklenir. Sohbetler, dosyalar, hesap bilgileri, kesin harcama tutarları veya tarihler gönderilmez.

- Zorunlu · Aktif gün sayısı · Kullanılan model sayısı · En çok kullanılan modelin payı · En yoğun günün kullanımdaki payı
- İsteğe bağlı · Girdide önbellek isabet oranı · Ortalama birim fiyatınız + Çıktı payı + Fiyatı bilinen token oranı (≥ 90%) · Kabul ölçütlerini açıkça belirtme (%) + Örneklemdeki ilk istekler (≥ 10)

**Başkalarıyla karşılaştır → Karşılaştırma verilerini önizle → Yüklemeyi onayla ve karşılaştır**

Her gösterge için en az 10 başka kayıt gerekir. Ortalama fiyat karşılaştırmasına yalnızca tokenlarının en az %90’ının fiyatı bilinen ve çıktı payı sizinkiyle aynı aralıkta olan kayıtlar girer. Aşağıdaki oranlar, ilgili değerin sizinkinden düşük olduğu diğer kayıtların payını gösterir. Oranlar en yakın 10 yüzde puanına yuvarlanır. Gönüllü katılımcılar tüm kullanıcıları temsil etmez. Yüksek veya düşük değerler tek başına iyi ya da kötü anlamına gelmez.

Katıldıktan sonra grubunuzdaki yerinizi görebilirsiniz. Verilerinizi bu tarayıcıdan güncelleyebilir veya geri çekebilirsiniz. Site verilerini silerseniz kaydınızı yönetmek için gereken anahtarı kaybedersiniz.

Karşılaştırma dosyasını kaydet · `modelcost-compare-2026.json` · [Karşılaştırma kaydını yönet](https://year.modelcost-ai.com/?lang=tr#peers)

## ModelCost ve VBTI

Maliyet karşılaştırması için görev paylaşmanın özel günlük tutmaktan nasıl ayrıldığını görmek için ana sayfadaki hassas bilgileri gizlenmiş kurgusal görevi inceleyin. Örnekleri açtığınızda, kategori değiştirdiğinizde veya günlük kaydettiğinizde hiçbir veri gönderilmez.

[ModelCost Stats](https://github.com/Han-1413141/ModelCost/blob/main/modelcost-stats/i18n/README.tr.md) 0.5.0, `task-features/1.3` sürümünü kullanır. Toplam 600 alanın 207’sinde istek anında mevcut kanıtlardan yararlanılabilir. Bağımsız araç ayrıca yürütme, maliyet ve kabul verilerini işler. Token Year, her ana Codex konuşmasında 2026’ya ait tanınabilen ilk isteği filtreler ve bunun en fazla 8.192 UTF-16 kod birimini yerel bir veri kanalı üzerinden Python’a iletir. 12 mantıksal özelliğin her biri için eşleşme ve değerlendirmeye uygun kayıt sayılarını, konuşma ve kırpma sayılarını ve sürüm ayrıntılarını saklar. Özellikler örtüşebilir ve başarıyı kanıtlamaz. Python yüklü olmasa veya ayrıştırma başarısız olsa bile rapor çalışır. `--no-text` bu adımı atlar.

`src/modelcost_stats/` dizinindeki [MIT lisanslı](../../public/opencost.LICENSE.txt) alt küme yerel olarak çalışır. Site derlemesine Python ve kişisel istatistikler dahil edilmez. Gerçek bir karşılaştırma için kapsamı ve kabul ölçütleri benzer görevler seçin. ModelCost’ta kanıtları, maliyetleri ve paylaşım seçeneklerini inceleyin.

Yerel [VBTI kuralları](https://github.com/Han-1413141/ModelCost/blob/main/docs/vbti.md) ajanlar, konuşma turları, derinlik ve araçlarla ilgili mevcut göstergeleri kullanır. Tam değerlendirme için [VBTI](https://modelcost-ai.com/vbti/test/?lang=tr) sayfasını ziyaret edin.

Özel geri bildirim için bir gün seçin ve dışa aktarmadan önce günlüğü inceleyin. Günlükte tarih, saat dilimi ve toplu Codex etkinlik ölçümleri bulunur. Doğrulanmış görev kategorilerini eklemek isteğe bağlıdır ve bu seçenek varsayılan olarak kapalıdır. Konuşmalar, yollar, hesaplar, oturum kimlikleri, token sayıları ve tutarlar dahil edilmez. JSON dosyasını [ModelCost istemcisindeki](https://github.com/Han-1413141/ModelCost/blob/main/docs/i18n/README.tr.md#contribute) `journal-prepare` komutuyla yerel olarak doğrulayın. Önizlemeyi ve hangi verilerin saklanacağını onayladıktan sonra ayrı bir adımda gönderin. Bu işlem liderlik tablosundan bağımsızdır.

## Kart paylaşın veya liderlik tablosuna katılın

Betikler ve görseller HTML dosyasına gömülüdür. Dosya ağ üzerinden veri isteklerini engeller. Paylaşım isteğe bağlıdır.

**Kartlar.** Kapaktan veya son duraktan paylaşım ekranını açın. Ay ışığındaki treni ya da 14 yapay zekâ yol arkadaşından birini seçin. Varsa en çok kullandığınız modele karşılık gelen yol arkadaşı varsayılan olarak seçilir. Başka bir karakter seçmeniz kullanımınız hakkında bilgi vermez. Kartlarda kısaltılmış yıllık toplam, etkin gün sayısı ve yalnızca Token Year ana sayfasına yönlendiren, yerel olarak oluşturulmuş bir QR kodu bulunur. Tanınan bir modeli veya model ailesini, etkin gece sayısını ve göreli ısı haritasını isterseniz ekleyebilirsiniz. Önizlemeyi inceleyin. Görseli WeChat’e yapıştırmak için kopyalayın veya 1200 × 1600 boyutunda PNG olarak kaydedin. Hiçbir şey otomatik olarak gönderilmez. Portreler için aşağıda ayrı ticari olmayan kullanım koşulları yer alır.

**Liderlik tablosu.** Tabloyu rapor kapağından açın. Rapor, incelemeniz için yeni pencereye yalnızca paylaşıma aday toplu verileri aktarır. Açılır pencereler engelleniyorsa sitede `token-year-2026.entry.json` dosyasını seçin. Tarayıcı bu dosyayı yerel olarak okur. Seçiminiz yalnızca onayınızdan sonra API’ye gönderilir.

Varsayılan seçim yıllık token sayınızın tam değerini, en çok kullandığınız tek modeli ve token sayısını, etkin gün sayısını ve varsa ana Codex konuşma turlarında kaydedilen dakika sayısını içerir. Bekleme süreleri dahildir ve paralel turlar ayrı ayrı sayılır. Yalnızca herkese açık model adları veya tanınabilen model aileleri gösterilir. Yalnızca toplamı paylaşmak için model ve etkinlik seçeneklerinin işaretini kaldırın. Güncellemelerde seçimleriniz korunur. Tarihler, sohbetler, ifadeler, fiyatlar, görev analizi, ModelCost özellikleri tabloda yer almaz.

Tablo, gönüllü olarak paylaşılan kayıtları yıllık token sayısına göre sıralar. Varsayılan olarak takma ad ve yılın kesin toplamı herkese gösterilir. Ağ trafiğini barındırma sağlayıcısı yönetir. Uygulama IP adreslerini saklamaz. Her kişinin yalnızca bir kayıt gönderdiği veya faturalandırmanın doğru olduğu doğrulanamaz. Kaydınızı güncellemek veya geri çekmek için aynı tarayıcıyı kullanın. Site verilerini temizlerseniz kaydınızı yönetmek için gereken kimlik bilgisini kaybedebilirsiniz. [Liderlik tablosu kılavuzuna](../../worker/README.md) bakın.

### [Sıralamada GitHub adımı göster](../../worker/identity.md) · İsteğe bağlı

Varsayılan olarak anonimsiniz. Onay verirseniz GitHub kullanıcı adınızı ve sıralamadaki verilerinizi herkes görebilir. Adınızı dilediğiniz zaman gizleyebilirsiniz.

Sıralamada GitHub adımı göster → ModelCost’a giriş yap → Girişten sonra tekrar kontrol et → GitHub kullanıcı adımın yayımlanmasını onayla

**GitHub adımı sıralamada gizle** · Kullanıcı adınızı gizlediğinizde kaydınız kalır. Kaydı güncelledikten sonra adın görünmesi için yeniden onaylayın.

## Geliştirme

```sh
npm test
npm run dev
npm run build
```

`http://127.0.0.1:4326/` adresini açın. Yerel geliştirme ortamında Worker’ın SQL sorguları SQLite ile bellekte çalıştırılır. Yeniden başlatıldığında veriler sıfırlanır. `npm run demo` sabit bir kurgusal örnek oluşturur. Derleme işlemi Cloudflare Build Output’u doğrular ve herkese açık site ile Worker’ı dağıtıma göndermeden paketler.

[Kendi sunucunuzda barındırmak](../../worker/README.md) için `public/site.js` dosyasındaki `reportHost` değerine yalnızca ana makine adınızı girin. D1’i ve istek hızı sınırlandırma ad alanını `cloudflare.config.ts` dosyasında yapılandırın. Varsayılan adlar Worker için `modelcost-token-year`, D1 için `modelcost-year-2026` şeklindedir. `migrations/0001.sql` ile `0008.sql` arasındaki geçişleri ilk ve son dosya dahil sırayla uygulayın. Daha önce uygulanmış geçişleri atlayın. Derledikten sonra `cf deploy --prebuilt` ile yayımlayın. Ana makine adını değiştirirseniz raporları ve paylaşım kartlarını yeniden oluşturmanız gerekir. Mevcut HTML ve PNG dosyaları eski adrese yönlendirmeye devam eder.

## Katkıda bulunanlar ve lisanslar

Kod ve yapay zekâyla oluşturulan özgün manzaralar [MIT lisansı](../../LICENSE) kapsamındadır. Üçüncü taraflara ait içerikler kendi koşullarına tabidir.

- Klasik portreler [ZipZipPipe’ın yapay zekâ serisinden](https://www.pixiv.net/artworks/148186519) ve [devamından](https://www.pixiv.net/artworks/150718881) alınmıştır. Balina karakterini 上善无形 tasarladı, MiMo tavşanını ise [甶丶](https://github.com/lmy414/ai-girl-stickers/issues/35) oluşturdu. Eser sahiplerinin adlarını ve kaynakları koruyun. Yalnızca ticari olmayan kullanıma izin verilir. Her eser için verilen izinler, şeffaf arka planlı kaynaklar, arka plan kaldırma ve dönüştürme hakkında bilgi için [portre kullanım koşullarına](../../public/portraits.LICENSE.txt) bakın. MIT lisansı bu koleksiyonu kapsamaz.
- VBTI sıralama ve karakter görselleri [OpenCost’a katkıda bulunanlar](https://github.com/Han-1413141/ModelCost/tree/6cbcbd219098df8e6e33e016e0a159a131f15448/shared) tarafından hazırlanmıştır ve [MIT](../../public/opencost.LICENSE.txt) lisansına tabidir.
- [qrcode-generator 2.0.4](https://github.com/kazuhikoarase/qrcode-generator) paketindeki `dist/qrcode.js` dosyası [MIT](../../public/qrcode.LICENSE.txt) lisansıyla `public/qrcode.js` olarak sunulur.
- [Lobe Icons](https://github.com/lobehub/lobe-icons) simgeleri [MIT](../../public/icons.LICENSE.txt) lisansına tabidir. Ticari markalar ilgili sahiplerine aittir.
