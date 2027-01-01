# Token Year · বাংলা

<details>
<summary>🌐 ভাষা (39)</summary>

[简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [Español](README.es.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [Français](README.fr.md) · **বাংলা** · [Português](README.pt.md) · [Русский](README.ru.md) · [Bahasa Indonesia](README.id.md) · [اردو](README.ur.md) · [Deutsch](README.de.md) · [日本語](README.ja.md) · [ਪੰਜਾਬੀ](README.pa.md) · [मराठी](README.mr.md) · [తెలుగు](README.te.md) · [Türkçe](README.tr.md) · [தமிழ்](README.ta.md) · [Tiếng Việt](README.vi.md) · [한국어](README.ko.md) · [Italiano](README.it.md) · [فارسی](README.fa.md) · [Kiswahili](README.sw.md) · [ગુજરાતી](README.gu.md) · [ไทย](README.th.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Bahasa Melayu](README.ms.md) · [Filipino](README.fil.md) · [Nederlands](README.nl.md) · [עברית](README.he.md) · [Hausa](README.ha.md) · [ಕನ್ನಡ](README.kn.md) · [മലയാളം](README.ml.md) · [አማርኛ](README.am.md) · [Română](README.ro.md) · [မြန်မာ](README.my.md) · [नेपाली](README.ne.md)

</details>

[ওয়েবসাইট](https://year.modelcost-ai.com/?lang=bn) · [সোর্স কোড](https://github.com/Han-1413141/token-year) · [পূর্ণাঙ্গ নির্দেশিকা · en](../../README.md) · [লাইসেন্স · MIT](../../LICENSE)

Token Year আপনার কম্পিউটারে থাকা AI সেশনের ইতিহাস থেকে 2026 সালের একটি ইন্টার‌্যাক্টিভ প্রতিবেদন তৈরি করে।

আপনার সবচেয়ে ব্যস্ত দিনটি খুঁজুন, ঘণ্টা ধরে ব্যবহারের হিসাব দেখুন আর কোন মডেলগুলো সবচেয়ে বেশি ব্যবহার করেছেন তা জানুন।

## দ্রুত শুরু

যে কম্পিউটারে সেশনগুলো আছে সেটিই ব্যবহার করুন। Git, Node.js 24 ও npm ইনস্টল করুন। প্রথম অনুরোধগুলোও বিশ্লেষণ করতে চাইলে Python 3.11 বা পরের সংস্করণ লাগবে।

নির্ভরতাগুলো ইনস্টল করতে ইন্টারনেট সংযোগ প্রয়োজন। এরপর সাইন ইন ছাড়াই অফলাইনে প্রতিবেদন তৈরি করতে পারবেন।

```sh
git clone https://github.com/Han-1413141/token-year.git
cd token-year
npm ci
npm start
```

Chrome বা Edge-এ `my-year/token-year-2026.html` খুলুন। ঘণ্টাভিত্তিক হিসাব দেখতে হিটম্যাপে একটি দিন বেছে নিন।

দ্বিতীয়বার চালানোর সময় নতুন আউটপুট ডিরেক্টরি বেছে নিন। এই উদাহরণে বার্তা বিশ্লেষণ বাদ দেওয়া হলেও টোকেন গুনতে সেশনের ইভেন্টগুলো পড়া হয়।

```sh
node cli.mjs --out ./my-year/second --no-text
```

## কী কী গণনা করা হয়

মোট হিসাবে ব্যাকগ্রাউন্ডের কাজসহ নথিভুক্ত ইনপুট, আউটপুট ও ক্যাশের ব্যবহার ধরা হয়। মুছে ফেলা ফাইল ও শুধু ক্লাউডে থাকা সেশনের কারণে হিসাব অসম্পূর্ণ হতে পারে।

API-এর আনুমানিক খরচ আপনার বিলের চেয়ে আলাদা হতে পারে।

## গোপনীয়তা

HTML ও সম্পূর্ণ JSON ব্যক্তিগত রাখুন। লিডারবোর্ডে যোগ দিতে চাইলে শুধু `my-year/token-year-2026.entry.json` যাচাই করে জমা দিন।

## স্থানীয় AI সহকারীর জন্য প্রম্পট

এমন সহকারী ব্যবহার করুন যা ফাইলের বিষয়বস্তু ও টার্মিনালের আউটপুট আপনার কম্পিউটারেই রাখে। তা সম্ভব না হলে নিজেই কমান্ডগুলো চালান।

```text
https://github.com/Han-1413141/token-year-এর নির্দেশিকা অনুসরণ করে আমার কম্পিউটারেই 2026 সালের Token Year প্রতিবেদন তৈরি করো।
প্রয়োজনীয় সফটওয়্যার আছে কি না দেখো, স্থানীয়ভাবে সংরক্ষিত সমর্থিত সেশনগুলো অফলাইনে স্ক্যান করো এবং HTML খোলো।
মোট টোকেন, আমার সবচেয়ে ব্যস্ত দিন, সবচেয়ে বেশি ব্যবহৃত মডেল ও হিসাবের ঘাটতি সংক্ষেপে জানাও।
আমার তথ্য কোথাও পাঠাবে না বা লিডারবোর্ডে যোগ দেবে না।
```

## সম্পর্কিত প্রকল্প

[ModelCost](https://modelcost-ai.com/?lang=bn) · [সোর্স কোড](https://github.com/Han-1413141/ModelCost)
