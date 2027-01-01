# Token Year · العربية

<details>
<summary>🌐 اللغات (39)</summary>

[简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [Español](README.es.md) · [हिन्दी](README.hi.md) · **العربية** · [Français](README.fr.md) · [বাংলা](README.bn.md) · [Português](README.pt.md) · [Русский](README.ru.md) · [Bahasa Indonesia](README.id.md) · [اردو](README.ur.md) · [Deutsch](README.de.md) · [日本語](README.ja.md) · [ਪੰਜਾਬੀ](README.pa.md) · [मराठी](README.mr.md) · [తెలుగు](README.te.md) · [Türkçe](README.tr.md) · [தமிழ்](README.ta.md) · [Tiếng Việt](README.vi.md) · [한국어](README.ko.md) · [Italiano](README.it.md) · [فارسی](README.fa.md) · [Kiswahili](README.sw.md) · [ગુજરાતી](README.gu.md) · [ไทย](README.th.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Bahasa Melayu](README.ms.md) · [Filipino](README.fil.md) · [Nederlands](README.nl.md) · [עברית](README.he.md) · [Hausa](README.ha.md) · [ಕನ್ನಡ](README.kn.md) · [മലയാളം](README.ml.md) · [አማርኛ](README.am.md) · [Română](README.ro.md) · [မြန်မာ](README.my.md) · [नेपाली](README.ne.md)

</details>

[الموقع الإلكتروني](https://year.modelcost-ai.com/?lang=ar) · [الشيفرة المصدرية](https://github.com/Han-1413141/token-year) · [الدليل الكامل · en](../../README.md) · [الترخيص · MIT](../../LICENSE)

يحوّل Token Year سجل جلسات الذكاء الاصطناعي المحفوظ على جهازك إلى تقرير تفاعلي لعام 2026.

اكتشف أكثر أيامك نشاطًا، واستكشف استخدامك حسب الساعة، وتعرّف على النماذج التي استخدمتها أكثر من غيرها.

## البدء السريع

استخدم الحاسوب الذي يحفظ جلساتك. ثبّت Git وNode.js 24 وnpm. يتطلب التحليل الاختياري للطلبات الأولى Python 3.11 أو أحدث.

يتطلب تثبيت التبعيات اتصالًا بالإنترنت. بعدها يمكنك إنشاء التقرير دون اتصال ودون تسجيل الدخول.

```sh
git clone https://github.com/Han-1413141/token-year.git
cd token-year
npm ci
npm start
```

افتح `my-year/token-year-2026.html` في Chrome أو Edge. اختر يومًا على الخريطة الحرارية لاستكشاف كل ساعة على حدة.

عند التشغيل مرة ثانية، اختر مجلد إخراج جديدًا. يتخطى هذا المثال تحليل الرسائل ويواصل قراءة أحداث الجلسات لحساب الرموز.

```sh
node cli.mjs --out ./my-year/second --no-text
```

## ما الذي يدخل في الحساب؟

تشمل الإجماليات الاستخدام المسجّل للمدخلات والمخرجات وذاكرة التخزين المؤقت، بما فيه العمل في الخلفية. قد تنقص بعض البيانات بسبب الملفات المحذوفة والجلسات المحفوظة في السحابة فقط.

قد تختلف التكلفة التقديرية لاستخدام API عن فاتورتك.

## الخصوصية

احتفظ بملف HTML وملف JSON الكامل لنفسك. إذا اخترت الانضمام إلى لوحة الصدارة، فراجع `my-year/token-year-2026.entry.json` وحده وأرسله.

## تعليمات لمساعد ذكاء اصطناعي محلي

استخدم مساعدًا يُبقي محتويات الملفات ومخرجات الطرفية على جهازك. إن تعذّر ذلك، فنفّذ الأوامر بنفسك.

```text
اتبع الدليل في https://github.com/Han-1413141/token-year لإنشاء تقرير Token Year لعام 2026 على جهازي.
تحقّق من التبعيات وافحص الجلسات المحلية المدعومة دون اتصال بالإنترنت وافتح ملف HTML.
لخّص إجمالي الرموز وأكثر أيامي نشاطًا والنموذج الأكثر استخدامًا وما ينقص التقرير من بيانات.
لا ترسل بياناتي إلى أي جهة ولا تنضم إلى لوحة الصدارة.
```

## مشروع ذو صلة

[ModelCost](https://modelcost-ai.com/?lang=ar) · [الشيفرة المصدرية](https://github.com/Han-1413141/ModelCost)
