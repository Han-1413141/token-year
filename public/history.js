// Shared by the two offline reports and the fictional website example.
(() => {
  'use strict';
  const words = {
    'zh-CN': [
      '模型使用历程',
      '首次使用',
      '最后使用',
      '按模型名筛选',
      '没有匹配的模型',
      '高亮标出有使用记录的日期，时间以生成报告时的本地时区为准。',
      '模型',
      '有记录的天数',
      'Token 用量',
      '未知',
      '估算费用',
      '未计价',
      '已计价 Token 占比',
      ['播放', '暂停', '重播', '上一个模型', '下一个模型'],
      'Token 年报',
      '年度费用报告',
    ],
    'zh-TW': [
      '模型使用歷程',
      '首次使用',
      '最後使用',
      '依模型名稱篩選',
      '沒有符合條件的模型',
      '有使用紀錄的日期會以醒目方式標示，時間以產生報告時的本機時區為準。',
      '模型',
      '有紀錄的天數',
      'Token 用量',
      '未知',
      '預估費用',
      '未計價',
      '已計價 Token 占比',
      ['播放', '暫停', '重播', '上一個模型', '下一個模型'],
      'Token 年報',
      '年度費用報告',
    ],
    en: [
      'Model usage history',
      'First used',
      'Last used',
      'Filter by model name',
      'No matching models',
      'Highlighted dates show when the model was used. Times are shown in the local time zone in effect when the report was generated.',
      'Models',
      'Days with records',
      'Token usage',
      'Unknown',
      'Estimated cost',
      'Unpriced',
      'Share of Tokens priced',
      ['Play', 'Pause', 'Replay', 'Previous model', 'Next model'],
      'Annual Token report',
      'Annual cost report',
    ],
    es: [
      'Historial de uso de modelos',
      'Primer uso',
      'Último uso',
      'Filtrar por nombre del modelo',
      'No hay modelos que coincidan',
      'Se resaltan los días en que se usó el modelo. Las horas corresponden a la zona horaria local en el momento de generar el informe.',
      'Modelos',
      'Días con registros',
      'Tokens utilizados',
      'Desconocido',
      'Coste estimado',
      'Sin estimar',
      'Porcentaje de Tokens con coste estimado',
      ['Reproducir', 'Pausar', 'Repetir', 'Modelo anterior', 'Modelo siguiente'],
      'Informe anual de Tokens',
      'Informe anual de costes',
    ],
    hi: [
      'मॉडल के उपयोग का इतिहास',
      'पहला उपयोग',
      'अंतिम उपयोग',
      'मॉडल के नाम से फ़िल्टर करें',
      'कोई मेल खाता मॉडल नहीं मिला',
      'जिन तारीखों पर उपयोग दर्ज हुआ है, उन्हें हाइलाइट किया गया है। समय रिपोर्ट बनाते समय के स्थानीय समय क्षेत्र के अनुसार दिखाया गया है।',
      'मॉडल',
      'रिकॉर्ड वाले दिन',
      'Token का उपयोग',
      'अज्ञात',
      'अनुमानित लागत',
      'लागत नहीं निकाली गई',
      'लागत में शामिल Token का हिस्सा',
      ['चलाएँ', 'रोकें', 'फिर चलाएँ', 'पिछला मॉडल', 'अगला मॉडल'],
      'Token की सालाना रिपोर्ट',
      'सालाना लागत रिपोर्ट',
    ],
    ar: [
      'سجل استخدام النماذج',
      'أول استخدام',
      'آخر استخدام',
      'تصفية حسب اسم النموذج',
      'لا توجد نماذج مطابقة',
      'تُميَّز الأيام التي استُخدم فيها النموذج. تُعرض الأوقات حسب المنطقة الزمنية المحلية وقت إنشاء التقرير.',
      'النماذج',
      'عدد الأيام التي لها سجلات',
      'استهلاك Token',
      'غير معروف',
      'التكلفة المقدّرة',
      'غير مسعّر',
      'نسبة وحدات Token التي تم تسعيرها',
      ['تشغيل', 'إيقاف مؤقت', 'إعادة التشغيل', 'النموذج السابق', 'النموذج التالي'],
      'تقرير استخدام Token السنوي',
      'تقرير التكاليف السنوي',
    ],
    fr: [
      'Historique d’utilisation des modèles',
      'Première utilisation',
      'Dernière utilisation',
      'Filtrer par nom de modèle',
      'Aucun modèle correspondant',
      'Les jours où le modèle a été utilisé sont surlignés. Les heures sont indiquées dans le fuseau horaire local en vigueur lors de la création du rapport.',
      'Modèles',
      'Jours avec des données',
      'Tokens utilisés',
      'Inconnu',
      'Coût estimé',
      'Coût non estimé',
      'Part des Tokens avec coût estimé',
      ['Lire', 'Pause', 'Rejouer', 'Modèle précédent', 'Modèle suivant'],
      'Bilan annuel des Tokens',
      'Rapport annuel des coûts',
    ],
    bn: [
      'মডেল ব্যবহারের ইতিহাস',
      'প্রথম ব্যবহার',
      'শেষ ব্যবহার',
      'মডেলের নাম দিয়ে ফিল্টার করুন',
      'কোনো মডেলের নাম মেলেনি',
      'যেসব তারিখে ব্যবহার রেকর্ড করা হয়েছে, সেগুলো হাইলাইট করা আছে। রিপোর্ট তৈরির সময়কার স্থানীয় সময় অঞ্চল অনুযায়ী সময় দেখানো হয়েছে।',
      'মডেল',
      'রেকর্ড থাকা দিনের সংখ্যা',
      'Token ব্যবহার',
      'অজানা',
      'আনুমানিক খরচ',
      'খরচের হিসাব হয়নি',
      'হিসাবে অন্তর্ভুক্ত Token-এর হার',
      ['চালান', 'বিরতি', 'আবার চালান', 'আগের মডেল', 'পরের মডেল'],
      'Token ব্যবহারের বার্ষিক প্রতিবেদন',
      'বার্ষিক খরচের প্রতিবেদন',
    ],
    pt: [
      'Histórico de uso dos modelos',
      'Primeiro uso',
      'Último uso',
      'Filtrar por nome do modelo',
      'Nenhum modelo correspondente',
      'Os dias em que o modelo foi usado aparecem em destaque. Os horários seguem o fuso horário local do momento em que o relatório foi gerado.',
      'Modelos',
      'Dias com registros',
      'Tokens usados',
      'Desconhecido',
      'Custo estimado',
      'Sem estimativa',
      'Percentual de Tokens com custo estimado',
      ['Reproduzir', 'Pausar', 'Repetir', 'Modelo anterior', 'Próximo modelo'],
      'Relatório anual de Tokens',
      'Relatório anual de custos',
    ],
    ru: [
      'История использования моделей',
      'Первое использование',
      'Последнее использование',
      'Фильтр по названию модели',
      'Подходящих моделей нет',
      'Выделены дни, когда модель использовалась. Время указано в местном часовом поясе на момент создания отчёта.',
      'Модели',
      'Дней с записями',
      'Расход Token',
      'Неизвестно',
      'Оценка стоимости',
      'Без оценки',
      'Доля Token с расчётом стоимости',
      ['Пуск', 'Пауза', 'Сначала', 'Предыдущая модель', 'Следующая модель'],
      'Token за год',
      'Годовой отчёт о расходах',
    ],
    id: [
      'Riwayat penggunaan model',
      'Pertama digunakan',
      'Terakhir digunakan',
      'Filter berdasarkan nama model',
      'Tidak ada model yang cocok',
      'Tanggal saat model digunakan ditandai dengan warna. Waktu ditampilkan sesuai zona waktu lokal saat laporan dibuat.',
      'Model',
      'Jumlah hari dengan catatan',
      'Pemakaian Token',
      'Tidak diketahui',
      'Estimasi biaya',
      'Biaya belum dihitung',
      'Persentase Token yang dihitung biayanya',
      ['Putar', 'Jeda', 'Putar ulang', 'Model sebelumnya', 'Model berikutnya'],
      'Laporan Token tahunan',
      'Laporan biaya tahunan',
    ],
    ur: [
      'ماڈل کے استعمال کی تاریخ',
      'پہلا استعمال',
      'آخری استعمال',
      'ماڈل کے نام سے فلٹر کریں',
      'نام سے ملتا ہوا کوئی ماڈل نہیں ملا',
      'جن تاریخوں پر استعمال ریکارڈ ہوا ہے انہیں نمایاں کیا گیا ہے۔ وقت رپورٹ بناتے وقت کے مقامی ٹائم زون کے مطابق دکھایا گیا ہے۔',
      'ماڈل',
      'ریکارڈ والے دنوں کی تعداد',
      'Token کا استعمال',
      'نامعلوم',
      'تخمینی لاگت',
      'لاگت کا تعین نہیں ہوا',
      'جن Token کی لاگت نکالی گئی ان کا تناسب',
      ['چلائیں', 'روکیں', 'دوبارہ چلائیں', 'پچھلا ماڈل', 'اگلا ماڈل'],
      'Token کے استعمال کی سالانہ رپورٹ',
      'اخراجات کی سالانہ رپورٹ',
    ],
    de: [
      'Nutzungsverlauf der Modelle',
      'Erstmals verwendet',
      'Zuletzt verwendet',
      'Nach Modellnamen filtern',
      'Keine passenden Modelle',
      'Tage, an denen das Modell verwendet wurde, sind hervorgehoben. Alle Zeitangaben beziehen sich auf die lokale Zeitzone zum Zeitpunkt der Berichtserstellung.',
      'Modelle',
      'Tage mit Daten',
      'Token-Verbrauch',
      'Unbekannt',
      'Geschätzte Kosten',
      'Ohne Kostenschätzung',
      'Anteil der Token mit Kostenschätzung',
      ['Abspielen', 'Pause', 'Wiederholen', 'Vorheriges Modell', 'Nächstes Modell'],
      'Token-Jahresbericht',
      'Jahreskostenbericht',
    ],
    ja: [
      'モデルの利用履歴',
      '初回利用',
      '最終利用',
      'モデル名で絞り込む',
      '該当するモデルはありません',
      'モデルを利用した日を強調表示しています。時刻はレポート作成時のローカルタイムゾーンに基づいています。',
      'モデル',
      '記録のある日数',
      'Token 使用量',
      '不明',
      '推定費用',
      '未算出',
      '費用を算出できた Token の割合',
      ['再生', '一時停止', 'もう一度再生', '前のモデル', '次のモデル'],
      'Token 年次レポート',
      '年間費用レポート',
    ],
    pa: [
      'ਮਾਡਲ ਦੀ ਵਰਤੋਂ ਦਾ ਇਤਿਹਾਸ',
      'ਪਹਿਲੀ ਵਰਤੋਂ',
      'ਆਖਰੀ ਵਰਤੋਂ',
      'ਮਾਡਲ ਦੇ ਨਾਮ ਮੁਤਾਬਕ ਫਿਲਟਰ ਕਰੋ',
      'ਕੋਈ ਮੇਲ ਖਾਂਦਾ ਮਾਡਲ ਨਹੀਂ ਮਿਲਿਆ',
      'ਜਿਨ੍ਹਾਂ ਤਾਰੀਖਾਂ ਨੂੰ ਵਰਤੋਂ ਦਰਜ ਹੋਈ ਹੈ, ਉਨ੍ਹਾਂ ਨੂੰ ਉਜਾਗਰ ਕੀਤਾ ਗਿਆ ਹੈ। ਸਮਾਂ ਰਿਪੋਰਟ ਬਣਾਉਣ ਵੇਲੇ ਦੇ ਸਥਾਨਕ ਸਮਾਂ ਖੇਤਰ ਮੁਤਾਬਕ ਦਿਖਾਇਆ ਗਿਆ ਹੈ।',
      'ਮਾਡਲ',
      'ਰਿਕਾਰਡ ਵਾਲੇ ਦਿਨਾਂ ਦੀ ਗਿਣਤੀ',
      'Token ਦੀ ਵਰਤੋਂ',
      'ਅਣਜਾਣ',
      'ਅੰਦਾਜ਼ਨ ਖ਼ਰਚਾ',
      'ਖ਼ਰਚਾ ਨਹੀਂ ਕੱਢਿਆ ਗਿਆ',
      'ਖ਼ਰਚੇ ਵਿੱਚ ਸ਼ਾਮਲ Token ਦਾ ਹਿੱਸਾ',
      ['ਚਲਾਓ', 'ਰੋਕੋ', 'ਮੁੜ ਚਲਾਓ', 'ਪਿਛਲਾ ਮਾਡਲ', 'ਅਗਲਾ ਮਾਡਲ'],
      'Token ਦੀ ਸਾਲਾਨਾ ਰਿਪੋਰਟ',
      'ਸਾਲਾਨਾ ਖ਼ਰਚੇ ਦੀ ਰਿਪੋਰਟ',
    ],
    mr: [
      'मॉडेलच्या वापराचा इतिहास',
      'पहिला वापर',
      'शेवटचा वापर',
      'मॉडेलच्या नावानुसार फिल्टर करा',
      'जुळणारे मॉडेल आढळले नाही',
      'वापराची नोंद असलेल्या तारखा ठळक केल्या आहेत. अहवाल तयार करतानाच्या स्थानिक वेळ क्षेत्रानुसार वेळ दाखवली आहे.',
      'मॉडेल',
      'नोंदी असलेल्या दिवसांची संख्या',
      'Token वापर',
      'अज्ञात',
      'अंदाजित खर्च',
      'खर्च मोजलेला नाही',
      'खर्चात समाविष्ट Token चे प्रमाण',
      ['चलवा', 'थांबवा', 'पुन्हा चलवा', 'मागील मॉडेल', 'पुढील मॉडेल'],
      'Token वापराचा वार्षिक अहवाल',
      'वार्षिक खर्चाचा अहवाल',
    ],
    te: [
      'మోడల్ వినియోగ చరిత్ర',
      'మొదటి వినియోగం',
      'చివరి వినియోగం',
      'మోడల్ పేరుతో ఫిల్టర్ చేయండి',
      'సరిపోలే మోడల్ ఏదీ కనుగొనబడలేదు',
      'వినియోగం నమోదైన తేదీలను హైలైట్ చేశాం. నివేదిక రూపొందించినప్పటి స్థానిక సమయ మండలం ప్రకారం సమయాన్ని చూపించాం.',
      'మోడళ్లు',
      'రికార్డులున్న రోజుల సంఖ్య',
      'Token వినియోగం',
      'తెలియదు',
      'అంచనా ఖర్చు',
      'ఖర్చు లెక్కించలేదు',
      'ఖర్చు లెక్కించిన Token శాతం',
      ['ప్లే చేయి', 'పాజ్ చేయి', 'మళ్లీ ప్లే చేయి', 'మునుపటి మోడల్', 'తదుపరి మోడల్'],
      'Token వార్షిక నివేదిక',
      'వార్షిక ఖర్చుల నివేదిక',
    ],
    tr: [
      'Model kullanım geçmişi',
      'İlk kullanım',
      'Son kullanım',
      'Model adına göre filtrele',
      'Eşleşen model yok',
      'Modelin kullanıldığı günler vurgulanır. Saatler, rapor oluşturulurken geçerli olan yerel saat dilimine göre gösterilir.',
      'Modeller',
      'Kayıt olan gün sayısı',
      'Token kullanımı',
      'Bilinmiyor',
      'Tahmini maliyet',
      'Fiyatlandırılmadı',
      'Fiyatlandırılan token oranı',
      ['Oynat', 'Duraklat', 'Tekrar oynat', 'Önceki model', 'Sonraki model'],
      'Yıllık Token raporu',
      'Yıllık maliyet raporu',
    ],
    ta: [
      'மாடல் பயன்பாட்டு வரலாறு',
      'முதல் பயன்பாடு',
      'கடைசிப் பயன்பாடு',
      'மாடல் பெயரின்படி வடிகட்டவும்',
      'பொருந்தும் மாடல் எதுவும் இல்லை',
      'பயன்பாடு பதிவான தேதிகள் முன்னிலைப்படுத்தப்பட்டுள்ளன. அறிக்கை உருவாக்கப்பட்டபோது இருந்த உள்ளூர் நேர மண்டலத்தின்படி நேரம் காட்டப்படுகிறது.',
      'மாடல்கள்',
      'பதிவுகள் உள்ள நாட்கள்',
      'Token பயன்பாடு',
      'தெரியவில்லை',
      'மதிப்பிடப்பட்ட செலவு',
      'செலவு கணக்கிடப்படவில்லை',
      'செலவு கணக்கிடப்பட்ட Token சதவீதம்',
      ['இயக்கு', 'இடைநிறுத்து', 'மீண்டும் இயக்கு', 'முந்தைய மாடல்', 'அடுத்த மாடல்'],
      'Token ஆண்டு அறிக்கை',
      'ஆண்டுச் செலவு அறிக்கை',
    ],
    vi: [
      'Lịch sử sử dụng mô hình',
      'Lần dùng đầu tiên',
      'Lần dùng gần nhất',
      'Lọc theo tên mô hình',
      'Không có mô hình phù hợp',
      'Những ngày có sử dụng mô hình được tô sáng. Thời gian hiển thị theo múi giờ địa phương tại thời điểm tạo báo cáo.',
      'Mô hình',
      'Số ngày có dữ liệu',
      'Số Token đã dùng',
      'Không rõ',
      'Chi phí ước tính',
      'Chưa tính giá',
      'Tỷ lệ Token đã tính giá',
      ['Phát', 'Tạm dừng', 'Phát lại', 'Mô hình trước', 'Mô hình sau'],
      'Báo cáo Token năm',
      'Báo cáo chi phí năm',
    ],
    ko: [
      '모델 사용 이력',
      '최초 사용',
      '마지막 사용',
      '모델 이름으로 필터링',
      '일치하는 모델이 없습니다',
      '모델을 사용한 날짜가 강조 표시됩니다. 시간은 보고서 생성 당시의 현지 시간대를 기준으로 표시됩니다.',
      '모델',
      '기록이 있는 일수',
      'Token 사용량',
      '알 수 없음',
      '추정 비용',
      '미산정',
      '비용을 산정한 Token 비율',
      ['재생', '일시 정지', '다시 재생', '이전 모델', '다음 모델'],
      'Token 연간 보고서',
      '연간 비용 보고서',
    ],
    it: [
      'Cronologia di utilizzo dei modelli',
      'Primo utilizzo',
      'Ultimo utilizzo',
      'Filtra per nome del modello',
      'Nessun modello corrispondente',
      'Sono evidenziati i giorni in cui è stato usato il modello. Gli orari si riferiscono al fuso orario locale in vigore al momento della creazione del report.',
      'Modelli',
      'Giorni con dati',
      'Token utilizzati',
      'Sconosciuto',
      'Costo stimato',
      'Costo non stimato',
      'Quota di Token con costo stimato',
      ['Riproduci', 'Pausa', 'Ripeti', 'Modello precedente', 'Modello successivo'],
      'Riepilogo annuale dei Token',
      'Rapporto annuale sui costi',
    ],
    fa: [
      'تاریخچهٔ استفاده از مدل‌ها',
      'اولین استفاده',
      'آخرین استفاده',
      'فیلتر بر اساس نام مدل',
      'هیچ مدلی با این نام پیدا نشد',
      'روزهایی که از مدل استفاده شده است برجسته می‌شوند. ساعت‌ها بر اساس منطقهٔ زمانی محلی هنگام ایجاد گزارش نمایش داده می‌شوند.',
      'مدل‌ها',
      'تعداد روزهای دارای سابقه',
      'مصرف Token',
      'نامشخص',
      'هزینهٔ برآوردی',
      'بدون قیمت‌گذاری',
      'درصد واحدهای Token قیمت‌گذاری‌شده',
      ['پخش', 'مکث', 'پخش مجدد', 'مدل قبلی', 'مدل بعدی'],
      'گزارش سالانهٔ مصرف Token',
      'گزارش سالانهٔ هزینه‌ها',
    ],
    sw: [
      'Historia ya matumizi ya modeli',
      'Matumizi ya kwanza',
      'Matumizi ya mwisho',
      'Chuja kwa jina la modeli',
      'Hakuna modeli zinazolingana',
      'Siku ambazo modeli ilitumika zimeangaziwa. Saa zinaonyeshwa kulingana na ukanda wa saa wa eneo husika wakati ripoti ilipotolewa.',
      'Modeli',
      'Siku zenye rekodi',
      'Matumizi ya Token',
      'Haijulikani',
      'Makadirio ya gharama',
      'Gharama haijakokotolewa',
      'Asilimia ya Token zilizokadiriwa gharama',
      ['Cheza', 'Sitisha', 'Cheza tena', 'Modeli iliyotangulia', 'Modeli inayofuata'],
      'Ripoti ya mwaka ya Token',
      'Ripoti ya gharama za mwaka',
    ],
    gu: [
      'મૉડલના ઉપયોગનો ઇતિહાસ',
      'પ્રથમ ઉપયોગ',
      'છેલ્લો ઉપયોગ',
      'મૉડલના નામ પ્રમાણે ફિલ્ટર કરો',
      'મેળ ખાતું કોઈ મૉડલ મળ્યું નથી',
      'જે તારીખોએ ઉપયોગ નોંધાયો છે તે હાઇલાઇટ કરી છે. રિપોર્ટ બનાવતી વખતના સ્થાનિક સમય ઝોન પ્રમાણે સમય બતાવ્યો છે.',
      'મૉડલ',
      'નોંધ ધરાવતા દિવસોની સંખ્યા',
      'Token વપરાશ',
      'અજ્ઞાત',
      'અંદાજિત ખર્ચ',
      'ખર્ચ ગણ્યો નથી',
      'ખર્ચમાં સમાવેલા Token નો હિસ્સો',
      ['ચલાવો', 'થોભાવો', 'ફરી ચલાવો', 'પાછલું મોડેલ', 'આગલું મોડેલ'],
      'Token વપરાશનો વાર્ષિક અહેવાલ',
      'વાર્ષિક ખર્ચનો અહેવાલ',
    ],
    th: [
      'ประวัติการใช้งานโมเดล',
      'ใช้งานครั้งแรก',
      'ใช้งานล่าสุด',
      'กรองตามชื่อโมเดล',
      'ไม่พบโมเดลที่ตรงกัน',
      'วันที่มีการใช้งานโมเดลจะถูกไฮไลต์ เวลาแสดงตามเขตเวลาท้องถิ่นขณะสร้างรายงาน',
      'โมเดล',
      'จำนวนวันที่มีข้อมูล',
      'จำนวน Token ที่ใช้',
      'ไม่ทราบ',
      'ค่าใช้จ่ายโดยประมาณ',
      'ยังไม่ได้คำนวณราคา',
      'สัดส่วน Token ที่คำนวณราคาแล้ว',
      ['เล่น', 'หยุดชั่วคราว', 'เล่นซ้ำ', 'โมเดลก่อนหน้า', 'โมเดลถัดไป'],
      'รายงาน Token ประจำปี',
      'รายงานค่าใช้จ่ายประจำปี',
    ],
    pl: [
      'Historia użycia modeli',
      'Pierwsze użycie',
      'Ostatnie użycie',
      'Filtruj według nazwy modelu',
      'Brak pasujących modeli',
      'Wyróżniono dni, w których korzystano z modelu. Godziny podano według lokalnej strefy czasowej obowiązującej w chwili utworzenia raportu.',
      'Modele',
      'Dni z danymi',
      'Zużycie tokenów',
      'Brak danych',
      'Szacunkowy koszt',
      'Bez wyceny',
      'Odsetek wycenionych tokenów',
      ['Odtwórz', 'Pauza', 'Powtórz', 'Poprzedni model', 'Następny model'],
      'Roczne zużycie tokenów',
      'Roczny raport kosztów',
    ],
    uk: [
      'Історія використання моделей',
      'Перше використання',
      'Останнє використання',
      'Фільтрувати за назвою моделі',
      'Немає відповідних моделей',
      'Виділено дні, коли модель використовували. Час указано за місцевим часовим поясом на момент створення звіту.',
      'Моделі',
      'Днів із записами',
      'Використано Token',
      'Невідомо',
      'Орієнтовна вартість',
      'Без оцінки',
      'Частка Token з оціненою вартістю',
      ['Відтворити', 'Пауза', 'Повторити', 'Попередня модель', 'Наступна модель'],
      'Token за рік',
      'Річний звіт про витрати',
    ],
    ms: [
      'Sejarah penggunaan model',
      'Kali pertama digunakan',
      'Kali terakhir digunakan',
      'Tapis mengikut nama model',
      'Tiada model yang sepadan',
      'Tarikh dengan rekod penggunaan diserlahkan. Masa dipaparkan mengikut zon waktu tempatan semasa laporan dijana.',
      'Model',
      'Bilangan hari dengan rekod',
      'Penggunaan Token',
      'Tidak diketahui',
      'Anggaran kos',
      'Kos belum dikira',
      'Peratusan Token yang dikira kosnya',
      ['Main', 'Jeda', 'Main semula', 'Model sebelumnya', 'Model seterusnya'],
      'Laporan Token tahunan',
      'Laporan kos tahunan',
    ],
    fil: [
      'Kasaysayan ng paggamit ng mga modelo',
      'Unang ginamit',
      'Huling ginamit',
      'I-filter ayon sa pangalan ng modelo',
      'Walang tumutugmang modelo',
      'Naka-highlight ang mga petsang may naitalang paggamit. Ang mga oras ay batay sa lokal na time zone noong ginawa ang ulat.',
      'Mga modelo',
      'Bilang ng araw na may rekord',
      'Nagamit na Token',
      'Hindi alam',
      'Tinatayang gastos',
      'Walang tantiya',
      'Porsiyento ng mga Token na may tantiya',
      ['I-play', 'I-pause', 'Ulitin', 'Nakaraang modelo', 'Susunod na modelo'],
      'Taunang ulat sa Token',
      'Taunang ulat sa gastos',
    ],
    nl: [
      'Gebruiksgeschiedenis van modellen',
      'Eerste gebruik',
      'Laatste gebruik',
      'Filteren op modelnaam',
      'Geen overeenkomende modellen',
      'Dagen met geregistreerd gebruik zijn gemarkeerd. Alle tijden volgen de lokale tijdzone die gold toen het rapport werd gegenereerd.',
      'Modellen',
      'Dagen met gegevens',
      'Token-verbruik',
      'Onbekend',
      'Geschatte kosten',
      'Zonder kostenraming',
      'Aandeel tokens met kostenraming',
      ['Afspelen', 'Pauzeren', 'Herhalen', 'Vorig model', 'Volgend model'],
      'Token-jaaroverzicht',
      'Jaarlijks kostenoverzicht',
    ],
    he: [
      'היסטוריית השימוש במודלים',
      'שימוש ראשון',
      'שימוש אחרון',
      'סינון לפי שם המודל',
      'לא נמצאו מודלים תואמים',
      'תאריכים שבהם נרשם שימוש מודגשים. השעות מוצגות לפי אזור הזמן המקומי בעת הפקת הדוח.',
      'מודלים',
      'מספר הימים עם רשומות',
      'צריכת יחידות Token',
      'לא ידוע',
      'עלות משוערת',
      'ללא תמחור',
      'שיעור יחידות Token שתומחרו',
      ['ניגון', 'השהיה', 'ניגון חוזר', 'המודל הקודם', 'המודל הבא'],
      'דוח שימוש שנתי ביחידות Token',
      'דוח עלויות שנתי',
    ],
    ha: [
      'Tarihin amfani da samfura',
      'Amfani na farko',
      'Amfani na ƙarshe',
      'Tace bisa sunan samfuri',
      'Ba a sami samfurin da ya dace ba',
      'An haskaka ranakun da aka rubuta bayanan amfani. An nuna lokuta bisa yankin lokaci na gida a lokacin ƙirƙirar rahoton.',
      'Samfura',
      'Yawan ranakun da ke da bayanai',
      'Yawan Token da aka yi amfani da su',
      'Ba a sani ba',
      'Kiyasin kuɗi',
      'Ba a lissafa kuɗi ba',
      'Kason Token da aka lissafa kuɗinsu',
      ['Kunna', 'Dakata', 'Sake kunnawa', 'Samfurin baya', 'Samfuri na gaba'],
      'Rahoton Token na shekara',
      'Rahoton kuɗin shekara',
    ],
    kn: [
      'ಮಾಡೆಲ್ ಬಳಕೆಯ ಇತಿಹಾಸ',
      'ಮೊದಲ ಬಳಕೆ',
      'ಕೊನೆಯ ಬಳಕೆ',
      'ಮಾಡೆಲ್ ಹೆಸರಿನ ಆಧಾರದ ಮೇಲೆ ಫಿಲ್ಟರ್ ಮಾಡಿ',
      'ಹೊಂದಾಣಿಕೆಯಾಗುವ ಯಾವುದೇ ಮಾಡೆಲ್ ಕಂಡುಬಂದಿಲ್ಲ',
      'ಬಳಕೆ ದಾಖಲಾದ ದಿನಾಂಕಗಳನ್ನು ಹೈಲೈಟ್ ಮಾಡಲಾಗಿದೆ. ವರದಿ ರಚಿಸಿದಾಗ ಇದ್ದ ಸ್ಥಳೀಯ ಸಮಯ ವಲಯದ ಪ್ರಕಾರ ಸಮಯವನ್ನು ತೋರಿಸಲಾಗಿದೆ.',
      'ಮಾದರಿಗಳು',
      'ದಾಖಲೆಗಳಿರುವ ದಿನಗಳ ಸಂಖ್ಯೆ',
      'Token ಬಳಕೆ',
      'ತಿಳಿದಿಲ್ಲ',
      'ಅಂದಾಜು ವೆಚ್ಚ',
      'ವೆಚ್ಚ ಲೆಕ್ಕ ಹಾಕಿಲ್ಲ',
      'ವೆಚ್ಚ ಲೆಕ್ಕ ಹಾಕಿದ Token ಶೇಕಡಾವಾರು',
      ['ಪ್ಲೇ ಮಾಡಿ', 'ವಿರಾಮ', 'ಮತ್ತೆ ಪ್ಲೇ ಮಾಡಿ', 'ಹಿಂದಿನ ಮಾದರಿ', 'ಮುಂದಿನ ಮಾದರಿ'],
      'Token ವಾರ್ಷಿಕ ವರದಿ',
      'ವಾರ್ಷಿಕ ವೆಚ್ಚದ ವರದಿ',
    ],
    ml: [
      'മോഡൽ ഉപയോഗ ചരിത്രം',
      'ആദ്യ ഉപയോഗം',
      'അവസാന ഉപയോഗം',
      'മോഡലിന്റെ പേര് അനുസരിച്ച് ഫിൽട്ടർ ചെയ്യുക',
      'പൊരുത്തപ്പെടുന്ന മോഡലുകളൊന്നും കണ്ടെത്തിയില്ല',
      'ഉപയോഗം രേഖപ്പെടുത്തിയ തീയതികൾ ഹൈലൈറ്റ് ചെയ്തിട്ടുണ്ട്. റിപ്പോർട്ട് തയ്യാറാക്കിയപ്പോഴുള്ള പ്രാദേശിക സമയ മേഖല അനുസരിച്ചാണ് സമയം കാണിക്കുന്നത്.',
      'മോഡലുകൾ',
      'രേഖകളുള്ള ദിവസങ്ങളുടെ എണ്ണം',
      'Token ഉപയോഗം',
      'അജ്ഞാതം',
      'ഏകദേശ ചെലവ്',
      'ചെലവ് കണക്കാക്കിയിട്ടില്ല',
      'ചെലവ് കണക്കാക്കിയ Token ശതമാനം',
      ['പ്ലേ ചെയ്യുക', 'താൽക്കാലിക വിരാമം', 'വീണ്ടും പ്ലേ ചെയ്യുക', 'മുൻ മോഡൽ', 'അടുത്ത മോഡൽ'],
      'Token വാർഷിക റിപ്പോർട്ട്',
      'വാർഷിക ചെലവ് റിപ്പോർട്ട്',
    ],
    am: [
      'የሞዴል አጠቃቀም ታሪክ',
      'የመጀመሪያ አጠቃቀም',
      'የመጨረሻ አጠቃቀም',
      'በሞዴል ስም አጣራ',
      'የሚዛመድ ሞዴል አልተገኘም',
      'አጠቃቀም የተመዘገበባቸው ቀናት ጎልተው ይታያሉ። ሰዓቶቹ የሚታዩት ሪፖርቱ ሲዘጋጅ በነበረው የአካባቢ የሰዓት ሰቅ መሠረት ነው።',
      'ሞዴሎች',
      'መረጃ የተመዘገበባቸው ቀናት ብዛት',
      'የToken ፍጆታ',
      'ያልታወቀ',
      'ግምታዊ ወጪ',
      'ወጪው አልተሰላም',
      'ወጪያቸው የተሰላ የToken መቶኛ',
      ['አጫውት', 'ለአፍታ አቁም', 'እንደገና አጫውት', 'ቀዳሚ ሞዴል', 'ቀጣይ ሞዴል'],
      'ዓመታዊ የToken ሪፖርት',
      'ዓመታዊ የወጪ ሪፖርት',
    ],
    ro: [
      'Istoricul utilizării modelelor',
      'Prima utilizare',
      'Ultima utilizare',
      'Filtrează după numele modelului',
      'Niciun model nu corespunde filtrului',
      'Zilele cu activitate înregistrată sunt evidențiate. Orele sunt afișate în fusul orar local din momentul generării raportului.',
      'Modele',
      'Zile cu date',
      'Consum de tokenuri',
      'Necunoscut',
      'Cost estimat',
      'Fără estimare',
      'Procent de tokenuri cu cost estimat',
      ['Redă', 'Pauză', 'Reia de la început', 'Modelul anterior', 'Modelul următor'],
      'Raport anual de consum de tokenuri',
      'Raport anual de costuri',
    ],
    my: [
      'မော်ဒယ် အသုံးပြုမှုမှတ်တမ်း',
      'ပထမဆုံး အသုံးပြုချိန်',
      'နောက်ဆုံး အသုံးပြုချိန်',
      'မော်ဒယ်အမည်ဖြင့် စစ်ထုတ်ရန်',
      'ကိုက်ညီသည့် မော်ဒယ် မတွေ့ပါ',
      'အသုံးပြုမှုမှတ်တမ်းရှိသည့် ရက်စွဲများကို ထင်ရှားစွာ ဖော်ပြထားသည်။ အချိန်များကို အစီရင်ခံစာ ထုတ်သည့်အချိန်က ဒေသစံတော်ချိန်ဇုန်အတိုင်း ဖော်ပြထားသည်။',
      'မော်ဒယ်များ',
      'မှတ်တမ်းရှိသည့် ရက်အရေအတွက်',
      'Token သုံးစွဲမှုပမာဏ',
      'မသိရပါ',
      'ခန့်မှန်းကုန်ကျစရိတ်',
      'ကုန်ကျစရိတ် မတွက်ရသေးပါ',
      'ကုန်ကျစရိတ် တွက်ထားသော Token ရာခိုင်နှုန်း',
      ['ဖွင့်ရန်', 'ခေတ္တရပ်ရန်', 'ပြန်ဖွင့်ရန်', 'ယခင်မော်ဒယ်', 'နောက်မော်ဒယ်'],
      'နှစ်ပတ်လည် Token အစီရင်ခံစာ',
      'နှစ်ပတ်လည် ကုန်ကျစရိတ် အစီရင်ခံစာ',
    ],
    ne: [
      'मोडेल प्रयोगको इतिहास',
      'पहिलो प्रयोग',
      'पछिल्लो प्रयोग',
      'मोडेलको नामअनुसार फिल्टर गर्नुहोस्',
      'मिल्दो मोडेल भेटिएन',
      'प्रयोग रेकर्ड भएका मितिहरू हाइलाइट गरिएका छन्। समय रिपोर्ट बनाउँदाको स्थानीय समय क्षेत्रअनुसार देखाइएको छ।',
      'मोडेलहरू',
      'अभिलेख भएका दिनको सङ्ख्या',
      'Token को प्रयोग',
      'अज्ञात',
      'अनुमानित खर्च',
      'खर्च गणना नभएको',
      'खर्च गणना गरिएका Token को प्रतिशत',
      ['चलाउनुहोस्', 'रोक्नुहोस्', 'फेरि चलाउनुहोस्', 'अघिल्लो मोडेल', 'अर्को मोडेल'],
      'Token को वार्षिक प्रतिवेदन',
      'वार्षिक खर्च प्रतिवेदन',
    ],
  };
  const make = (tag, text, cls) => {
    const e = document.createElement(tag);
    if (text != null) e.textContent = text;
    if (cls) e.className = cls;
    return e;
  };
  const stamp = (day, time) => day + (time ? ' ' + time : '');
  const dayNumber = (date) => Date.parse(date) / 86400000;
  const shades = ['#8ae0da', '#ffce86', '#acbffd', '#bfabff', '#f4a5a2'];
  function forLocale(code) {
    const [
      title,
      first,
      last,
      filter,
      none,
      note,
      models,
      count,
      total,
      unknown,
      fee,
      unpriced,
      coverage,
      controls,
      usageTitle,
      costTitle,
    ] = words[code] || words.en;
    const compact = (n) => {
      const [scale, name] = [
        [1e12, 'T'],
        [1e9, 'B'],
        [1e6, 'M'],
        [1e3, 'K'],
        [1, ''],
      ].find(([s]) => n >= s) || [1, ''];
      return ((n / scale).toLocaleString(code, { maximumFractionDigits: 2 }) + ' ' + name).trim();
    };
    const month = (n) =>
      new Date(Date.UTC(2026, n, 1)).toLocaleDateString(code, { month: 'short', timeZone: 'UTC' });
    const dateCell = (day, time) => {
      const cell = make('td');
      const label = make('time', day);
      label.dateTime = day + (time ? 'T' + time : '');
      label.dir = 'ltr';
      if (time) label.append(make('small', time));
      cell.append(label);
      return cell;
    };

    // The moving view follows first-use order. The calendar below it uses real dates.
    function journey(host, scroll, artwork, controls, paused) {
      const [play, pause, replay, previous, next] = controls;
      const reduced = paused || matchMedia('(prefers-reduced-motion: reduce)').matches;
      const sky = make('div', null, 'flightSky');
      const backdrop = make('img', null, 'flightArt');
      backdrop.alt = '';
      backdrop.src = artwork;
      const canvas = make('canvas');
      canvas.setAttribute('aria-hidden', 'true');
      const ctx = canvas.getContext('2d');
      const strip = make('div', null, 'flightRail');
      const toolbar = make('div', null, 'flightControls');
      const pos = make('span', '', 'flightCount');
      const range = make('input');
      range.type = 'range';
      range.min = '0';
      range.step = '1';
      range.setAttribute('aria-label', title);
      const button = (caption, text) => {
        const b = make('button', text);
        b.setAttribute('aria-label', caption);
        b.title = caption;
        b.type = 'button';
        return b;
      };
      const back = button(previous, '‹'),
        forward = button(next, '›'),
        toggle = button(play, play),
        restart = button(replay, '↻');
      toggle.className = 'flightToggle';
      toolbar.append(toggle, restart, pos, range, back, forward);
      sky.append(backdrop, canvas, strip);
      host.append(sky, toolbar);
      host.dir = 'ltr';
      let width = 0,
        height = 0,
        step = 0,
        origin = 0,
        travel = 0,
        cursor = 0,
        at = -1;
      let rows = [],
        tiles = [],
        visible = false,
        running = !reduced,
        frame = 0,
        last = 0,
        firstOnScreen = 0,
        lastOnScreen = -1;
      const span = () => rows.length - 1;
      // Leave time for entering the first station and for the last card to unfold.
      const intro = -0.58;
      const finish = () => span() + 0.46;
      let settled = -1;
      const y = (x) => height / 2 + 7 * Math.sin(x / 107) + 2 * Math.cos(x / 59);
      const clamped = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
      const dots = Array.from({ length: 90 }, (_, i) => [
        ((i * 73.127) % 103) / 103,
        (i * 3.743) % 1,
        i * 7.61,
      ]);
      function sync() {
        const done = cursor >= finish();
        toggle.textContent = done ? '↻  ' + replay : running ? 'Ⅱ  ' + pause : '▶  ' + play;
        toggle.title = done ? replay : running ? pause : play;
        toggle.setAttribute('aria-label', toggle.title);
        back.disabled = at <= 0;
        forward.disabled = at >= span();
        if (running && visible && rows.length && !frame) frame = requestAnimationFrame(tick);
        if (!running || !visible) {
          cancelAnimationFrame(frame);
          last = frame = 0;
        }
      }
      function seek(i, autoplay = false) {
        settled = autoplay ? -1 : clamped(i, 0, span());
        cursor = autoplay ? intro : settled === span() ? finish() : settled;
        running = autoplay;
        last = 0;
        draw();
        sync();
      }
      back.onclick = () => seek(at - 1);
      forward.onclick = () => seek(at + 1);
      restart.onclick = () => seek(0, true);
      toggle.onclick = () => {
        if (cursor >= finish()) return seek(0, true);
        running = !running;
        sync();
      };
      range.oninput = () => seek(Number(range.value));
      function tick(now) {
        frame = 0;
        if (!visible || !running || !host.isConnected) return;
        const speed = clamped(42000 / rows.length, 880, 1650);
        cursor = Math.min(finish(), cursor + (last ? Math.min(70, now - last) : 0) / speed);
        last = now;
        if (cursor >= finish()) running = false;
        const before = at;
        draw();
        if (before !== at || !running) sync();
        else frame = requestAnimationFrame(tick);
      }
      function draw() {
        if (!width || !rows.length) return;
        const lead = cursor < 0 ? origin * (1 - cursor / intro) : origin + Math.min(span(), cursor) * step;
        const shift = clamped(lead - Math.min(width - 140, Math.max(156, width * 0.82)), 0, travel);
        const front = lead - shift;
        backdrop.style.transform = 'scale(1.08) translateX(' + (-3.2 * cursor) / Math.max(1, span()) + '%)';
        ctx.clearRect(0, 0, width, height);
        for (const [x, v, k] of dots) {
          ctx.fillStyle = 'rgba(255,235,191,' + (0.37 + 0.28 * Math.cos(k + cursor * 2)) + ')';
          ctx.beginPath();
          ctx.arc(
            (((x * width - shift * 0.12) % width) + width) % width,
            v * height,
            (k % 1) + 0.25,
            0,
            Math.PI * 2,
          );
          ctx.fill();
        }
        const line = (end, color, thickness, glow = 0) => {
          ctx.beginPath();
          for (let x = 0; x < end; x += 4) ctx.lineTo(x, y(x + shift));
          ctx.lineTo(end, y(end + shift));
          ctx.lineWidth = thickness;
          ctx.strokeStyle = color;
          ctx.shadowColor = '#ffc15d';
          ctx.shadowBlur = glow;
          ctx.stroke();
          ctx.shadowBlur = 0;
        };
        ctx.setLineDash([3, 6]);
        line(width, '#adcde57a', 1);
        ctx.setLineDash([]);
        const gradient = ctx.createLinearGradient(0, 0, front, 0);
        gradient.addColorStop(0, '#59c2db');
        gradient.addColorStop(0.65, '#ffcc83');
        gradient.addColorStop(1, '#fff8cc');
        line(front, gradient, 2, 8);
        const see = clamped(Math.floor(cursor), 0, span());
        if (see !== at) {
          at = see;
          range.value = String(at);
          range.setAttribute('aria-valuetext', rows[at].text + ' · ' + rows[at].model.first);
          pos.textContent = String(at + 1).padStart(2, '0') + ' / ' + rows.length;
        }
        const start = clamped(Math.ceil((shift - origin + 32) / step), 0, span());
        const end = clamped(Math.floor((shift + width - origin + 166) / step), 0, span());
        for (let i = firstOnScreen; i <= lastOnScreen; i++) {
          if (i < start || i > end) tiles[i].hidden = true;
        }
        firstOnScreen = start;
        lastOnScreen = end;
        for (let i = start; i <= end; i++) {
          const x = origin + i * step - shift,
            cy = y(origin + i * step);
          const color = shades[i % shades.length];
          const reached = i <= at && cursor >= 0;
          const tile = tiles[i];
          tile.hidden = !reached;
          if (reached) {
            const upper = i % 2 === 0;
            const p = i <= settled ? 1 : clamped((cursor - i) * 2.3, 0, 1);
            const appear = 1 - Math.pow(1 - p, 3);
            const offset = (upper ? -1 : 1) * (18 + 47) * appear;
            tile.tabIndex = x >= 125 && x <= width - 125 ? 0 : -1;
            tile.style.transform = 'translate3d(' + (x - 128) + 'px,' + (cy - 47 + offset) + 'px,0)';
            tile.style.opacity = String(appear * clamped((x - 32) / 100, 0, 1));
            tile.classList.toggle('current', i === at);
            ctx.beginPath();
            ctx.moveTo(x, cy);
            ctx.lineTo(x, cy + (upper ? -1 : 1) * 22 * appear);
            ctx.strokeStyle = color;
            ctx.lineWidth = 1.3;
            ctx.stroke();
          }
          ctx.beginPath();
          ctx.arc(x, cy, reached ? 4 : 2.5, 0, Math.PI * 2);
          ctx.fillStyle = reached ? color : '#6f8aa8';
          ctx.fill();
        }
        const cy = y(lead);
        const glow = ctx.createRadialGradient(front, cy, 0, front, cy, 25);
        glow.addColorStop(0, '#fff5c1');
        glow.addColorStop(0.22, '#ffd58399');
        glow.addColorStop(1, '#ffac4600');
        ctx.fillStyle = glow;
        ctx.fillRect(front - 25, cy - 25, 50, 50);
        ctx.fillStyle = '#fff5ce';
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const angle = (i * Math.PI) / 4,
            r = i % 2 ? 3 : 10;
          ctx.lineTo(front + r * Math.cos(angle), cy + r * Math.sin(angle));
        }
        ctx.closePath();
        ctx.fill();
        for (let i = 0; i < 26; i++) {
          const tail = (cursor + 1 + i * 0.0767) % 1;
          const x = front - 103 * tail;
          ctx.fillStyle = 'rgba(255,228,156,' + (1 - tail) * 0.85 + ')';
          ctx.beginPath();
          ctx.arc(x, y(x + shift) + Math.sin(i * 37.3 + cursor * 3) * tail * 13, 1.25 - tail, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      function size() {
        width = sky.clientWidth;
        height = sky.clientHeight;
        if (!width || !height) return;
        const dpr = Math.min(2, devicePixelRatio || 1);
        canvas.width = Math.ceil(width * dpr);
        canvas.height = Math.ceil(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        origin = rows.length === 1 ? width / 2 : 151;
        step = clamped((width - 302) / Math.max(span(), 1), 153, Math.max(190, width * 0.58));
        travel = Math.max(0, origin + span() * step + 151 - width);
        draw();
      }
      function show(items) {
        rows = items;
        host.hidden = !rows.length;
        if (!rows.length) {
          running = false;
          sync();
          return;
        }
        firstOnScreen = 0;
        lastOnScreen = -1;
        at = -1;
        tiles = rows.map((entry, i) => {
          const { model, text } = entry;
          const card = make('button', null, 'flightCard');
          card.type = 'button';
          card.hidden = true;
          card.style.setProperty('--light', shades[i % shades.length]);
          const period = model.first === model.last ? model.first : model.first + ' – ' + model.last;
          const counts = make('span');
          const cost = make('bdi');
          entry.priceTag = cost;
          counts.append(make('bdi', compact(model.total) + ' Token'), cost);
          card.append(make('time', period), make('bdi', text), counts);
          card.title = text + ' · ' + period;
          card.onfocus = () => {
            if (running && card.matches(':focus-visible')) seek(i);
          };
          card.onclick = () => {
            seek(i);
            const previous = scroll.querySelector('.chosen');
            if (previous) previous.classList.remove('chosen');
            entry.tr.classList.add('chosen');
            scroll.scrollTop +=
              entry.tr.getBoundingClientRect().top - scroll.getBoundingClientRect().top - 55;
          };
          return card;
        });
        strip.replaceChildren(...tiles);
        range.disabled = rows.length === 1;
        range.max = String(span());
        cursor = reduced
          ? Math.min(span(), Math.max(0, Math.floor((sky.clientWidth * 0.82 - 151) / 153)))
          : intro;
        settled = reduced ? cursor : -1;
        running = !reduced;
        size();
        sync();
      }
      const resize = new ResizeObserver(size);
      resize.observe(sky);
      const observer = new IntersectionObserver(
        ([item]) => {
          visible = item.isIntersecting && item.intersectionRatio >= 0.35;
          sync();
        },
        { threshold: [0, 0.35] },
      );
      observer.observe(host);
      host.closest('dialog')?.addEventListener(
        'close',
        () => {
          running = false;
          sync();
          observer.disconnect();
          resize.disconnect();
        },
        { once: true },
      );
      return { show };
    }

    function mount(root, data, artwork, paused = false) {
      const year = data.year;
      const prices = new Map();
      for (const item of data.equivalent?.items || []) {
        const price = prices.get(item.model) || { covered: 0, cny: 0 };
        price.covered += item.total;
        price.cny += item.cny;
        prices.set(item.model, price);
      }
      const start = dayNumber(year + '-01-01');
      const length = dayNumber(year + 1 + '-01-01') - start;
      const timeline = [...data.models].sort(
        (a, b) =>
          a.first.localeCompare(b.first) ||
          (a.firstTime || '').localeCompare(b.firstTime || '') ||
          a.name.localeCompare(b.name),
      );
      const heading = make('div', null, 'historyTop');
      const intro = make('div', note, 'historyIntro');
      if (data.timeZone) intro.append(make('bdi', data.timeZone));
      const search = make('input');
      search.type = 'search';
      search.placeholder = filter;
      search.autocomplete = 'off';
      search.setAttribute('aria-label', filter);
      const status = make('output');
      status.setAttribute('aria-live', 'polite');
      heading.append(intro, search, status);
      const scroll = make('div', null, 'historyList');
      scroll.setAttribute('role', 'region');
      scroll.setAttribute('aria-label', title);
      scroll.tabIndex = 0;
      const table = make('table');
      const bar = make('tr');
      const axis = make('th');
      const months = make('div', null, 'historyAxis');
      months.dir = 'ltr';
      for (const i of [0, 3, 6, 9, 11]) months.append(make('span', month(i)));
      axis.append(months);
      const feeHeading = make('th');
      bar.append(
        make('th', models),
        axis,
        make('th', first),
        make('th', last),
        make('th', count),
        make('th', total),
        feeHeading,
      );
      table.createTHead().append(bar);
      const body = table.createTBody();
      const empty = make('div', none, 'historyEmpty');
      scroll.append(table, empty);
      const entries = timeline.map((model, i) => {
        const tr = make('tr');
        const text = model.name === 'unknown' ? unknown : model.name;
        const label = make('td');
        const name = make('bdi', text);
        label.append(name);
        const range = make('td');
        const dates =
          model.activeDates ||
          Object.keys(data.dayDetails || {}).filter((day) =>
            data.dayDetails[day].models.some((row) => row.name === model.name),
          );
        const ns = 'http://www.w3.org/2000/svg';
        const track = document.createElementNS(ns, 'svg');
        track.setAttribute('viewBox', '0 0 ' + length + ' 14');
        track.setAttribute('preserveAspectRatio', 'none');
        track.setAttribute('aria-hidden', 'true');
        const marks = document.createElementNS(ns, 'path');
        marks.setAttribute('d', dates.map((day) => 'M' + (dayNumber(day) - start + 0.5) + ' 1v12').join(''));
        marks.setAttribute('stroke', shades[i % shades.length]);
        marks.setAttribute('stroke-width', '1.6');
        track.append(marks);
        range.append(track);
        const amount = make('td');
        amount.append(make('bdi', compact(model.total)));
        amount.title = model.total.toLocaleString(code);
        const price = data.equivalent ? prices.get(model.name) : model;
        const value = make('td');
        const money = make('bdi', unpriced);
        value.append(money);
        if (price?.covered && price.covered < model.total) {
          const ratio = (100 * price.covered) / model.total;
          const label =
            ratio < 0.01
              ? '<0.01'
              : ratio > 99.99
                ? '>99.99'
                : ratio.toLocaleString(code, { maximumFractionDigits: 2 });
          const percent = make('small', label + '%');
          percent.title =
            coverage + ' · ' + price.covered.toLocaleString(code) + ' / ' + model.total.toLocaleString(code);
          percent.setAttribute('aria-label', percent.title);
          value.append(percent);
        }
        tr.append(
          label,
          range,
          dateCell(model.first, model.firstTime),
          dateCell(model.last, model.lastTime),
          make('td', model.days.toLocaleString(code)),
          amount,
          value,
        );
        return {
          tr,
          model,
          text,
          key: text.toLowerCase(),
          money,
          price,
          total: model.total,
          percent: value.querySelector('small')?.textContent,
        };
      });
      let current = 'CNY';
      function setCurrency(currency = 'CNY') {
        current = currency;
        const fx = data.fx || data.equivalent?.fx;
        feeHeading.textContent = fee + ' (' + currency + ')';
        if (entries.some((e) => e.price?.covered && e.price.covered < e.total))
          feeHeading.append(make('small', coverage));
        const formatter = new Intl.NumberFormat(code, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        for (const { money, price, priceTag, total, percent } of entries) {
          if (priceTag) priceTag.textContent = unpriced;
          if (price?.cny == null || !price.covered) continue;
          const n = currency === 'USD' ? price.cny / fx : price.cny;
          money.textContent = n > 0 && n < 0.01 ? '<' + formatter.format(0.01) : formatter.format(n);
          money.title = n.toLocaleString(code, { maximumFractionDigits: 12 }) + ' ' + currency;
          if (priceTag) {
            const symbol = currency === 'CNY' ? '¥' : '$';
            priceTag.textContent = (price.covered < total ? '≈ ' : '') + symbol + money.textContent;
            priceTag.title = fee + ' · ' + money.title + (percent ? ' · ' + coverage + ' ' + percent : '');
          }
        }
      }
      function show() {
        const q = search.value.toLowerCase().trim();
        const rows = entries.filter((item) => item.key.includes(q));
        const fragment = document.createDocumentFragment();
        for (const { tr } of rows) fragment.append(tr);
        body.replaceChildren(fragment);
        empty.hidden = rows.length > 0;
        status.textContent = rows.length + ' / ' + timeline.length;
        scroll.scrollTop = 0;
        film.show(rows);
        setCurrency(current);
      }
      search.oninput = show;
      const stage = make('div', null, 'flight');
      root.replaceChildren(stage, heading, scroll);
      const film = journey(stage, scroll, artwork, controls, paused);
      show();
      return { setCurrency };
    }
    return { title, first, last, stamp, mount, usageTitle, costTitle };
  }
  window.ModelHistory = { forLocale };
})();
