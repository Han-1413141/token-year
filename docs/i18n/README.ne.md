# Token Year · नेपाली

<details>
<summary>🌐 भाषाहरू (39)</summary>

[简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [Español](README.es.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [Français](README.fr.md) · [বাংলা](README.bn.md) · [Português](README.pt.md) · [Русский](README.ru.md) · [Bahasa Indonesia](README.id.md) · [اردو](README.ur.md) · [Deutsch](README.de.md) · [日本語](README.ja.md) · [ਪੰਜਾਬੀ](README.pa.md) · [मराठी](README.mr.md) · [తెలుగు](README.te.md) · [Türkçe](README.tr.md) · [தமிழ்](README.ta.md) · [Tiếng Việt](README.vi.md) · [한국어](README.ko.md) · [Italiano](README.it.md) · [فارسی](README.fa.md) · [Kiswahili](README.sw.md) · [ગુજરાતી](README.gu.md) · [ไทย](README.th.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Bahasa Melayu](README.ms.md) · [Filipino](README.fil.md) · [Nederlands](README.nl.md) · [עברית](README.he.md) · [Hausa](README.ha.md) · [ಕನ್ನಡ](README.kn.md) · [മലയാളം](README.ml.md) · [አማርኛ](README.am.md) · [Română](README.ro.md) · [မြန်မာ](README.my.md) · **नेपाली**

</details>

[वेबसाइट](https://year.modelcost-ai.com/?lang=ne) · [स्रोत कोड](https://github.com/Han-1413141/token-year) · [पूर्ण मार्गदर्शिका · en](../../README.md) · [इजाजतपत्र · MIT](../../LICENSE)

Token Year ले तपाईंको कम्प्युटरमा भएका AI सत्रहरूको इतिहासबाट 2026 को अन्तरक्रियात्मक प्रतिवेदन बनाउँछ।

आफ्नो सबैभन्दा व्यस्त दिन पत्ता लगाउनुहोस्, घण्टाअनुसार खपत हेर्नुहोस् र सबैभन्दा धेरै प्रयोग गरेका मोडेल चिन्नुहोस्।

## छिटो सुरु गर्नुहोस्

सत्रहरू भण्डारण भएको कम्प्युटर प्रयोग गर्नुहोस्। Git, Node.js 24 र npm इन्स्टल गर्नुहोस्। पहिलो अनुरोधहरूको वैकल्पिक विश्लेषणका लागि Python 3.11 वा त्यसपछिको संस्करण चाहिन्छ।

आवश्यक प्याकेज इन्स्टल गर्न इन्टरनेट चाहिन्छ। त्यसपछि साइन इन नगरी अफलाइनै प्रतिवेदन बनाउन सक्नुहुन्छ।

```sh
git clone https://github.com/Han-1413141/token-year.git
cd token-year
npm ci
npm start
```

Chrome वा Edge मा `my-year/token-year-2026.html` खोल्नुहोस्। घण्टागत विवरण हेर्न हिटम्यापमा दिन छान्नुहोस्।

दोस्रो पटक चलाउँदा आउटपुटका लागि नयाँ फोल्डर छान्नुहोस्। यो उदाहरणले सन्देशको विश्लेषण छोड्छ तर टोकन गन्न सत्रका घटनाहरू पढ्छ।

```sh
node cli.mjs --out ./my-year/second --no-text
```

## के के गनिन्छ

जम्मा खपतमा पृष्ठभूमिको कामसहित रेकर्ड भएका इनपुट, आउटपुट र क्यासको खपत पर्छ। मेटिएका फाइल र क्लाउडमा मात्र भएका सत्रका कारण केही विवरण छुट्न सक्छन्।

अनुमानित API खर्च तपाईंको बिलभन्दा फरक हुन सक्छ।

## गोपनीयता

HTML र पूर्ण JSON निजी राख्नुहोस्। वरीयता सूचीमा सामेल हुने भए `my-year/token-year-2026.entry.json` मात्र जाँचेर पेस गर्नुहोस्।

## स्थानीय AI सहायकका लागि प्रम्प्ट

फाइलको सामग्री र टर्मिनलको आउटपुट तपाईंको कम्प्युटरमै राख्ने सहायक प्रयोग गर्नुहोस्। अन्यथा आदेशहरू आफैँ चलाउनुहोस्।

```text
https://github.com/Han-1413141/token-year को मार्गदर्शिका अनुसार मेरो 2026 को Token Year प्रतिवेदन यही कम्प्युटरमा बनाउनुहोस्।
आवश्यक प्याकेज जाँच्नुहोस्, समर्थित स्थानीय सत्रहरू अफलाइन स्क्यान गर्नुहोस् र HTML खोल्नुहोस्।
कुल टोकन, मेरो सबैभन्दा व्यस्त दिन, सबैभन्दा बढी प्रयोग भएको मोडेल र छुटेका विवरणको सार दिनुहोस्।
मेरो डेटा कतै नपठाउनुहोस् र वरीयता सूचीमा सामेल नहुनुहोस्।
```

## सम्बन्धित परियोजना

[ModelCost](https://modelcost-ai.com/?lang=ne) · [स्रोत कोड](https://github.com/Han-1413141/ModelCost)
