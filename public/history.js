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
      'खर्च गणना गरिएका Token को प्रतिशत',
      ['चलाउनुहोस्', 'रोक्नुहोस्', 'फेरि चलाउनुहोस्', 'अघिल्लो मोडेल', 'अर्को मोडेल'],
      'Token को वार्षिक प्रतिवेदन',
      'वार्षिक खर्च प्रतिवेदन',
    ],
  };
  const captions = {
  "zh-CN": ["返回年报", "模型明细", "继续回顾", "跳到片尾", "插画署名", "这一年，你用过 {n} 个模型", "相伴的日子", "你们的第一次相遇"],
  "zh-TW": ["返回年報", "模型明細", "繼續回顧", "跳到片尾", "插畫署名", "這一年，你用過 {n} 個模型", "相伴的日子", "你們的第一次相遇"],
  "en": ["Back to report", "Model details", "Continue recap", "Skip to the end", "Artwork credits", "You used {n} models this year", "Days together", "First encounter"],
  "es": ["Volver al informe", "Detalles del modelo", "Continuar el resumen", "Ir al final", "Créditos de las ilustraciones", "Este año usaste {n} modelos", "Días juntos", "Primer encuentro"],
  "hi": ["रिपोर्ट पर लौटें", "मॉडल का विवरण", "झलकियाँ देखना जारी रखें", "अंत पर जाएँ", "चित्रकारों के नाम", "इस साल आपने {n} मॉडल इस्तेमाल किए", "साथ बिताए दिन", "पहली मुलाकात"],
  "ar": ["العودة إلى التقرير", "تفاصيل النموذج", "متابعة ملخص العام", "الانتقال إلى النهاية", "أسماء الرسّامين", "بلغ عدد النماذج التي استخدمتها هذا العام {n}", "أيامكما معًا", "لقاؤكما الأول"],
  "fr": ["Retour au bilan", "Détails du modèle", "Reprendre la rétrospective", "Aller à la fin", "Crédits des illustrations", "Vous avez utilisé {n} modèles cette année", "Jours passés ensemble", "Première rencontre"],
  "bn": ["রিপোর্টে ফিরুন", "মডেলের বিবরণ", "ফিরে দেখা চালিয়ে যান", "শেষে যান", "শিল্পীদের নাম", "এ বছর আপনি {n}টি মডেল ব্যবহার করেছেন", "একসঙ্গে কাটানো দিন", "প্রথম দেখা"],
  "pt": ["Voltar ao relatório", "Detalhes do modelo", "Continuar a retrospectiva", "Pular para o final", "Créditos das ilustrações", "Este ano você usou {n} modelos", "Dias juntos", "Primeiro encontro"],
  "ru": ["Вернуться к отчёту", "Подробности о модели", "Продолжить обзор", "К финалу", "Авторы иллюстраций", "Использовано моделей за год — {n}", "Дни вместе", "Первая встреча"],
  "id": ["Kembali ke laporan", "Detail model", "Lanjutkan kilas balik", "Langsung ke akhir", "Kredit ilustrasi", "Tahun ini kamu menggunakan {n} model", "Hari-hari bersama", "Pertemuan pertama"],
  "ur": ["رپورٹ پر واپس جائیں", "ماڈل کی تفصیل", "جائزہ جاری رکھیں", "اختتام پر جائیں", "مصوروں کے نام", "اس سال آپ نے {n} ماڈل استعمال کیے", "ساتھ گزارے دن", "پہلی ملاقات"],
  "de": ["Zurück zum Bericht", "Modelldetails", "Rückblick fortsetzen", "Zum Ende springen", "Bildnachweise", "Dieses Jahr hast du {n} Modelle genutzt", "Gemeinsame Tage", "Erste Begegnung"],
  "ja": ["年次レポートに戻る", "モデルの詳細", "振り返りを続ける", "エンディングへ", "イラストのクレジット", "今年は{n}種類のモデルを使いました", "一緒に過ごした日数", "初めて出会った日"],
  "pa": ["ਰਿਪੋਰਟ ’ਤੇ ਵਾਪਸ ਜਾਓ", "ਮਾਡਲ ਦਾ ਵੇਰਵਾ", "ਝਲਕੀਆਂ ਦੇਖਣਾ ਜਾਰੀ ਰੱਖੋ", "ਅੰਤ ’ਤੇ ਜਾਓ", "ਚਿੱਤਰਕਾਰਾਂ ਦੇ ਨਾਂ", "ਇਸ ਸਾਲ ਤੁਸੀਂ {n} ਮਾਡਲ ਵਰਤੇ", "ਇਕੱਠੇ ਬਿਤਾਏ ਦਿਨ", "ਪਹਿਲੀ ਮੁਲਾਕਾਤ"],
  "mr": ["अहवालावर परत जा", "मॉडेलचे तपशील", "आढावा पुढे पाहा", "शेवटी जा", "चित्रकारांची नावे", "या वर्षी तुम्ही {n} मॉडेल्स वापरली", "सोबत घालवलेले दिवस", "पहिली भेट"],
  "te": ["నివేదికకు తిరిగి వెళ్లండి", "మోడల్ వివరాలు", "సమీక్షను కొనసాగించండి", "చివరికి వెళ్లండి", "చిత్రకారుల పేర్లు", "ఈ ఏడాది మీరు {n} మోడళ్లను ఉపయోగించారు", "కలిసి గడిపిన రోజులు", "తొలి పరిచయం"],
  "tr": ["Rapora dön", "Model ayrıntıları", "Özete devam et", "Sona atla", "Çizerler", "Bu yıl {n} model kullandın", "Birlikte geçen günler", "İlk karşılaşma"],
  "ta": ["அறிக்கைக்குத் திரும்பு", "மாடல் விவரங்கள்", "கண்ணோட்டத்தைத் தொடரவும்", "இறுதிக்குச் செல்", "ஓவியர்களின் பெயர்கள்", "இந்த ஆண்டு நீங்கள் {n} மாடல்களைப் பயன்படுத்தினீர்கள்", "ஒன்றாகக் கழித்த நாட்கள்", "முதல் சந்திப்பு"],
  "vi": ["Quay lại báo cáo", "Chi tiết mô hình", "Xem tiếp phần tổng kết", "Chuyển đến cuối", "Họa sĩ minh họa", "Năm nay bạn đã dùng {n} mô hình", "Những ngày bên nhau", "Lần đầu gặp gỡ"],
  "ko": ["보고서로 돌아가기", "모델 상세 정보", "계속 돌아보기", "마지막으로 건너뛰기", "일러스트 출처", "올해 모델 {n}개를 사용했어요", "함께한 날들", "첫 만남"],
  "it": ["Torna al report", "Dettagli del modello", "Continua il riepilogo", "Vai alla fine", "Crediti delle illustrazioni", "Quest’anno hai usato {n} modelli", "Giorni insieme", "Primo incontro"],
  "fa": ["بازگشت به گزارش", "جزئیات مدل", "ادامهٔ مرور سال", "رفتن به پایان", "نام تصویرگران", "امسال از {n} مدل استفاده کردید", "روزهای با هم بودن", "اولین آشنایی"],
  "sw": ["Rudi kwenye ripoti", "Maelezo ya modeli", "Endelea na muhtasari", "Ruka hadi mwisho", "Wachoraji", "Mwaka huu ulitumia modeli {n}", "Siku mlizokuwa pamoja", "Mkutano wa kwanza"],
  "gu": ["અહેવાલ પર પાછા જાઓ", "મૉડલની વિગતો", "ઝલક જોવાનું ચાલુ રાખો", "અંતે જાઓ", "ચિત્રકારોનાં નામ", "આ વર્ષે તમે {n} મૉડલ વાપર્યાં", "સાથે વિતાવેલા દિવસો", "પહેલી મુલાકાત"],
  "th": ["กลับไปที่รายงาน", "รายละเอียดโมเดล", "ดูสรุปต่อ", "ข้ามไปตอนจบ", "เครดิตภาพประกอบ", "ปีนี้คุณใช้ไป {n} โมเดล", "วันที่อยู่ด้วยกัน", "การพบกันครั้งแรก"],
  "pl": ["Wróć do raportu", "Szczegóły modelu", "Kontynuuj podsumowanie", "Przejdź do końca", "Autorzy ilustracji", "Liczba modeli użytych w tym roku — {n}", "Wspólne dni", "Pierwsze spotkanie"],
  "uk": ["Повернутися до звіту", "Докладніше про модель", "Продовжити огляд", "Перейти до кінця", "Автори ілюстрацій", "За рік використано моделей — {n}", "Дні разом", "Перша зустріч"],
  "ms": ["Kembali ke laporan", "Butiran model", "Teruskan imbas kembali", "Lompat ke akhir", "Kredit ilustrasi", "Tahun ini anda menggunakan {n} model", "Hari-hari bersama", "Pertemuan pertama"],
  "fil": ["Bumalik sa ulat", "Mga detalye ng modelo", "Ituloy ang pagbabalik-tanaw", "Lumaktaw sa dulo", "Mga gumuhit ng ilustrasyon", "Gumamit ka ng {n} modelo ngayong taon", "Mga araw na magkasama", "Unang pagkikita"],
  "nl": ["Terug naar het verslag", "Modeldetails", "Verder met de terugblik", "Naar het einde", "Illustratiecredits", "Dit jaar heb je {n} modellen gebruikt", "Dagen samen", "Eerste ontmoeting"],
  "he": ["חזרה לדוח", "פרטי המודל", "המשך הסיכום", "דילוג לסוף", "קרדיטים לאיורים", "השנה השתמשת ב־{n} מודלים", "ימים ביחד", "המפגש הראשון"],
  "ha": ["Koma ga rahoto", "Bayanin samfuri", "Ci gaba da waiwaye", "Tsallaka zuwa ƙarshe", "Sunayen masu zane", "A bana kun yi amfani da samfura {n}", "Kwanakin da kuka yi tare", "Haɗuwarku ta farko"],
  "kn": ["ವರದಿಗೆ ಹಿಂತಿರುಗಿ", "ಮಾಡೆಲ್ ವಿವರಗಳು", "ವರ್ಷದ ಹಿನ್ನೋಟ ಮುಂದುವರಿಸಿ", "ಕೊನೆಗೆ ಹೋಗಿ", "ಚಿತ್ರಕಾರರ ಹೆಸರುಗಳು", "ಈ ವರ್ಷ ನೀವು {n} ಮಾಡೆಲ್‌ಗಳನ್ನು ಬಳಸಿದ್ದೀರಿ", "ಒಟ್ಟಿಗೆ ಕಳೆದ ದಿನಗಳು", "ಮೊದಲ ಭೇಟಿ"],
  "ml": ["റിപ്പോർട്ടിലേക്ക് മടങ്ങുക", "മോഡൽ വിവരങ്ങൾ", "തിരിഞ്ഞുനോട്ടം തുടരുക", "അവസാനത്തിലേക്ക് പോകുക", "ചിത്രകാരന്മാരുടെ പേരുകൾ", "ഈ വർഷം നിങ്ങൾ {n} മോഡലുകൾ ഉപയോഗിച്ചു", "ഒരുമിച്ച് ചെലവിട്ട ദിവസങ്ങൾ", "ആദ്യ കൂടിക്കാഴ്ച"],
  "am": ["ወደ ሪፖርቱ ተመለስ", "የሞዴል ዝርዝር መረጃ", "የዓመቱን ቅኝት ቀጥል", "ወደ መጨረሻው ዝለል", "የሠዓሊዎች ስም", "በዚህ ዓመት {n} ሞዴሎችን ተጠቅመዋል", "አብራችሁ ያሳለፋችሁት ቀናት", "የመጀመሪያ ግንኙነት"],
  "ro": ["Înapoi la raport", "Detalii despre model", "Continuă retrospectiva", "Sari la final", "Autorii ilustrațiilor", "Modele folosite anul acesta — {n}", "Zile împreună", "Prima întâlnire"],
  "my": ["အစီရင်ခံစာသို့ ပြန်ရန်", "မော်ဒယ်အသေးစိတ်", "နှစ်ချုပ်ကို ဆက်ကြည့်ရန်", "အဆုံးသို့ ကျော်သွားရန်", "သရုပ်ဖော်ပန်းချီဆရာများ", "ဒီနှစ်မှာ မော်ဒယ် {n} ခု အသုံးပြုခဲ့ပါတယ်", "အတူဖြတ်သန်းခဲ့တဲ့ ရက်တွေ", "ပထမဆုံး တွေ့ဆုံမှု"],
  "ne": ["प्रतिवेदनमा फर्कनुहोस्", "मोडेलको विवरण", "वर्षको समीक्षा जारी राख्नुहोस्", "अन्त्यमा जानुहोस्", "चित्रकारहरूको नाम", "यस वर्ष तपाईंले {n} वटा मोडेल प्रयोग गर्नुभयो", "सँगै बिताएका दिनहरू", "पहिलो भेट"]
};
  const skipText = {
    'zh-CN': '跳过', 'zh-TW': '跳過', en: 'Skip', es: 'Saltar', hi: 'छोड़ें', ar: 'تخطّي',
    fr: 'Passer', bn: 'এড়িয়ে যান', pt: 'Pular', ru: 'Пропустить', id: 'Lewati', ur: 'چھوڑیں',
    de: 'Überspringen', ja: 'スキップ', pa: 'ਛੱਡੋ', mr: 'वगळा', te: 'దాటవేయి', tr: 'Atla',
    ta: 'தவிர்', vi: 'Bỏ qua', ko: '건너뛰기', it: 'Salta', fa: 'رد کردن', sw: 'Ruka',
    gu: 'છોડો', th: 'ข้าม', pl: 'Pomiń', uk: 'Пропустити', ms: 'Langkau', fil: 'Lumaktaw',
    nl: 'Overslaan', he: 'דילוג', ha: 'Tsallaka', kn: 'ಬಿಟ್ಟುಬಿಡಿ', ml: 'ഒഴിവാക്കുക',
    am: 'ዝለል', ro: 'Sari', my: 'ကျော်ရန်', ne: 'छोड्नुहोस्',
  };
  const continueText = {
    'zh-CN': '继续', 'zh-TW': '繼續', en: 'Continue', es: 'Continuar', hi: 'जारी रखें', ar: 'متابعة',
    fr: 'Continuer', bn: 'চালিয়ে যান', pt: 'Continuar', ru: 'Продолжить', id: 'Lanjutkan', ur: 'جاری رکھیں',
    de: 'Weiter', ja: '続ける', pa: 'ਜਾਰੀ ਰੱਖੋ', mr: 'पुढे जा', te: 'కొనసాగించండి', tr: 'Devam et',
    ta: 'தொடரவும்', vi: 'Tiếp tục', ko: '계속', it: 'Continua', fa: 'ادامه', sw: 'Endelea',
    gu: 'ચાલુ રાખો', th: 'ดำเนินการต่อ', pl: 'Kontynuuj', uk: 'Продовжити', ms: 'Teruskan', fil: 'Ituloy',
    nl: 'Verder', he: 'המשך', ha: 'Ci gaba', kn: 'ಮುಂದುವರಿಸಿ', ml: 'തുടരുക',
    am: 'ቀጥል', ro: 'Continuă', my: 'ဆက်ရန်', ne: 'जारी राख्नुहोस्',
  };
  const planText = {
    "zh-CN": ["订阅套餐", "按实际使用天数统计。一天用过两种套餐，两边各记一天。"],
    "zh-TW": ["訂閱方案", "按實際使用天數統計。一天用過兩種方案，兩邊各計一天。"],
    "en": ["Plans", "Each plan counts the days you used it, including days when you used more than one plan."],
    "es": ["Planes", "Solo se cuentan los días de actividad con un plan identificado. Puede haber varios planes el mismo día."],
    "hi": ["सदस्यता प्लान", "सिर्फ़ वे दिन गिने जाते हैं जब उपयोग हुआ और प्लान का नाम दर्ज था। एक दिन में कई प्लान हो सकते हैं।"],
    "ar": ["باقات الاشتراك", "تُحتسب أيام النشاط التي سُجّلت فيها الباقة فقط. قد تظهر عدة باقات في اليوم نفسه."],
    "fr": ["Abonnements", "Seuls les jours d’activité où une formule est indiquée sont comptés. Plusieurs formules peuvent figurer le même jour."],
    "bn": ["সাবস্ক্রিপশন প্ল্যান", "শুধু যেসব দিনে ব্যবহারের রেকর্ডে প্ল্যানের নাম আছে, সেসব দিন গোনা হয়। একই দিনে একাধিক প্ল্যান থাকতে পারে।"],
    "pt": ["Planos", "Só entram na contagem os dias de atividade com plano identificado. Pode haver vários planos no mesmo dia."],
    "ru": ["Тарифы", "Учитываются только дни активности с указанием тарифа. За один день может быть отмечено несколько тарифов."],
    "id": ["Paket langganan", "Hanya hari aktif dengan label paket yang dihitung. Beberapa paket bisa tercatat pada hari yang sama."],
    "ur": ["سبسکرپشن پلان", "صرف وہ دن گنے جاتے ہیں جن میں استعمال کے ساتھ پلان کا نام بھی درج ہے۔ ایک ہی دن میں کئی پلان درج ہو سکتے ہیں۔"],
    "de": ["Abos", "Es zählen nur aktive Tage mit Tarifangabe. Am selben Tag können mehrere Tarife erfasst sein."],
    "ja": ["契約プラン", "プランごとに利用日数を数えます。同じ日に複数のプランを使うと、それぞれに 1 日を加えます。"],
    "pa": ["ਸਬਸਕ੍ਰਿਪਸ਼ਨ ਪਲਾਨ", "ਸਿਰਫ਼ ਉਹੀ ਦਿਨ ਗਿਣੇ ਜਾਂਦੇ ਹਨ ਜਦੋਂ ਵਰਤੋਂ ਦੇ ਨਾਲ ਪਲਾਨ ਦਾ ਨਾਂ ਵੀ ਦਰਜ ਹੈ। ਇੱਕੋ ਦਿਨ ਕਈ ਪਲਾਨ ਦਰਜ ਹੋ ਸਕਦੇ ਹਨ।"],
    "mr": ["सदस्यत्व योजना", "वापराच्या नोंदीत योजनेचे नाव असलेले दिवसच मोजले जातात. एकाच दिवशी अनेक योजनांची नोंद असू शकते."],
    "te": ["సబ్‌స్క్రిప్షన్ ప్లాన్‌లు", "వినియోగంతో పాటు ప్లాన్ పేరు నమోదైన రోజులను మాత్రమే లెక్కిస్తాం. ఒకే రోజు పలు ప్లాన్‌లు నమోదు కావచ్చు. ఈ తేదీలు సబ్‌స్క్రిప్షన్ వ్యవధిని సూచించవు."],
    "tr": ["Abonelik planları", "Yalnızca plan adı kayıtlı olan etkin günler sayılır. Aynı gün birden fazla plan olabilir."],
    "ta": ["சந்தாத் திட்டங்கள்", "பயன்பாட்டுடன் திட்டத்தின் பெயரும் பதிவான நாட்கள் மட்டுமே கணக்கில் சேரும். ஒரே நாளில் பல திட்டங்கள் பதிவாகலாம். இந்தத் தேதிகள் சந்தா காலத்தைக் குறிக்காது."],
    "vi": ["Gói đăng ký", "Chỉ tính những ngày có hoạt động và có ghi tên gói. Một ngày có thể có nhiều gói."],
    "ko": ["구독 요금제", "요금제가 표시된 사용일만 집계해요. 같은 날 여러 요금제가 기록될 수 있어요."],
    "it": ["Piani", "Si contano solo i giorni di attività con un piano indicato. Nello stesso giorno possono comparire più piani."],
    "fa": ["طرح‌های اشتراک", "فقط روزهای فعالیتی شمرده می‌شوند که نام طرح در آن‌ها ثبت شده است. ممکن است در یک روز چند طرح ثبت شود."],
    "sw": ["Mipango ya usajili", "Ni siku za matumizi zenye jina la mpango pekee zinazohesabiwa. Siku moja inaweza kuwa na mipango kadhaa."],
    "gu": ["સબ્સ્ક્રિપ્શન પ્લાન", "ફક્ત એવા દિવસો ગણાય છે જ્યારે વપરાશ સાથે પ્લાનનું નામ પણ નોંધાયું હોય. એક જ દિવસે અનેક પ્લાન નોંધાઈ શકે છે."],
    "th": ["แพ็กเกจสมาชิก", "นับเฉพาะวันที่ใช้งานและมีชื่อแพ็กเกจกำกับ ในวันเดียวกันอาจมีหลายแพ็กเกจ วันที่เริ่มต้นและสิ้นสุดไม่ได้ระบุระยะเวลาสมาชิก และไม่ใช้คำนวณยอดที่จ่ายจริง"],
    "pl": ["Plany subskrypcji", "Liczą się tylko dni aktywności z oznaczeniem planu. Jednego dnia może pojawić się kilka planów."],
    "uk": ["Тарифні плани", "Враховуються лише дні активності із зазначеним тарифом. За один день може бути зафіксовано кілька тарифів."],
    "ms": ["Pelan langganan", "Hanya hari aktif dengan label pelan dikira. Beberapa pelan boleh direkodkan pada hari yang sama."],
    "fil": ["Mga plano", "Mga araw lang na may aktibidad at nakatalang plano ang binibilang. Puwedeng may ilang plano sa iisang araw."],
    "nl": ["Abonnementen", "Alleen actieve dagen met een vermeld abonnement tellen mee. Op één dag kunnen meerdere abonnementen staan."],
    "he": ["מסלולי מנוי", "רק ימי פעילות שצוין בהם מסלול נכללים בספירה. באותו יום יכולים להופיע כמה מסלולים."],
    "ha": ["Tsare-tsaren biyan kuɗi", "Ana ƙirga ranakun amfani da aka rubuta sunan tsari kawai. Ana iya samun tsare-tsare da yawa a rana ɗaya."],
    "kn": ["ಚಂದಾದಾರಿಕೆ ಯೋಜನೆಗಳು", "ಬಳಕೆಯ ಜೊತೆಗೆ ಯೋಜನೆಯ ಹೆಸರೂ ದಾಖಲಾಗಿರುವ ದಿನಗಳನ್ನು ಮಾತ್ರ ಎಣಿಸಲಾಗುತ್ತದೆ. ಒಂದೇ ದಿನ ಹಲವು ಯೋಜನೆಗಳು ದಾಖಲಾಗಬಹುದು. ಈ ದಿನಾಂಕಗಳು ಚಂದಾದಾರಿಕೆಯ ಅವಧಿಯನ್ನು ಸೂಚಿಸುವುದಿಲ್ಲ."],
    "ml": ["സബ്‌സ്‌ക്രിപ്‌ഷൻ പ്ലാനുകൾ", "ഉപയോഗത്തോടൊപ്പം പ്ലാനിന്റെ പേരും രേഖപ്പെടുത്തിയ ദിവസങ്ങൾ മാത്രമാണ് എണ്ണുന്നത്. ഒരേ ദിവസം ഒന്നിലധികം പ്ലാനുകൾ ഉണ്ടാകാം. ഈ തീയതികൾ സബ്‌സ്‌ക്രിപ്‌ഷൻ കാലാവധി സൂചിപ്പിക്കുന്നില്ല."],
    "am": ["የምዝገባ ዕቅዶች", "አገልግሎቱን ከተጠቀሙባቸው ቀናት የዕቅዱ ስም የተመዘገበባቸው ብቻ ይቆጠራሉ። በአንድ ቀን ብዙ ዕቅዶች ሊመዘገቡ ይችላሉ። እነዚህ ቀናት የምዝገባውን ቆይታ አያሳዩም።"],
    "ro": ["Abonamente", "Se numără doar zilele de activitate în care este indicat un abonament. În aceeași zi pot apărea mai multe abonamente."],
    "my": ["စာရင်းသွင်းထားသော အစီအစဉ်များ", "အသုံးပြုပြီး အစီအစဉ်အမည် မှတ်တမ်းတင်ထားသည့် ရက်များကိုသာ ရေတွက်ပါသည်။ တစ်ရက်တည်းတွင် အစီအစဉ်များစွာ ရှိနိုင်ပါသည်။ ဤရက်စွဲများသည် စာရင်းသွင်းထားသည့် သက်တမ်းကို မဖော်ပြပါ။"],
    "ne": ["सदस्यता योजना", "प्रयोगसँगै योजनाको नाम पनि रेकर्ड भएका दिनहरू मात्र गनिन्छन्। एकै दिनमा धेरै योजना हुन सक्छन्।"],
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
      coverage,
      controls,
      usageTitle,
      costTitle,
    ] = words[code] || words.en;
    const compact = (n) => {
      const [scale, name] = [
        [1e12, ['zh-CN', 'zh-TW', 'ja'].includes(code) ? '兆' : 'T'],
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

    const [plansTitle, planNote] = planText[code] || planText.en;
    const dayCount = new Intl.NumberFormat(code, { style: 'unit', unit: 'day', unitDisplay: 'long' });
    const planLabel = (name) => {
      const labels = { pro: 'Pro', promax: 'Pro Max', prolite: 'Pro Lite', plus: 'Plus', team: 'Team',
        free: 'Free', enterprise: 'Enterprise', business: 'Business', edu: 'Edu', go: 'Go',
        max: 'Max', 'ai pro': 'AI Pro', 'ai ultra': 'AI Ultra' };
      return Object.hasOwn(labels, name) ? labels[name] : name;
    };
    // Each sprite grips the edge of a ticket. The label, dates and SVG
    // brand marks remain searchable, legible text even without the picture.
    function planSheet(plans) {
      const panel = make('div', null, 'planSheet');
      const heading = make('h2', plansTitle);
      heading.tabIndex = -1;
      panel.append(heading, make('p', planNote));
      const timeline = make('div', null, 'planRows');
      const byDate = [...plans].sort((a, b) => a.first.localeCompare(b.first) || b.total - a.total);
      const tools = { codex: 'Codex', claude: 'Claude Code', dsh: 'DSH', gemini: 'Gemini CLI',
        copilot: 'GitHub Copilot', opencode: 'OpenCode', 'antigravity-cli': 'Antigravity CLI',
        'antigravity-extension': 'Antigravity', qwen: 'Qwen Code', kimi: 'Kimi CLI', zcode: 'ZCode',
        workbuddy: 'WorkBuddy', sclaw: 'SClaw', micode: 'MiMo Code', mimocode: 'MiMo Code' };
      for (const item of byDate) {
        const row = make('div', null, 'planItem');
        const name = make('div', null, 'planIdentity');
        const harness = item.client || 'codex';
        const role = window.ModelReel.planFriend(harness, item.name, item.from || item.to);
        const { sticker, grip, color } = window.ModelReel.friend(role);
        row.style.setProperty('--plan-accent', color);
        sticker.classList.add('planFriend');
        name.style.setProperty('--grip', String(grip));
        name.append(sticker);
        const ticket = make('div', null, 'planPass');
        const plan = make('bdi', planLabel(item.name));
        window.ModelReel.decorate(plan, harness, true, item.from || item.to);
        ticket.append(make('small', Object.hasOwn(tools, harness) ? tools[harness] : harness), plan);
        name.append(ticket);
        const dates = make('div');
        const range = item.first === item.last ? item.first : item.first + '　→　' + item.last;
        const datesLine = make('bdi', range);
        datesLine.dir = 'ltr';
        const versions = [item.from, item.to].filter((m) => m && m !== 'unknown');
        const names = make('small');
        for (const version of new Set(versions)) {
          if (names.childNodes.length) names.append('　→　');
          names.append(window.ModelReel.decorate(make('bdi', version), version));
        }
        names.dir = 'ltr';
        dates.append(datesLine, names);
        const days = make('div');
        days.append(make('small', count), make('bdi', dayCount.format(item.days)));
        const volume = make('div');
        volume.append(make('small', total), make('bdi', compact(item.total)));
        volume.title = item.total.toLocaleString(code);
        row.append(name, days, volume, dates);
        timeline.append(row);
      }
      panel.append(timeline);
      return panel;
    }

    // A report page, never a dialog. The ledger and the film are mutually exclusive views.
    function watch(data, { asset, reelPortraits, currency = 'CNY', paused = false, credits, onExit,
      startAtPlans = false, sampleLabel = '' } = {}) {
      if (!data.models?.length || document.getElementById('modelRecap')) return;
      const [back, details, resume, skip, credit, recap, together, encounter] = captions[code] || captions.en;
      const [play, pause, replay, previous, next] = controls;
      const reduced = paused || matchMedia('(prefers-reduced-motion: reduce)').matches;
      const page = make('main');
      page.id = 'modelRecap';
      page.setAttribute('aria-label', title);
      page.classList.toggle('isStill', reduced);
      const previousFocus = document.activeElement;
      const top = window.scrollY;
      const oldTitle = document.title;
      const stage = make('div', null, 'reelStage');
      const bar = make('div', null, 'reelNav');
      const toolbar = make('div', null, 'reelTools');
      toolbar.dir = 'ltr';
      const button = (label, cls, fn) => {
        const b = make('button', label, cls);
        b.type = 'button';
        b.onclick = fn;
        return b;
      };
      const icon = (label, cls, fn, d) => {
        const b = button('', cls, fn);
        b.title = label;
        b.setAttribute('aria-label', label);
        const ns = 'http://www.w3.org/2000/svg';
        const svg = document.createElementNS(ns, 'svg');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('aria-hidden', 'true');
        const path = document.createElementNS(ns, 'path');
        path.setAttribute('d', d);
        svg.append(path);
        b.append(svg);
        return b;
      };
      const backButton = button(back, 'reelBack', leave);
      const label = button([sampleLabel, data.year, title].filter(Boolean).join('   /   '), 'reelTitle', () => {
        complete = false;
        seek(-1);
      });
      if (sampleLabel) label.setAttribute('data-sample', sampleLabel);
      const prev = icon(previous, 'reelPrev', () => move(-1), 'M15 5l-7 7 7 7');
      const toggle = icon(play, 'reelToggle', togglePlayback, '');
      const forward = icon(next, 'reelNext', () => move(1), 'M9 5l7 7-7 7');
      const skipPath = 'M5 5l10 7-10 7zM19 5v14';
      const finish = icon(skip, 'reelSkip', end, skipPath);
      const shortSkip = skipText[code] || skipText.en;
      const routeSkip = icon(shortSkip, 'reelRouteSkip', end, skipPath);
      routeSkip.title = skip;
      routeSkip.prepend(shortSkip);
      const band = make('div', null, 'reelRouteBand');
      const track = make('div', null, 'reelTrack');
      band.dir = 'ltr';
      // Keep the shortcut ahead of the star buttons in the tab order.
      band.append(routeSkip, track);
      const listButton = button(details, 'reelList', () => showDetails(false));
      const plans = data.plans?.length ? planSheet(data.plans) : null;
      const tiers = button(plansTitle, 'reelPlans', () => showDetails(true));
      toolbar.append(prev, toggle, forward, finish);
      bar.append(backButton, label, toolbar);
      if (plans) bar.append(tiers);
      bar.append(listButton);

      const root = make('div');
      root.id = 'modelLog';
      root.hidden = true;
      const { entries, table, search, greet } = ledger(root, data, currency, jump);
      const source = make('details', null, 'reelSources');
      source.append(make('summary', credit), make('pre', credits));
      root.append(source);
      let chapter = make('div');
      const epilogue = make('div', null, 'reelEnd');
      epilogue.hidden = true;
      const again = button(replay, 'reelAgain', restart);
      const slider = make('input');
      slider.type = 'range';
      slider.min = '0';
      slider.max = String(entries.length - 1);
      slider.dir = 'ltr';
      slider.setAttribute('aria-label', title);
      const number = make('output');
      number.dir = 'ltr';
      slider.oninput = () => seek(Number(slider.value));
      const known = entries.filter(({ model }) => model.name !== 'unknown').length;
      const totalModels = known > 1 ? recap.replace('{n}', known.toLocaleString(code)) : '';
      const proceed = button(continueText[code] || continueText.en, 'reelContinue', leave);
      epilogue.append(again, slider, number, proceed);
      stage.append(chapter, epilogue, band);
      page.append(bar, stage, root);
      if (plans) {
        plans.hidden = true;
        page.append(plans);
      }

      const duration = 3600;
      const calendar = new Intl.DateTimeFormat(code, {
        month: 'short', day: 'numeric', timeZone: 'UTC', calendar: 'gregory',
      });
      const clock = (day, time, caption) => {
        const block = make('div');
        const date = make('time', calendar.format(new Date(day)));
        date.dateTime = day + (time ? 'T' + time : '');
        date.title = stamp(day, time);
        if (time) date.append(make('bdi', time));
        block.append(make('span', caption), date);
        return block;
      };
      const metric = (value, label, tooltip) => {
        const block = make('div');
        const amount = make('bdi', value);
        if (tooltip) amount.title = tooltip;
        block.append(make('span', label), amount);
        return block;
      };
      const digits = (n) => n.toLocaleString(code);
      const symbol = currency === 'USD' ? '$' : '¥';
      const moneyLabel = (entry) => (entry.percent ? '≈ ' : '') + symbol + entry.money.textContent;
      const route = window.ModelReel.route(track, entries, {
        reelPortraits,
        select: (i) => {
          complete = false;
          seek(i);
          toggle.focus({ preventScroll: true });
        },
        date: (day) => calendar.format(new Date(day)),
        amount: (entry) => {
          const parts = [dayCount.format(entry.model.days), compact(entry.model.total) + ' Token'];
          if (entry.price?.covered && entry.price.cny != null) parts.push(moneyLabel(entry));
          return parts.join(' · ');
        },
      });
      const scene = window.ModelReel.create(stage, asset, reduced, route);
      let index = -1, elapsed = 0, frame = 0, lastTick = null;
      let running = !reduced, complete = false, detail = false;
      const overview = () => index < 0 || index === entries.length;
      const heading = () => (entries[index]?.text || data.year) + ' · ' + title + ' | ModelCost';
      const lastDate = entries.reduce((end, { model }) => model.last > end ? model.last : end, '');
      function showMap() {
        const header = make('div', null, 'routeHeading');
        const dates = make('span', entries[0].model.first + '　—　' + lastDate);
        dates.dir = 'ltr';
        header.append(dates, make('h2', title));
        if (totalModels) {
          const summary = make('div', totalModels);
          if (entries.length > known) {
            const other = { 'zh-CN': '另有一组记录未标明型号', 'zh-TW': '另有一組記錄未標示型號',
              en: 'One group has no model name' };
            summary.append(make('span', '　·　' + (other[code] || unknown + ' × 1')));
          }
          header.append(summary);
        }
        return header;
      }
      function layoutRoute() {
        routeSkip.hidden = complete;
        // The canvas and star buttons must share the same width in every language.
        stage.style.setProperty('--route-width', track.clientWidth + 'px');
        route.layout(index, overview());
        routeSkip.style.top = route.wave(1) * 100 + '%';
      }
      function render() {
        const wide = overview();
        stage.classList.toggle('wideShot', wide);
        stage.classList.toggle('fastCut', !running);
        layoutRoute();
        scene.switchScene(entries[index]?.model.name || '', entries[index + 1]?.model.name);
        const content = wide ? showMap() : showModel();
        chapter.replaceWith(content);
        chapter = content;
        document.title = heading();
        slider.value = String(Math.min(index, entries.length - 1));
        slider.setAttribute('aria-valuetext', entries[index]?.text || title);
        number.textContent = Math.min(index + 1, entries.length) + ' / ' + entries.length;
        scene.draw(elapsed / 1000);
      }
      function showModel() {
        const entry = entries[index];
        const { model, text, money, percent, price } = entry;
        const hero = make('div', null, 'reelCopy');
        const date = make('div', null, 'reelDates');
        date.dir = 'ltr';
        const start = clock(model.first, model.firstTime, first);
        const stop = clock(model.last, model.lastTime, last);
        start.dir = stop.dir = document.documentElement.dir || 'ltr';
        date.append(start, make('i'), stop);
        const stats = make('div', null, 'reelStats');
        const priced = price?.covered && price.cny != null;
        const feeBlock = metric(moneyLabel(entry), fee, money.title);
        if (percent) feeBlock.append(make('small', coverage + ' ' + percent));
        const volume = metric(compact(model.total), total, digits(model.total));
        stats.append(metric(dayCount.format(model.days), together, count), volume);
        if (priced) stats.append(feeBlock);
        const name = make('h2');
        const identifier = make('bdi', text);
        name.append(window.ModelReel.decorate(identifier, model.name));
        if (text.length > 16) name.classList.add('reelLong');
        if (text.length > 32) name.classList.add('reelVeryLong');
        const role = route.roles?.get(model.name);
        const tierLabel = role?.distinctTier && role.stature === 'senior'
          ? { 'zh-CN': '本年同厂最高档', 'zh-TW': '本年同廠最高階', en: 'Top tier this year', ja: '今年の最上位モデル' }
          : role?.rank > 0 && role.rank <= 2
            ? { 'zh-CN': '轻量型号', 'zh-TW': '輕量型號', en: 'Compact model', ja: '軽量モデル' }
            : null;
        const intro = make('div', tierLabel?.[code] || (model.name === 'unknown' ? title : encounter), 'reelKicker');
        hero.append(intro, name, date, stats);
        return hero;
      }

      function tick(now) {
        if (!running || detail || document.hidden || !page.isConnected) return;
        if (lastTick !== null) elapsed += Math.min(150, now - lastTick);
        lastTick = now;
        if (elapsed >= (overview() ? 4600 : duration)) {
          if (index + 1 === entries.length) return end();
          index++;
          elapsed = 0;
          render();
          prev.disabled = false;
        }
        scene.draw(elapsed / 1000);
        frame = requestAnimationFrame(tick);
      }
      function sync() {
        cancelAnimationFrame(frame);
        lastTick = null;
        const playing = running && !document.hidden && !detail;
        page.classList.toggle('reelHeld', !playing);
        epilogue.hidden = !complete;
        finish.hidden = complete;
        prev.disabled = index < 0;
        forward.disabled = index === entries.length;
        const action = running ? pause : index === entries.length ? replay : play;
        toggle.title = action;
        toggle.setAttribute('aria-label', action);
        toggle.querySelector('path').setAttribute('d', running ? 'M9 6v12m6-12v12' : 'M7 5l11 7-11 7z');
        if (playing) frame = requestAnimationFrame(tick);
      }
      function seek(i) {
        index = Math.max(-1, Math.min(entries.length, i));
        elapsed = running ? 0 : 1700;
        render();
        sync();
      }
      function move(dir) {
        if (dir > 0 && index >= entries.length - 1) return end();
        if (dir < 0 && index === 0) complete = false;
        seek(index + dir);
      }
      function end() {
        running = false;
        complete = true;
        seek(entries.length);
        again.focus({ preventScroll: true });
      }
      function restart() {
        complete = false;
        running = true;
        seek(-1);
        toggle.focus({ preventScroll: true });
      }
      function togglePlayback() {
        if (index === entries.length) return restart();
        if (complete) {
          complete = false;
          elapsed = 0;
          layoutRoute();
        }
        running = !running;
        sync();
      }
      function showDetails(showPlans) {
        detail = true;
        sync();
        document.title = (showPlans ? plansTitle : details) + ' | ModelCost';
        label.disabled = stage.hidden = toolbar.hidden = tiers.hidden = true;
        root.hidden = showPlans;
        listButton.textContent = resume;
        listButton.onclick = hideDetails;
        if (showPlans) {
          plans.hidden = false;
          plans.querySelector('h2').focus({ preventScroll: true });
          return;
        }
        const row = entries[index]?.tr;
        if (row && table.contains(row)) greet(entries[index].model.name);
        else greet(entries.find((entry) => table.contains(entry.tr))?.model.name || '');
        table.querySelector('.chosen')?.classList.remove('chosen');
        row?.classList.add('chosen');
        row?.scrollIntoView({ block: 'center' });
        search.focus({ preventScroll: true });
      }
      function hideDetails() {
        detail = false;
        label.disabled = stage.hidden = toolbar.hidden = tiers.hidden = false;
        if (plans) plans.hidden = true;
        root.hidden = true;
        listButton.textContent = details;
        listButton.onclick = () => showDetails(false);
        document.title = heading();
        resize();
        sync();
        toggle.focus({ preventScroll: true });
      }
      function jump(i) {
        running = false;
        complete = false;
        hideDetails();
        seek(i);
      }
      function key(event) {
        if (event.altKey || event.metaKey || event.ctrlKey) return;
        if (event.key === 'Escape') {
          if (detail) hideDetails();
          else leave();
        } else if (detail || event.target === slider) return;
        else if (event.key === 'ArrowRight') move(1);
        else if (event.key === 'ArrowLeft') move(-1);
        else if (event.key === 'End') end();
        else if (event.key === 'Home') {
          complete = false;
          seek(-1);
        }
        else if (event.key === ' ' && !event.target.closest('button')) togglePlayback();
        else return;
        event.preventDefault();
      }
      function resize() {
        if (detail) return;
        scene.resize();
        layoutRoute();
        scene.draw(elapsed / 1000);
      }
      function leave() {
        cancelAnimationFrame(frame);
        state.abort();
        page.remove();
        document.body.classList.remove('watchingHistory');
        document.title = oldTitle;
        window.scrollTo({ top, behavior: 'instant' });
        previousFocus?.focus({ preventScroll: true });
        onExit?.();
      }
      const state = new AbortController();
      const options = { signal: state.signal };
      window.addEventListener('resize', resize, options);
      document.addEventListener('visibilitychange', sync, options);
      document.addEventListener('keydown', key, options);
      document.body.classList.add('watchingHistory');
      document.body.append(page);
      scene.resize();
      seek(-1);
      if (startAtPlans && plans) showDetails(true);
      else toggle.focus({ preventScroll: true });
    }

    function ledger(root, data, currency, jump) {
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
      const guide = make('span', null, 'historyFriend');
      let active;
      function greet(name) {
        const role = window.ModelReel.scene(name).actor;
        if (role === active) return;
        active = role;
        guide.replaceChildren(window.ModelReel.friend(role).sticker);
      }
      heading.append(intro, guide, search, status);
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
        const link = make('button');
        link.append(window.ModelReel.decorate(name, model.name));
        tr.onpointerenter = link.onfocus = () => greet(model.name);
        link.onclick = () => jump(i);
        label.append(link);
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
        const money = make('bdi');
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
      function setCurrency() {
        if (!entries.some((e) => e.price?.covered && e.price.cny != null)) {
          feeHeading.hidden = true;
          for (const entry of entries) entry.money.parentElement.hidden = true;
          return;
        }
        const fx = data.fx || data.equivalent?.fx;
        feeHeading.textContent = fee + ' (' + currency + ')';
        if (entries.some((e) => e.price?.covered && e.price.covered < e.total))
          feeHeading.append(make('small', coverage));
        const formatter = new Intl.NumberFormat(code, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        for (const { money, price } of entries) {
          if (price?.cny == null || !price.covered) continue;
          const n = currency === 'USD' ? price.cny / fx : price.cny;
          money.textContent = n > 0 && n < 0.01 ? '<' + formatter.format(0.01) : formatter.format(n);
          money.title = n.toLocaleString(code, { maximumFractionDigits: 12 }) + ' ' + currency;
        }
      }
      function show() {
        const q = search.value.toLowerCase().trim();
        const rows = entries.filter((item) => item.key.includes(q));
        greet(rows[0]?.model.name || '');
        const fragment = document.createDocumentFragment();
        for (const { tr } of rows) fragment.append(tr);
        body.replaceChildren(fragment);
        empty.hidden = rows.length > 0;
        status.textContent = rows.length + ' / ' + timeline.length;
        scroll.scrollTop = 0;
      }
      search.oninput = show;
      root.append(heading, scroll);
      setCurrency();
      show();
      return { entries, table, search, greet };
    }
    return { title, first, last, stamp, watch, usageTitle, costTitle, plansTitle, planSheet, planLabel };
  }
  window.ModelHistory = { forLocale };
})();
