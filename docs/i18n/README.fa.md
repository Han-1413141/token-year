# Token Year · فارسی

<details>
<summary>🌐 زبان‌ها (39)</summary>

[简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [Español](README.es.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [Français](README.fr.md) · [বাংলা](README.bn.md) · [Português](README.pt.md) · [Русский](README.ru.md) · [Bahasa Indonesia](README.id.md) · [اردو](README.ur.md) · [Deutsch](README.de.md) · [日本語](README.ja.md) · [ਪੰਜਾਬੀ](README.pa.md) · [मराठी](README.mr.md) · [తెలుగు](README.te.md) · [Türkçe](README.tr.md) · [தமிழ்](README.ta.md) · [Tiếng Việt](README.vi.md) · [한국어](README.ko.md) · [Italiano](README.it.md) · **فارسی** · [Kiswahili](README.sw.md) · [ગુજરાતી](README.gu.md) · [ไทย](README.th.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Bahasa Melayu](README.ms.md) · [Filipino](README.fil.md) · [Nederlands](README.nl.md) · [עברית](README.he.md) · [Hausa](README.ha.md) · [ಕನ್ನಡ](README.kn.md) · [മലയാളം](README.ml.md) · [አማርኛ](README.am.md) · [Română](README.ro.md) · [မြန်မာ](README.my.md) · [नेपाली](README.ne.md)

</details>

[وب‌سایت](https://year.modelcost-ai.com/?lang=fa) · [کد منبع](https://github.com/Han-1413141/token-year) · [راهنمای کامل · en](../../README.md) · [مجوز · MIT](../../LICENSE)

Token Year از تاریخچهٔ محلی نشست‌های هوش مصنوعی شما گزارشی تعاملی برای سال 2026 می‌سازد.

پرمشغله‌ترین روزتان را پیدا کنید، مصرف را به تفکیک ساعت ببینید و بفهمید از کدام مدل‌ها بیشتر استفاده کرده‌اید.

## شروع سریع

از رایانه‌ای استفاده کنید که نشست‌هایتان روی آن ذخیره شده‌اند. Git، Node.js 24 و npm را نصب کنید. تحلیل اختیاری نخستین درخواست‌ها به Python 3.11 یا جدیدتر نیاز دارد.

برای نصب وابستگی‌ها به اینترنت نیاز دارید. پس از آن می‌توانید بدون ورود به حساب، گزارش را آفلاین بسازید.

```sh
git clone https://github.com/Han-1413141/token-year.git
cd token-year
npm ci
npm start
```

`my-year/token-year-2026.html` را در Chrome یا Edge باز کنید. برای بررسی ساعت‌های هر روز، آن روز را روی نقشهٔ حرارتی انتخاب کنید.

برای اجرای دوم، پوشهٔ خروجی تازه‌ای انتخاب کنید. در این نمونه، پیام‌ها تحلیل نمی‌شوند اما رویدادهای نشست برای شمارش توکن‌ها خوانده می‌شوند.

```sh
node cli.mjs --out ./my-year/second --no-text
```

## چه چیزهایی شمرده می‌شود؟

جمع کل شامل مصرف ثبت‌شدهٔ ورودی، خروجی و حافظهٔ نهان، از جمله فعالیت‌های پس‌زمینه است. حذف فایل‌ها یا ذخیرهٔ نشست‌ها فقط در فضای ابری می‌تواند باعث ناقص شدن آمار شود.

هزینهٔ برآوردی API ممکن است با مبلغ صورت‌حساب شما تفاوت داشته باشد.

## حریم خصوصی

فایل HTML و نسخهٔ کامل JSON را خصوصی نگه دارید. اگر مایلید در جدول رتبه‌بندی شرکت کنید، فقط `my-year/token-year-2026.entry.json` را بررسی و ارسال کنید.

## پرامپت برای دستیار هوش مصنوعی محلی

از دستیاری استفاده کنید که محتوای فایل‌ها و خروجی ترمینال را روی رایانه‌تان نگه می‌دارد. در غیر این صورت، فرمان‌ها را خودتان اجرا کنید.

```text
طبق راهنمای https://github.com/Han-1413141/token-year، گزارش Token Year سال 2026 من را روی همین رایانه بساز.
وابستگی‌ها را بررسی کن، نشست‌های محلی پشتیبانی‌شده را آفلاین اسکن کن و فایل HTML را باز کن.
تعداد کل توکن‌ها، پرمشغله‌ترین روزم، پرکاربردترین مدل و کمبودهای پوشش داده‌ها را خلاصه کن.
داده‌هایم را به جایی نفرست و در جدول رتبه‌بندی شرکت نکن.
```

## پروژهٔ مرتبط

[ModelCost](https://modelcost-ai.com/?lang=fa) · [کد منبع](https://github.com/Han-1413141/ModelCost)
