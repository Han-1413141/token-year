# Token Year · हिन्दी

<details>
<summary>🌐 भाषाएँ (39)</summary>

[简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [Español](README.es.md) · **हिन्दी** · [العربية](README.ar.md) · [Français](README.fr.md) · [বাংলা](README.bn.md) · [Português](README.pt.md) · [Русский](README.ru.md) · [Bahasa Indonesia](README.id.md) · [اردو](README.ur.md) · [Deutsch](README.de.md) · [日本語](README.ja.md) · [ਪੰਜਾਬੀ](README.pa.md) · [मराठी](README.mr.md) · [తెలుగు](README.te.md) · [Türkçe](README.tr.md) · [தமிழ்](README.ta.md) · [Tiếng Việt](README.vi.md) · [한국어](README.ko.md) · [Italiano](README.it.md) · [فارسی](README.fa.md) · [Kiswahili](README.sw.md) · [ગુજરાતી](README.gu.md) · [ไทย](README.th.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Bahasa Melayu](README.ms.md) · [Filipino](README.fil.md) · [Nederlands](README.nl.md) · [עברית](README.he.md) · [Hausa](README.ha.md) · [ಕನ್ನಡ](README.kn.md) · [മലയാളം](README.ml.md) · [አማርኛ](README.am.md) · [Română](README.ro.md) · [မြန်မာ](README.my.md) · [नेपाली](README.ne.md)

</details>

[वेबसाइट](https://year.modelcost-ai.com/?lang=hi) · [सोर्स कोड](https://github.com/Han-1413141/token-year) · [पूरी गाइड · en](../../README.md) · [लाइसेंस · MIT](../../LICENSE)

Token Year आपके कंप्यूटर पर सहेजे गए AI सत्रों के इतिहास से 2026 की एक इंटरैक्टिव रिपोर्ट बनाता है।

देखें कि आपका सबसे व्यस्त दिन कौन-सा था, किस घंटे कितना इस्तेमाल हुआ और आपने किन मॉडलों का सबसे ज़्यादा इस्तेमाल किया।

## शुरुआत करें

उसी कंप्यूटर पर काम करें जहाँ आपके सत्र सहेजे गए हैं। Git, Node.js 24 और npm इंस्टॉल करें। अगर आप शुरुआती अनुरोधों का विश्लेषण भी करना चाहते हैं, तो Python 3.11 या उससे नया संस्करण चाहिए।

ज़रूरी पैकेज इंस्टॉल करने के लिए इंटरनेट चाहिए। इसके बाद आप बिना साइन इन किए ऑफ़लाइन रिपोर्ट बना सकते हैं।

```sh
git clone https://github.com/Han-1413141/token-year.git
cd token-year
npm ci
npm start
```

Chrome या Edge में `my-year/token-year-2026.html` खोलें। हर घंटे का ब्यौरा देखने के लिए हीटमैप पर एक दिन चुनें।

दोबारा चलाते समय आउटपुट के लिए नई डायरेक्टरी चुनें। इस उदाहरण में संदेशों का विश्लेषण छोड़ दिया जाता है, लेकिन टोकन गिनने के लिए सत्र की घटनाएँ पढ़ी जाती हैं।

```sh
node cli.mjs --out ./my-year/second --no-text
```

## क्या-क्या गिना जाता है

कुल गिनती में दर्ज इनपुट, आउटपुट और कैश का इस्तेमाल शामिल है, भले ही काम बैकग्राउंड में हुआ हो। मिटाई गई फ़ाइलों और सिर्फ़ क्लाउड में मौजूद सत्रों की वजह से कुछ आँकड़े छूट सकते हैं।

API की अनुमानित लागत आपके बिल से अलग हो सकती है।

## निजता

HTML और पूरा JSON निजी रखें। अगर आप लीडरबोर्ड में शामिल होना चाहें, तो केवल `my-year/token-year-2026.entry.json` की जाँच करके उसे जमा करें।

## स्थानीय AI सहायक के लिए प्रॉम्प्ट

ऐसा सहायक चुनें जो फ़ाइलों की सामग्री और टर्मिनल का आउटपुट आपके कंप्यूटर पर ही रखे। ऐसा संभव न हो तो कमांड खुद चलाएँ।

```text
https://github.com/Han-1413141/token-year पर दी गई गाइड के अनुसार मेरी 2026 की Token Year रिपोर्ट मेरे कंप्यूटर पर बनाओ।
ज़रूरी पैकेज जाँचो, समर्थित स्थानीय सत्रों को ऑफ़लाइन स्कैन करो और HTML खोलो।
कुल टोकन, मेरे सबसे व्यस्त दिन, सबसे ज़्यादा इस्तेमाल किए गए मॉडल और छूटे हुए डेटा का सार बताओ।
मेरा डेटा कहीं मत भेजना और लीडरबोर्ड में शामिल मत होना।
```

## संबंधित प्रोजेक्ट

[ModelCost](https://modelcost-ai.com/?lang=hi) · [सोर्स कोड](https://github.com/Han-1413141/ModelCost)
