/* ============================================================================
 * PathoMaster v3.0 — 4-bosqich, 4.1-qism: Asosiy Test Dvigateli (window.PM_QUIZ)
 * Fayl yo‘li: js/04-quiz-errors.js
 * ----------------------------------------------------------------------------
 * Vazifalari:
 *  - Savollar banki (34 ta demo/bazaviy savol + PM_TOPICS + custom/Supabase)
 *  - Mavzu testi (tasodifiy savollar va variantlar, darhol izoh, progress bar)
 *  - 70%+ natijada PM_TOPICS.recordTestScore(topicId, pct) bilan qulf ochish
 *  - Halol XP (anti-farming): har bir mavzu uchun XP faqat 1-marta beriladi
 *  - Xatolarni avtomatik yig‘ish (4.3 Xatolar ombori uchun yagona xotira/API)
 *  - 4.2 (Imtihon), 4.3 (Xatolar ombori), 4.4 (Bank admin/import) plagin ulagichi
 *  - #pm-overlays-root, #pm-modals-root, pm:ready, pm:tabChanged, pm:openModule
 *  - Yorug‘ va tungi mavzu (CSS variables), telefon/planshet (Redmi Pad 2) mos
 * ============================================================================ */

(function (window, document) {
  'use strict';

  // Qayta yuklanishdan himoya
  if (window.PM_QUIZ && window.PM_QUIZ._initialized && window.PM_QUIZ.version === '3.0.4.1') {
    return;
  }

  /* ==========================================================================
   * 1. KONFIGURATSIYA VA XOTIRA KALITLARI
   * ========================================================================== */
  const VERSION = '3.0.4.1';
  const STORAGE_KEY = 'pm_v3_quiz_state';
  const CUSTOM_BANK_KEY = 'pm_v3_quiz_custom_bank';
  const REPORTS_KEY = 'pm_v3_quiz_reports';
  const EXAM_LOG_KEY = 'pm_v3_exam_logs';
  const OVERLAY_ID = 'pm-quiz-overlay';
  const HUB_OVERLAY_ID = 'pm-quiz-hub-overlay';
  const STYLE_ID = 'pm-quiz-styles';
  const TOAST_ID = 'pm-quiz-toast';

  function getCfg(key, fallback) {
    const cfg = window.PM_CONFIG || {};
    if (cfg[key] !== undefined) return cfg[key];
    if (cfg.quiz && cfg.quiz[key] !== undefined) return cfg.quiz[key];
    if (cfg.rules && cfg.rules[key] !== undefined) return cfg.rules[key];
    return fallback;
  }

  const RULES = {
    get passScore() { return Number(getCfg('passScore', 70)) || 70; },
    get mistakeClearScore() { return Number(getCfg('mistakeClearScore', 80)) || 80; },
    get xpFirstPass() { return Number(getCfg('quizXpReward', 40)) || 40; },
    get examDefaultMinutes() { return Number(getCfg('examDefaultMinutes', 20)) || 20; },
    get examDefaultCount() { return Number(getCfg('examDefaultCount', 20)) || 20; }
  };

  /* ==========================================================================
   * 2. BAZAVIY MAVZULAR METAMA’LUMOTLARI (PM_TOPICS yo‘q bo‘lsa zaxira)
   * ========================================================================== */
  const DEFAULT_TOPICS_META = [
    {
      id: 't1',
      order: 1,
      icon: '🧬',
      color: '#2563EB',
      title: 'Distrofiya',
      subtitle: 'Parenximatoz, stromal-tomir va aralash distrofiyalar'
    },
    {
      id: 't2',
      order: 2,
      icon: '☠️',
      color: '#DC2626',
      title: 'Nekroz va Apoptoz',
      subtitle: 'Hujayra o‘limi turlari, yadro o‘zgarishlari va oqibatlari'
    },
    {
      id: 't3',
      order: 3,
      icon: '🔥',
      color: '#D97706',
      title: 'Yallig‘lanish',
      subtitle: 'Alteratsiya, ekssudatsiya, proliferatsiya va granulemalar'
    },
    {
      id: 't4',
      order: 4,
      icon: '🩸',
      color: '#7C3AED',
      title: 'Tromboz va Emboliya',
      subtitle: 'Virxov triadasi, tromb turlari va emboliya xillari'
    },
    {
      id: 't5',
      order: 5,
      icon: '🔬',
      color: '#059669',
      title: 'O‘smalar',
      subtitle: 'Atipizm, xavfsiz/xavfli farqi va metastazlanish'
    }
  ];

  /* ==========================================================================
   * 3. DEMO VA BAZAVIY SAVOLLAR BANKI (34 ta — M.S. Abdullaxo‘jayeva asosida)
   * ========================================================================== */
  const BASE_QUESTIONS = [
    // ---- 1-MAVZU: DISTROFIYA (10 ta — PRO-darajadagi to‘liq demo mavzu) ----
    {
      id: 't1_q1',
      topicId: 't1',
      q: 'Miokardning parenximatoz yog‘li distrofiyasi makroskopik jihatdan qanday nomlanadi?',
      opts: ['Yo‘lbars yuragi', 'Tukli yurak', 'Sovutli yurak', 'Buqa yuragi'],
      ans: 0,
      exp: 'O‘choqli yog‘ to‘planishi (ko‘proq venoz bo‘limlar atrofida) endokard ostida sariq-oq chiziqlar hosil qilib, «yo‘lbars yuragi» manzarasini beradi.',
      diff: 'easy',
      tier: 'free'
    },
    {
      id: 't1_q2',
      topicId: 't1',
      q: 'To‘qima kesmalarida neytral yog‘larni aniqlash uchun qaysi gistokimyoviy bo‘yoq ishlatiladi?',
      opts: ['Sudan III', 'Kongo qizil', 'Toluidin ko‘ki', 'Perls reaksiyasi'],
      ans: 0,
      exp: 'Sudan III (shuningdek Sudan IV va Oil Red O) neytral yog‘lar — triglitseridlarni to‘q sariq-qizil rangga bo‘yaydi.',
      diff: 'easy',
      tier: 'free'
    },
    {
      id: 't1_q3',
      topicId: 't1',
      q: 'Amiloidozni tasdiqlashda «oltin standart» gistokimyoviy usul qaysi?',
      opts: ['Kongo qizil (qutblangan nurda olma-yashil)', 'Gematoksilin-eozin', 'Van-Gizon bo‘yog‘i', 'ShIK (PAS) reaksiyasi'],
      ans: 0,
      exp: 'Amiloid Kongo qizil bilan g‘isht-qizilga bo‘yaladi, qutblangan mikroskop ostida esa olma-yashil (apple-green) qo‘sh sinish beradi.',
      diff: 'easy',
      tier: 'free'
    },
    {
      id: 't1_q4',
      topicId: 't1',
      q: 'Quyidagi stromal-tomir (mezenximal) distrofiyalardan qaysi biri qaytar jarayon hisoblanadi?',
      opts: ['Mukoid bo‘kish', 'Fibrinoid bo‘kish', 'Gialinoz', 'Amiloidoz'],
      ans: 0,
      exp: 'Mukoid bo‘kish biriktiruvchi to‘qimaning yuzaki va qaytar dezorganizatsiyasidir; fibrinoid bo‘kish esa chuqur va qaytmas.',
      diff: 'medium',
      tier: 'free'
    },
    {
      id: 't1_q5',
      topicId: 't1',
      q: 'Hujayra membranalari va oqsil-lipid komplekslarining parchalanishi hisobiga kelib chiqadigan distrofiya mexanizmi nima deyiladi?',
      opts: ['Dekompozitsiya (faneroz)', 'Infiltratsiya', 'Transformatsiya', 'Buzilgan sintez'],
      ans: 0,
      exp: 'Dekompozitsiya (faneroz) — murakkab tuzilmalar parchalanib, yashirin lipid va oqsillarning sitoplazmada ko‘rinib qolishidir.',
      diff: 'medium',
      tier: 'free'
    },
    {
      id: 't1_q6',
      topicId: 't1',
      q: 'Qaysi distrofiya turi og‘ir kechganda hujayraning «ballon distrofiyasi» va kolikvatsion nekroziga o‘tishi mumkin?',
      opts: ['Gidropik (vakuol) distrofiya', 'Muguz distrofiya', 'Gialinoz', 'Kalsinoz'],
      ans: 0,
      exp: 'Gidropik distrofiyada sitoplazma va organellalarda suv to‘planib, hujayra shishib «ballon» shakliga kiradi va yorilib nobud bo‘ladi.',
      diff: 'medium',
      tier: 'free'
    },
    {
      id: 't1_q7',
      topicId: 't1',
      q: 'Surunkali alkogolizmda jigarning diffuz yog‘li distrofiyasi (steatozi) makroskopik qanday ataladi?',
      opts: ['G‘oz jigari', 'Muskat jigari', 'Tosh jigar', 'Tugunchali jigar'],
      ans: 0,
      exp: 'Gepatotsitlarda triglitseridlar diffuz to‘planganda jigar kattalashadi, yumshaydi va sariq-jigarrang tus oladi («g‘oz jigari»).',
      diff: 'easy',
      tier: 'free'
    },
    {
      id: 't1_q8',
      topicId: 't1',
      q: 'Gemosiderin (uch valentli temir pigmenti)ni mikroskopda aniqlash uchun qaysi reaksiya o‘tkaziladi?',
      opts: ['Perls reaksiyasi (Berlin ko‘ki)', 'Sudan III bo‘yog‘i', 'Masson trixromi', 'Kongo qizil'],
      ans: 0,
      exp: 'Perls reaksiyasida temir ionlari kaliy ferrotsianid bilan reaksiyaga kirishib, to‘q ko‘k (Berlin ko‘ki) rang beradi.',
      diff: 'medium',
      tier: 'pro'
    },
    {
      id: 't1_q9',
      topicId: 't1',
      q: 'Qandli diabetda buyrak kanalchalari epiteliysida glikogen infiltratsiyasi qaysi bo‘yoq bilan malina-qizil bo‘yaladi?',
      opts: ['ShIK (PAS) reaksiyasi', 'Perls reaksiyasi', 'Sudan IV', 'Toluidin ko‘ki'],
      ans: 0,
      exp: 'ShIK (PAS — periodic acid–Schiff) reaksiyasi glikogen va mukopolisaxaridlarni yorqin malina-qizil rangda namoyon qiladi.',
      diff: 'medium',
      tier: 'pro'
    },
    {
      id: 't1_q10',
      topicId: 't1',
      q: 'Bir turdagi oziq moddasining boshqa turga (masalan, uglevodning yog‘ga) aylanishi qaysi morfogenetik mexanizmga kiradi?',
      opts: ['Transformatsiya', 'Faneroz', 'Infiltratsiya', 'Kariolizis'],
      ans: 0,
      exp: 'Transformatsiya — moddalar almashinuvida bir sinfdagi birikmalardan boshqa sinfdagi moddalar (ko‘pincha uglevod va oqsildan yog‘) hosil bo‘lishidir.',
      diff: 'hard',
      tier: 'pro'
    },

    // ---- 2-MAVZU: NEKROZ VA APOPTOZ (6 ta) ----
    {
      id: 't2_q1',
      topicId: 't2',
      q: 'Nekrozda hujayra yadrosining mayda xromatin bo‘lakchalariga parchalanib ketishi nima deb ataladi?',
      opts: ['Karioreksis', 'Kariopiknoz', 'Kariolizis', 'Plazmoliz'],
      ans: 0,
      exp: 'Yadro o‘zgarishlari ketma-ketligi: kariopiknoz (burishish) → karioreksis (parchalanish) → kariolizis (erish).',
      diff: 'easy',
      tier: 'free'
    },
    {
      id: 't2_q2',
      topicId: 't2',
      q: 'Bosh miyadagi ishemik infarkt o‘chog‘ida nekrozning qaysi turi rivojlanadi?',
      opts: ['Kollikvatsion (ho‘l) nekroz', 'Koagulyatsion (quruq) nekroz', 'Kazeoz nekroz', 'Mumsimon nekroz'],
      ans: 0,
      exp: 'Bosh miya suyuqlik va lipidlarga boy bo‘lgani uchun to‘qima erib yumshaydi (kollikvatsion nekroz va keyinchalik kista).',
      diff: 'easy',
      tier: 'free'
    },
    {
      id: 't2_q3',
      topicId: 't2',
      q: 'Kazeoz (tvorogsimon) nekroz qaysi kasallik uchun eng xos belgi hisoblanadi?',
      opts: ['Sil (tuberkulyoz)', 'Revmatizm', 'Ateroskleroz', 'O‘tkir pankreatit'],
      ans: 0,
      exp: 'Sil granulemasi markazida oq-sarg‘ish, uvalanuvchan kazeoz (suzmasimon) nekroz shakllanadi.',
      diff: 'easy',
      tier: 'free'
    },
    {
      id: 't2_q4',
      topicId: 't2',
      q: 'Apoptozni nekrozdan ajratib turuvchi eng muhim morfologik belgi qaysi?',
      opts: ['Atrofida yallig‘lanish reaksiyasi bo‘lmaydi', 'Ko‘p hujayralar bir vaqtda yorilib o‘ladi', 'Hujayra membranasi to‘liq parchalanadi', 'Faqat og‘ir ishemiyada kuzatiladi'],
      ans: 0,
      exp: 'Apoptozda hujayra membranasi butun qolib, apoptotik tanachalar makrofaglar bilan yutiladi — yallig‘lanish chaqirmaydi.',
      diff: 'medium',
      tier: 'free'
    },
    {
      id: 't2_q5',
      topicId: 't2',
      q: 'Nekroz o‘chog‘ining biriktiruvchi to‘qima bilan almashinishi (chandiq hosil bo‘lishi) nima deyiladi?',
      opts: ['Organizatsiya', 'Petrifikatsiya', 'Sekvestratsiya', 'Inkapsulyatsiya'],
      ans: 0,
      exp: 'Organizatsiya — o‘lik to‘qima o‘rniga granulyatsion to‘qima o‘sib kirib, chandiqlanishidir (masalan, kardioskleroz).',
      diff: 'medium',
      tier: 'free'
    },
    {
      id: 't2_q6',
      topicId: 't2',
      q: 'O‘lik suyak bo‘lagining tirik to‘qimadan ajralib, so‘rilmay turishi (osteomiyelitda) nima deb ataladi?',
      opts: ['Sekvestratsiya', 'Mutilatsiya', 'Ossifikatsiya', 'Gialinoz'],
      ans: 0,
      exp: 'Sekvestr — autolizga uchramaydigan va chandiqlanmaydigan o‘lik to‘qima (ko‘pincha suyak) bo‘lagidir.',
      diff: 'medium',
      tier: 'free'
    },

    // ---- 3-MAVZU: YALLIG‘LANISH (6 ta) ----
    {
      id: 't3_q1',
      topicId: 't3',
      q: 'Yiringli ekssudatning to‘qimalararo bo‘shliqlarga chegarasiz, diffuz tarqalishi qanday nomlanadi?',
      opts: ['Flegmona', 'Abssess', 'Empiyema', 'Furunkul'],
      ans: 0,
      exp: 'Flegmona — chegaralanmagan, diffuz yiringli yallig‘lanish. Abssess esa piogen membrana bilan chegaralangan bo‘ladi.',
      diff: 'easy',
      tier: 'free'
    },
    {
      id: 't3_q2',
      topicId: 't3',
      q: 'Fibrinoz yallig‘lanishning difteritik turi krupoz turidan nimasi bilan farq qiladi?',
      opts: ['Fibrin pardasi chuqur birikkan va ko‘chirilsa qonaydi', 'Parda yuzaki joylashib oson ko‘chadi', 'Ekssudatda faqat eritrotsitlar bo‘ladi', 'Faqat seroz pardalarda uchraydi'],
      ans: 0,
      exp: 'Difteritik yallig‘lanish yassi epiteliyda chuqur nekroz bilan kechadi; parda qiyin ko‘chib, chuqur yara va qonash qoldiradi.',
      diff: 'medium',
      tier: 'free'
    },
    {
      id: 't3_q3',
      topicId: 't3',
      q: 'O‘tkir yiringli yallig‘lanish o‘chog‘ida qaysi hujayralar asosiy o‘rin tutadi?',
      opts: ['Neytrofil leykotsitlar', 'Plazmatik hujayralar', 'Fibroblastlar', 'T-limfotsitlar'],
      ans: 0,
      exp: 'Yiringli ekssudatning asosini tirik va nobud bo‘lgan neytrofillar (yiring tanachalari) tashkil qiladi.',
      diff: 'easy',
      tier: 'free'
    },
    {
      id: 't3_q4',
      topicId: 't3',
      q: 'Tabiiy tana bo‘shliqlari (masalan, plevra bo‘shlig‘i, o‘t pufagi)da yiring to‘planishi nima deyiladi?',
      opts: ['Empiyema', 'Flegmona', 'Abssess', 'Gidrops'],
      ans: 0,
      exp: 'Empiyema — anatomik bo‘shliqlarda (plevra, gaymor bo‘shlig‘i, appendiks) yiring yig‘ilishidir.',
      diff: 'easy',
      tier: 'free'
    },
    {
      id: 't3_q5',
      topicId: 't3',
      q: 'Sil granulemasiga xos, yadrolari taqasimon joylashgan ko‘p yadroli gigant hujayralar qanday ataladi?',
      opts: ['Pirogov-Langxans hujayralari', 'Virxov hujayralari', 'Mikulich hujayralari', 'Aschoff hujayralari'],
      ans: 0,
      exp: 'Pirogov-Langxans gigant hujayralari sil granulemasining klassik belgisi bo‘lib, yadrolari chetda taqa shaklida joylashadi.',
      diff: 'medium',
      tier: 'free'
    },
    {
      id: 't3_q6',
      topicId: 't3',
      q: '«Tukli yurak» (cor villosum) qaysi yallig‘lanish turida kuzatiladi?',
      opts: ['Fibrinoz perikardit', 'Seroz perikardit', 'Gemorragik perikardit', 'Proliferativ miokardit'],
      ans: 0,
      exp: 'Krupoz fibrinoz perikarditda epikarddagi fibrin iplari yurak qisqarishi ta’sirida tuksimon ko‘rinish oladi.',
      diff: 'medium',
      tier: 'free'
    },

    // ---- 4-MAVZU: TROMBOZ VA EMBOLIYA (6 ta) ----
    {
      id: 't4_q1',
      topicId: 't4',
      q: 'Quyidagilardan qaysi biri Virxov triadasiga KIRMAYDI?',
      opts: ['Arterial gipotoniya', 'Endoteliyning shikastlanishi', 'Qon oqimining sekinlashishi', 'Qonning giperkoagulyatsiyasi'],
      ans: 0,
      exp: 'Virxov triadasi 3 omildan iborat: tomir devori shikasti, gemodinamika buzilishi va giperkoagulyatsiya.',
      diff: 'easy',
      tier: 'free'
    },
    {
      id: 't4_q2',
      topicId: 't4',
      q: 'Trombni o‘limdan keyingi qon laxtasidan ajratib turuvchi asosiy makroskopik belgi qaysi?',
      opts: ['Quruq, g‘adir-budur va devorga yopishgan', 'Nam, silliq va elastik', 'Tomir bo‘shlig‘ida erkin yotadi', 'Hech qachon qatlamli bo‘lmaydi'],
      ans: 0,
      exp: 'Hayot davomidagi tromb quruq, mo‘rt, Zahn chiziqli g‘adir-budur yuzaga ega va tomir devoriga mustahkam yopishgan bo‘ladi.',
      diff: 'easy',
      tier: 'free'
    },
    {
      id: 't4_q3',
      topicId: 't4',
      q: 'Uzun naysimon suyaklar (son suyagi) singanda emboliyaning qaysi turi rivojlanish xavfi yuqori?',
      opts: ['Yog‘li emboliya', 'Gazli emboliya', 'Havo emboliyasi', 'Amniotik emboliya'],
      ans: 0,
      exp: 'Suyak iligidagi yog‘ tomchilari shikastlangan venalarga o‘tib, o‘pka va miya kapillyarlarini tiqib qo‘yadi.',
      diff: 'easy',
      tier: 'free'
    },
    {
      id: 't4_q4',
      topicId: 't4',
      q: 'Ochiq oval darcha orqali embolning o‘ng bo‘lmachadan chap bo‘lmachaga o‘tishi nima deyiladi?',
      opts: ['Paradoksal emboliya', 'Retrograd emboliya', 'Ortoqrad emboliya', 'Mikrob emboliyasi'],
      ans: 0,
      exp: 'Paradoksal emboliyada venoz tizim emboli o‘pkani chetlab o‘tib, katta qon aylanish arteriyalariga tushadi.',
      diff: 'medium',
      tier: 'free'
    },
    {
      id: 't4_q5',
      topicId: 't4',
      q: 'DVS-sindromda mikrotsirkulyatsiya tomirlarida asosan qaysi tromb turi hosil bo‘ladi?',
      opts: ['Gialin tromb', 'Oq tromb', 'Qizil tromb', 'Qatlamli tromb'],
      ans: 0,
      exp: 'Gialin tromblar buzilgan eritrotsit, trombotsit va plazma oqsillaridan tuzilib, DVS-sindromda kapillyar/venulalarda yuzaga keladi.',
      diff: 'medium',
      tier: 'free'
    },
    {
      id: 't4_q6',
      topicId: 't4',
      q: 'Organizatsiyalangan tromb ichida endoteliy bilan qoplangan yangi qon o‘tuvchi yoriqlar paydo bo‘lishi nima deb ataladi?',
      opts: ['Rekanalizatsiya', 'Septik erish', 'Petrifikatsiya', 'Tromboemboliya'],
      ans: 0,
      exp: 'Rekanalizatsiya natijasida tromblangan tomir bo‘shlig‘i bo‘ylab qon oqimi qisman tiklanadi.',
      diff: 'medium',
      tier: 'free'
    },

    // ---- 5-MAVZU: O‘SMALAR (6 ta) ----
    {
      id: 't5_q1',
      topicId: 't5',
      q: 'Epiteliy to‘qimasidan kelib chiqadigan xavfli o‘sma qanday nomlanadi?',
      opts: ['Rak (karsinoma)', 'Sarkoma', 'Adenoma', 'Papilloma'],
      ans: 0,
      exp: 'Rak (karsinoma) — epiteliy xavfli o‘smasi; adenoma/papilloma xavfsiz, sarkoma esa mezenximal xavfli o‘smadir.',
      diff: 'easy',
      tier: 'free'
    },
    {
      id: 't5_q2',
      topicId: 't5',
      q: 'Xavfsiz o‘smalarga qaysi o‘sish turi xos?',
      opts: ['Ekspansiv o‘sish', 'Infiltrativ o‘sish', 'Invaziv-destruktiv o‘sish', 'Metastatik o‘sish'],
      ans: 0,
      exp: 'Xavfsiz o‘smalar ekspansiv o‘sib, atrofdagi to‘qimalarni yemirmay suradi va kapsula hosil qiladi.',
      diff: 'easy',
      tier: 'free'
    },
    {
      id: 't5_q3',
      topicId: 't5',
      q: 'Sarkomalar ko‘pincha birinchi navbatda qaysi yo‘l bilan metastaz beradi?',
      opts: ['Gematogen yo‘l bilan', 'Limfogen yo‘l bilan', 'Perinevral yo‘l bilan', 'Kanalikulyar yo‘l bilan'],
      ans: 0,
      exp: 'Sarkomalar qon tomir devoriga erta o‘sib kirishi sababli asosan gematogen yo‘l bilan (ko‘pincha o‘pkaga) metastazlanadi.',
      diff: 'medium',
      tier: 'free'
    },
    {
      id: 't5_q4',
      topicId: 't5',
      q: 'Hujayra polimorfizmi, yadro giperxromiyasi va patologik mitozlar qaysi jarayonning belgisidir?',
      opts: ['Hujayra atipizmi (xavfli o‘sma)', 'To‘qima atipizmi (xavfsiz o‘sma)', 'Giperplaziya', 'Metaplaziya'],
      ans: 0,
      exp: 'Hujayra atipizmi (patologik mitoz, giperxromiya, polimorfizm) xavfli o‘smalarning eng muhim mikroskopik belgisidir.',
      diff: 'medium',
      tier: 'free'
    },
    {
      id: 't5_q5',
      topicId: 't5',
      q: 'O‘sma hujayralarining bazal membranani yormasdan faqat epiteliy qavatida joylashishi qanday ataladi?',
      opts: ['Carcinoma in situ', 'Invaziv rak', 'Metastatik rak', 'Skirr'],
      ans: 0,
      exp: 'Carcinoma in situ («joyidagi rak») — invaziya va metastaz bermagan eng erta xavfli bosqich.',
      diff: 'medium',
      tier: 'free'
    },
    {
      id: 't5_q6',
      topicId: 't5',
      q: 'Xavfsiz o‘smalarda quyidagi xususiyatlardan qaysi biri KUZATILMAYDI?',
      opts: ['Metastazlanish', 'To‘qima atipizmi', 'Sekin o‘sish', 'Kapsula hosil qilishi'],
      ans: 0,
      exp: 'Xavfsiz o‘smalar hech qachon metastaz bermaydi — bu ularni xavfli o‘smalardan ajratuvchi asosiy mezon.',
      diff: 'easy',
      tier: 'free'
    }
  ];

  /* ==========================================================================
   * 4. YORDAMCHI FUNKSIYALAR (XSS HIMOYA, SHUFFLE, EVENT, STORAGE)
   * ========================================================================== */
  function esc(str) {
    return String(str === undefined || str === null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeImgUrl(url) {
    if (!url || typeof url !== 'string') return '';
    const trimmed = url.trim();
    if (/^(https?:\/\/|data:image\/)/i.test(trimmed)) return trimmed;
    return '';
  }

  function shuffle(arr) {
    const a = Array.isArray(arr) ? arr.slice() : [];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = a[i];
      a[i] = a[j];
      a[j] = tmp;
    }
    return a;
  }

  function readJSON(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return parsed !== null && parsed !== undefined ? parsed : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function writeJSON(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      return false;
    }
  }

  function formatDuration(sec) {
    const s = Math.max(0, Math.floor(Number(sec) || 0));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  function emit(name, detail) {
    try {
      document.dispatchEvent(new CustomEvent(name, { detail: detail || {}, bubbles: true }));
    } catch (e) {}
  }

  function getUserObj() {
    if (window.PM_AUTH && typeof window.PM_AUTH.getUser === 'function') {
      try {
        const u = window.PM_AUTH.getUser();
        if (u) return u;
      } catch (e) {}
    }
    if (window.PM_AUTH && typeof window.PM_AUTH.getCurrentUser === 'function') {
      try {
        const u = window.PM_AUTH.getCurrentUser();
        if (u) return u;
      } catch (e) {}
    }
    if (window.PM_STATE && window.PM_STATE.user) return window.PM_STATE.user;
    if (window.PM_STATE && window.PM_STATE.profile) return window.PM_STATE.profile;
    return null;
  }

  function getUserId() {
    const u = getUserObj();
    if (u && (u.id || u.userId || u.nick || u.username)) {
      return String(u.id || u.userId || u.nick || u.username);
    }
    return 'local_guest';
  }

  function isProUser() {
    const u = getUserObj();
    if (u && (u.isPro || u.tier === 'pro' || u.plan === 'pro')) return true;
    if (window.PM_STATE && (window.PM_STATE.isPro || window.PM_STATE.plan === 'pro')) return true;
    return false;
  }

  function isTestMode() {
    if (window.PM_STATE && window.PM_STATE.testMode === true) return true;
    const u = getUserObj();
    if (u && u.testMode === true) return true;
    return false;
  }

  function getUserRole() {
    const u = getUserObj();
    if (u && u.role) return String(u.role).toLowerCase();
    if (window.PM_STATE && window.PM_STATE.role) return String(window.PM_STATE.role).toLowerCase();
    return 'student';
  }

  function canManageBank() {
    const role = getUserRole();
    if (window.PM_ROLES) {
      if (typeof window.PM_ROLES.hasPermission === 'function') {
        try {
          if (
            window.PM_ROLES.hasPermission(role, 'manage_quizzes') ||
            window.PM_ROLES.hasPermission(role, 'upload_content') ||
            window.PM_ROLES.hasPermission(role, 'manage_content')
          ) {
            return true;
          }
        } catch (e) {}
      }
      if (typeof window.PM_ROLES.can === 'function') {
        try {
          if (window.PM_ROLES.can('upload_content') || window.PM_ROLES.can('manage_quizzes')) {
            return true;
          }
        } catch (e) {}
      }
    }
    const adminRoles = ['super_admin', 'superadmin', 'elevated_admin', 'content_admin', 'supervisor_admin', 'dept_head', 'admin', 'staff'];
    return adminRoles.includes(role);
  }

  function getSupabaseClient() {
    const db = window.PM_DB;
    if (!db) return null;
    if (db.client && typeof db.client.from === 'function') return db.client;
    if (db.supabase && typeof db.supabase.from === 'function') return db.supabase;
    if (typeof db.from === 'function') return db;
    return null;
  }

  /* ==========================================================================
   * 5. HOLAT (STATE) BOSHQARUVI — HAR BIR FOYDALANUVCHI UCHUN ALOHIDA
   * ========================================================================== */
  const defaultUserQuizState = () => ({
    passedTopics: {},          // { topicKey: bestPct }
    attemptsCount: {},         // { topicKey: number }
    xpAwardedTopics: [],       // anti-farming: XP berilgan mavzu kalitlari
    totalQuizXp: 0,            // shu modul orqali yig‘ilgan XP
    mistakes: [],              // [{ id, topicId, rawTopicId, source, wrongCount, lastWrongAt, snapshot }]
    mistakeReviewedScopes: {}, // { scope: true } — 4.3 uchun
    mistakeClearedCount: 0,    // tozalangan xatolar jami soni
    lastAttempt: null
  });

  let allUsersStore = {};
  let customBank = [];
  let deletedBaseIds = [];

  function loadStores() {
    const rawState = readJSON(STORAGE_KEY, {});
    allUsersStore = (rawState && typeof rawState === 'object' && !Array.isArray(rawState)) ? rawState : {};

    const rawBank = readJSON(CUSTOM_BANK_KEY, { items: [], deletedBaseIds: [] });
    if (Array.isArray(rawBank)) {
      customBank = rawBank;
      deletedBaseIds = [];
    } else if (rawBank && typeof rawBank === 'object') {
      customBank = Array.isArray(rawBank.items) ? rawBank.items : [];
      deletedBaseIds = Array.isArray(rawBank.deletedBaseIds) ? rawBank.deletedBaseIds : [];
    }
  }

  function getState() {
    const uid = getUserId();
    if (!allUsersStore[uid] || typeof allUsersStore[uid] !== 'object') {
      allUsersStore[uid] = defaultUserQuizState();
    }
    const s = allUsersStore[uid];
    if (!s.passedTopics) s.passedTopics = {};
    if (!s.attemptsCount) s.attemptsCount = {};
    if (!Array.isArray(s.xpAwardedTopics)) s.xpAwardedTopics = [];
    if (!Array.isArray(s.mistakes)) s.mistakes = [];
    if (!s.mistakeReviewedScopes) s.mistakeReviewedScopes = {};
    if (typeof s.totalQuizXp !== 'number') s.totalQuizXp = 0;
    if (typeof s.mistakeClearedCount !== 'number') s.mistakeClearedCount = 0;
    return s;
  }

  function saveState() {
    writeJSON(STORAGE_KEY, allUsersStore);
  }

  function saveCustomBank() {
    writeJSON(CUSTOM_BANK_KEY, { items: customBank, deletedBaseIds });
  }

  /* ==========================================================================
   * 6. MAVZULAR BILAN MOSLASHTIRISH (PM_TOPICS + ZAXIRA)
   * ========================================================================== */
  function getTopicsList() {
    const tApi = window.PM_TOPICS;
    let raw = null;
    if (tApi) {
      if (typeof tApi.getTopics === 'function') {
        try { raw = tApi.getTopics(); } catch (e) {}
      } else if (Array.isArray(tApi.topics)) {
        raw = tApi.topics;
      } else if (Array.isArray(tApi.list)) {
        raw = tApi.list;
      } else if (Array.isArray(tApi.data)) {
        raw = tApi.data;
      }
    }
    if (Array.isArray(raw) && raw.length > 0) {
      return raw.map((t, idx) => ({
        id: String(t.id !== undefined ? t.id : (t.slug || `t${idx + 1}`)),
        order: Number(t.order || t.num || idx + 1),
        icon: t.icon || DEFAULT_TOPICS_META[idx]?.icon || '📘',
        color: t.color || DEFAULT_TOPICS_META[idx]?.color || '#2563EB',
        title: t.title || t.name || `${idx + 1}-mavzu`,
        subtitle: t.subtitle || t.description || t.desc || '',
        raw: t
      }));
    }
    return DEFAULT_TOPICS_META.map(t => Object.assign({}, t, { raw: t }));
  }

  function resolveTopicKey(topicId) {
    if (topicId === undefined || topicId === null || topicId === '') return 't1';
    const str = String(topicId).trim();
    const lower = str.toLowerCase();

    // 1. Aniq moslik PM_TOPICS yoki default ro‘yxatda
    const topics = getTopicsList();
    const exact = topics.find(t => String(t.id) === str || String(t.id).toLowerCase() === lower);
    if (exact) {
      // Agar demo mavzu raqami 1..5 bo‘lsa, savol bazasida borligini tekshiramiz
      const hasDirect = customBank.some(q => String(q.topicId) === exact.id) ||
                        BASE_QUESTIONS.some(q => q.topicId === exact.id);
      if (hasDirect) return exact.id;
      const numMatch = lower.match(/(?:^|[^0-9])([1-9]\d*)(?:$|[^0-9])/);
      if (numMatch && BASE_QUESTIONS.some(q => q.topicId === `t${numMatch[1]}`)) {
        return `t${numMatch[1]}`;
      }
      return exact.id;
    }

    // 2. "1", "topic-1", "topic_1", "mavzu-1" -> "t1"
    const m = lower.match(/^(?:t|topic|mavzu)?[-_ ]?([1-9]\d*)$/);
    if (m) {
      const candidate = `t${m[1]}`;
      if (topics.some(t => t.id === candidate) || BASE_QUESTIONS.some(q => q.topicId === candidate)) {
        return candidate;
      }
      const byOrder = topics.find(t => t.order === Number(m[1]));
      if (byOrder) return byOrder.id;
    }

    // 3. Nom bo‘yicha moslik
    const byTitle = topics.find(t => t.title.toLowerCase() === lower || t.title.toLowerCase().includes(lower));
    if (byTitle) return byTitle.id;

    return str;
  }

  function getTopicMeta(topicId) {
    const str = String(topicId || '');
    const key = resolveTopicKey(topicId);
    const topics = getTopicsList();
    let found = topics.find(t => String(t.id) === str || String(t.id) === key);
    if (!found) {
      const dm = DEFAULT_TOPICS_META.find(t => t.id === key);
      if (dm) found = Object.assign({}, dm, { raw: dm });
    }
    if (found) return found;
    return {
      id: key,
      order: 0,
      icon: '📘',
      color: '#2563EB',
      title: str || 'Mavzu testi',
      subtitle: '',
      raw: null
    };
  }

  /* ==========================================================================
   * 7. SAVOLLARNI NORMALIZATSIYA QILISH VA YIG‘ISH
   * ========================================================================== */
  function normalizeQuestion(q, fallbackTopicId) {
    if (!q || typeof q !== 'object') return null;
    const text = String(q.q || q.question || q.text || '').trim();
    if (!text) return null;

    let opts = [];
    if (Array.isArray(q.opts)) opts = q.opts.slice();
    else if (Array.isArray(q.options)) opts = q.options.slice();
    else if (Array.isArray(q.variants)) opts = q.variants.slice();
    opts = opts.map(o => (typeof o === 'object' && o !== null ? String(o.text || o.label || '') : String(o))).filter(Boolean);
    if (opts.length < 2) return null;

    let ans = 0;
    if (typeof q.ans === 'number') ans = q.ans;
    else if (typeof q.answer === 'number') ans = q.answer;
    else if (typeof q.correctIndex === 'number') ans = q.correctIndex;
    else if (typeof q.correct === 'number') ans = q.correct;
    else if (typeof q.correct === 'string') {
      const letterIdx = ['a', 'b', 'c', 'd', 'e'].indexOf(q.correct.trim().toLowerCase());
      if (letterIdx >= 0 && letterIdx < opts.length) ans = letterIdx;
      else {
        const textIdx = opts.findIndex(x => x.trim().toLowerCase() === q.correct.trim().toLowerCase());
        if (textIdx >= 0) ans = textIdx;
      }
    }
    if (ans < 0 || ans >= opts.length) ans = 0;

    const rawTid = q.topicId !== undefined ? q.topicId : (fallbackTopicId !== undefined ? fallbackTopicId : 't1');
    const id = String(q.id || (`q_${rawTid}_${Math.abs(hashStr(text))}`));

    return {
      id,
      topicId: String(rawTid),
      q: text,
      opts,
      ans,
      exp: String(q.exp || q.explanation || q.note || 'To‘g‘ri javobni ma’ruza va darslik asosida takrorlab oling.').trim(),
      diff: ['easy', 'medium', 'hard'].includes(q.diff) ? q.diff : 'medium',
      tier: q.tier === 'pro' ? 'pro' : 'free',
      imageUrl: safeImgUrl(q.imageUrl || q.image || ''),
      tags: Array.isArray(q.tags) ? q.tags.slice() : [],
      source: q.source || 'base'
    };
  }

  function hashStr(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h += (h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24);
    }
    return h | 0;
  }

  function getEmbeddedTopicQuestions(topicId) {
    const meta = getTopicMeta(topicId);
    const raw = meta && meta.raw;
    if (!raw || typeof raw !== 'object') return [];
    const arr = raw.questions || raw.quiz || raw.tests || raw.testBank || [];
    if (!Array.isArray(arr)) return [];
    return arr.map(item => normalizeQuestion(Object.assign({}, item, { source: 'topic' }), meta.id)).filter(Boolean);
  }

  function getQuestionsForTopic(topicId, opts = {}) {
    const includePro = opts.includePro !== undefined ? opts.includePro : isProUser();
    const rawStr = String(topicId || 't1');
    const resolved = resolveTopicKey(topicId);
    const deletedSet = new Set(deletedBaseIds);

    const map = new Map();

    // 1. Bazaviy demo savollar
    BASE_QUESTIONS.forEach(q => {
      if ((q.topicId === rawStr || q.topicId === resolved) && !deletedSet.has(q.id)) {
        const nq = normalizeQuestion(Object.assign({}, q, { source: 'base' }), q.topicId);
        if (nq) map.set(nq.id, nq);
      }
    });

    // 2. PM_TOPICS ichidagi savollar
    getEmbeddedTopicQuestions(topicId).forEach(nq => {
      if (!deletedSet.has(nq.id)) map.set(nq.id, nq);
    });

    // 3. Admin / Import orqali qo‘shilgan (ustuvor)
    customBank.forEach(item => {
      const nq = normalizeQuestion(Object.assign({}, item, { source: 'custom' }), item.topicId || resolved);
      if (nq && (nq.topicId === rawStr || nq.topicId === resolved || resolveTopicKey(nq.topicId) === resolved)) {
        map.set(nq.id, nq);
      }
    });

    let list = Array.from(map.values());
    // PRO savollarni oddiy foydalanuvchida ko‘rsatish yoki filtrlash:
    // Telegram Pro falsafasiga ko‘ra asosiy (free) savollar hammaga yetarli; PRO bonus savollar qo‘shimcha bo‘ladi
    if (!includePro && !isTestMode()) {
      const freeOnly = list.filter(x => x.tier !== 'pro');
      if (freeOnly.length >= 3) list = freeOnly;
    }
    return list;
  }

  function getAllQuestions(opts = {}) {
    const includePro = opts.includePro !== undefined ? opts.includePro : isProUser();
    const deletedSet = new Set(deletedBaseIds);
    const map = new Map();

    BASE_QUESTIONS.forEach(q => {
      if (!deletedSet.has(q.id)) {
        const nq = normalizeQuestion(Object.assign({}, q, { source: 'base' }), q.topicId);
        if (nq) map.set(nq.id, nq);
      }
    });

    getTopicsList().forEach(t => {
      getEmbeddedTopicQuestions(t.id).forEach(nq => {
        if (!deletedSet.has(nq.id)) map.set(nq.id, nq);
      });
    });

    customBank.forEach(item => {
      const nq = normalizeQuestion(Object.assign({}, item, { source: 'custom' }), item.topicId || 't1');
      if (nq) map.set(nq.id, nq);
    });

    let list = Array.from(map.values());
    if (!includePro && !isTestMode() && !opts.allTiers) {
      list = list.filter(x => x.tier !== 'pro');
    }
    return list;
  }

  function findQuestion(qId) {
    const target = String(qId);
    const all = getAllQuestions({ allTiers: true, includePro: true });
    const found = all.find(q => q.id === target);
    if (found) return found;
    // Xatolar omboridagi snapshotdan qidirish
    const st = getState();
    const m = st.mistakes.find(x => x.id === target);
    if (m && m.snapshot) return normalizeQuestion(m.snapshot, m.topicId);
    return null;
  }

  function upsertCustomQuestion(qObj) {
    const norm = normalizeQuestion(Object.assign({}, qObj, { source: 'custom' }), qObj.topicId || 't1');
    if (!norm) return null;
    if (!qObj.id) {
      norm.id = `cq_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
    }
    const idx = customBank.findIndex(x => String(x.id) === norm.id);
    if (idx >= 0) customBank[idx] = norm;
    else customBank.push(norm);
    // Agar oldin o‘chirilgan base id qayta tahrirlangan bo‘lsa
    deletedBaseIds = deletedBaseIds.filter(id => id !== norm.id);
    saveCustomBank();
    return norm;
  }

  function deleteCustomQuestion(qId) {
    const target = String(qId);
    const before = customBank.length;
    customBank = customBank.filter(x => String(x.id) !== target);
    if (BASE_QUESTIONS.some(x => x.id === target) && !deletedBaseIds.includes(target)) {
      deletedBaseIds.push(target);
    }
    saveCustomBank();
    return customBank.length !== before || deletedBaseIds.includes(target);
  }

  function replaceCustomBank(list, deletedIds) {
    if (Array.isArray(list)) {
      customBank = list.map(q => normalizeQuestion(q, q.topicId || 't1')).filter(Boolean);
    }
    if (Array.isArray(deletedIds)) {
      deletedBaseIds = deletedIds.map(String);
    }
    saveCustomBank();
  }

  /* ==========================================================================
   * 8. XP (ANTI-FARMING) VA NATIJA SAQLASH
   * ========================================================================== */
  function awardXP(amount, reason, meta = {}) {
    const amt = Math.max(0, Math.round(Number(amount) || 0));
    if (amt <= 0) return { granted: 0, totalXp: getCurrentXP() };

    const st = getState();
    st.totalQuizXp += amt;
    saveState();

    // Global PM_STATE ga xavfsiz qo‘shish
    let totalXp = st.totalQuizXp;
    if (window.PM_STATE) {
      if (typeof window.PM_STATE.addXP === 'function') {
        try {
          window.PM_STATE.addXP(amt, reason);
          totalXp = getCurrentXP();
        } catch (e) {}
      } else {
        if (typeof window.PM_STATE.xp === 'number') {
          window.PM_STATE.xp += amt;
          totalXp = window.PM_STATE.xp;
        } else if (window.PM_STATE.user && typeof window.PM_STATE.user.xp === 'number') {
          window.PM_STATE.user.xp += amt;
          totalXp = window.PM_STATE.user.xp;
        } else {
          window.PM_STATE.xp = (Number(window.PM_STATE.xp) || 0) + amt;
          totalXp = window.PM_STATE.xp;
        }
        if (typeof window.PM_STATE.save === 'function') {
          try { window.PM_STATE.save(); } catch (e) {}
        }
      }
    }

    // Bosh sahifa va profil UI ni yangilash
    try { window.PM_HOME && typeof window.PM_HOME.refresh === 'function' && window.PM_HOME.refresh(); } catch (e) {}
    try { window.PM_HOME && typeof window.PM_HOME.updateXP === 'function' && window.PM_HOME.updateXP(totalXp); } catch (e) {}
    try { window.PM_PROFILE && typeof window.PM_PROFILE.refresh === 'function' && window.PM_PROFILE.refresh(); } catch (e) {}

    emit('pm:xpAwarded', { amount: amt, reason, totalXp, source: 'quiz', meta });
    return { granted: amt, totalXp };
  }

  function getCurrentXP() {
    if (window.PM_STATE && typeof window.PM_STATE.xp === 'number') return window.PM_STATE.xp;
    if (window.PM_STATE && window.PM_STATE.user && typeof window.PM_STATE.user.xp === 'number') return window.PM_STATE.user.xp;
    return getState().totalQuizXp || 0;
  }

  function getBestScore(topicId) {
    const st = getState();
    const key = resolveTopicKey(topicId);
    return Math.max(Number(st.passedTopics[String(topicId)] || 0), Number(st.passedTopics[key] || 0));
  }

  function isTopicPassed(topicId) {
    return getBestScore(topicId) >= RULES.passScore;
  }

  function hasXpForTopic(topicId) {
    const st = getState();
    const key = resolveTopicKey(topicId);
    return st.xpAwardedTopics.includes(String(topicId)) || st.xpAwardedTopics.includes(key);
  }

  function notifyTopicScore(rawTopicId, topicKey, pct) {
    if (window.PM_TOPICS && typeof window.PM_TOPICS.recordTestScore === 'function') {
      try {
        // Avval asl topicId bilan chaqiramiz (PM_TOPICS kutilgan ID formati)
        window.PM_TOPICS.recordTestScore(rawTopicId, pct);
      } catch (e) {
        try {
          if (String(rawTopicId) !== String(topicKey)) {
            window.PM_TOPICS.recordTestScore(topicKey, pct);
          }
        } catch (err) {}
      }
    }
  }

  async function syncAttemptToCloud(payload) {
    const sb = getSupabaseClient();
    if (!sb) return;
    try {
      await sb.from('quiz_attempts').insert([{
        user_id: getUserId(),
        topic_id: String(payload.topicId || ''),
        mode: payload.mode || 'topic',
        score_pct: payload.pct,
        correct_count: payload.correct,
        total_count: payload.total,
        passed: !!payload.passed,
        duration_sec: payload.durationSec || 0,
        xp_granted: payload.xpGranted || 0,
        created_at: new Date().toISOString()
      }]);
    } catch (e) {
      // Jadval hali yaratilmagan yoki oflayn bo‘lsa jim o‘tamiz
    }
  }

  /* ==========================================================================
   * 9. XATOLAR OMBORI XOTIRA API (4.3 modul shu bilan ishlaydi)
   * ========================================================================== */
  function recordMistake(questionOrId, meta = {}) {
    const q = typeof questionOrId === 'object' && questionOrId !== null
      ? normalizeQuestion(questionOrId, meta.topicId || questionOrId.topicId)
      : findQuestion(questionOrId);
    const id = q ? q.id : String(questionOrId);
    if (!id) return null;

    const st = getState();
    const resolvedTopic = resolveTopicKey(meta.topicId || (q && q.topicId) || 't1');
    const existing = st.mistakes.find(x => x.id === id);

    const snapshot = q ? {
      id: q.id,
      topicId: q.topicId,
      q: q.q,
      opts: q.opts.slice(),
      ans: q.ans,
      exp: q.exp,
      diff: q.diff,
      tier: q.tier,
      imageUrl: q.imageUrl || ''
    } : null;

    if (existing) {
      existing.wrongCount = (Number(existing.wrongCount) || 1) + 1;
      existing.lastWrongAt = Date.now();
      existing.source = meta.source || existing.source || 'quiz';
      if (snapshot) existing.snapshot = snapshot;
    } else {
      st.mistakes.unshift({
        id,
        topicId: resolvedTopic,
        rawTopicId: String(meta.topicId || (q && q.topicId) || resolvedTopic),
        source: meta.source || 'quiz',
        wrongCount: 1,
        lastWrongAt: Date.now(),
        snapshot
      });
    }

    // Yangi xato tushganda scope "o‘qildi" tasdig‘i qayta so‘raladi
    delete st.mistakeReviewedScopes.all;
    delete st.mistakeReviewedScopes[resolvedTopic];

    saveState();
    emit('pm:mistakesUpdated', { total: st.mistakes.length, ids: st.mistakes.map(x => x.id) });
    const hub = document.getElementById(HUB_OVERLAY_ID); if (hub && hub.classList.contains('open')) renderHubContent();
    return existing || st.mistakes[0];
  }

  function addMistakes(list, meta = {}) {
    if (!Array.isArray(list) || !list.length) return;
    list.forEach(item => {
      if (typeof item === 'object' && item !== null && item.question) {
        recordMistake(item.question, Object.assign({}, meta, { topicId: item.topicId || meta.topicId }));
      } else {
        recordMistake(item, meta);
      }
    });
    emit('pm:mistakesAdded', { count: list.length, source: meta.source || 'quiz', total: getState().mistakes.length });
  }

  function getMistakes(filterTopicId = 'all') {
    const st = getState();
    if (!filterTopicId || filterTopicId === 'all') return st.mistakes.slice();
    const key = resolveTopicKey(filterTopicId);
    return st.mistakes.filter(m => String(m.topicId) === String(filterTopicId) || String(m.topicId) === key);
  }

  function getMistakesCount(filterTopicId = 'all') {
    return getMistakes(filterTopicId).length;
  }

  function removeMistakeIds(ids) {
    if (!Array.isArray(ids) || !ids.length) return 0;
    const set = new Set(ids.map(String));
    const st = getState();
    const before = st.mistakes.length;
    st.mistakes = st.mistakes.filter(m => !set.has(String(m.id)));
    const removed = before - st.mistakes.length;
    if (removed > 0) {
      st.mistakeClearedCount += removed;
      saveState();
      emit('pm:mistakesUpdated', { total: st.mistakes.length, ids: st.mistakes.map(x => x.id), removed });
    }
    return removed;
  }

  /* ==========================================================================
   * 10. SUZUVCHI PATHOAI QULFLASH (Imtihon rejimi uchun ko‘prik)
   * ========================================================================== */
  function setFloatingAILocked(locked) {
    const flag = !!locked;
    if (window.PM_TOPICS && typeof window.PM_TOPICS.lockFloatingAI === 'function') {
      try { window.PM_TOPICS.lockFloatingAI(flag); } catch (e) {}
    }
    if (window.PM_STATE) {
      window.PM_STATE.aiLocked = flag;
    }
    document.body.classList.toggle('pm-exam-ai-locked', flag);
    emit('pm:examLock', { locked: flag, source: 'PM_QUIZ' });
  }

  /* ==========================================================================
   * 11. DOM KONTEYNERLAR, TOAST VA CSS (Yorug‘ / Tungi mavzu mos)
   * ========================================================================== */
  function ensureRoots() {
    let overlays = document.getElementById('pm-overlays-root');
    if (!overlays) {
      overlays = document.createElement('div');
      overlays.id = 'pm-overlays-root';
      document.body.appendChild(overlays);
    }
    let modals = document.getElementById('pm-modals-root');
    if (!modals) {
      modals = document.createElement('div');
      modals.id = 'pm-modals-root';
      document.body.appendChild(modals);
    }
    return { overlays, modals };
  }

  function toast(msg, type = 'info') {
    if (window.PM_APP && typeof window.PM_APP.toast === 'function') {
      try { return window.PM_APP.toast(msg, type); } catch (e) {}
    }
    if (window.PM_APP && typeof window.PM_APP.showToast === 'function') {
      try { return window.PM_APP.showToast(msg); } catch (e) {}
    }
    let el = document.getElementById(TOAST_ID);
    if (!el) {
      el = document.createElement('div');
      el.id = TOAST_ID;
      document.body.appendChild(el);
    }
    el.className = `pm-q-toast pm-q-toast-${type} show`;
    el.textContent = msg;
    clearTimeout(el._timer);
    el._timer = setTimeout(() => el.classList.remove('show'), 3000);
  }

  function ensureStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      /* ===== PathoMaster v3.0 — Stage 4 (PM_QUIZ) Scoped Styles ===== */
      .pm-q-overlay {
        position: fixed;
        inset: 0;
        z-index: 940;
        background: var(--bg, #F1F5F9);
        color: var(--text, #0F172A);
        display: flex;
        flex-direction: column;
        opacity: 0;
        pointer-events: none;
        transform: translateY(14px);
        transition: opacity 0.22s ease, transform 0.22s ease;
        font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      }
      .pm-q-overlay.open {
        opacity: 1;
        pointer-events: auto;
        transform: translateY(0);
      }
      body.dark .pm-q-overlay, [data-theme="dark"] .pm-q-overlay {
        background: var(--bg, #090D16);
        color: var(--text, #F8FAFC);
      }

      .pm-q-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: calc(12px + env(safe-area-inset-top, 0px)) 16px 12px;
        background: var(--card, #FFFFFF);
        border-bottom: 1px solid var(--border, #E2E8F0);
        flex-shrink: 0;
      }
      body.dark .pm-q-head, [data-theme="dark"] .pm-q-head {
        background: var(--card, #111827);
        border-color: var(--border, #1E293B);
      }
      .pm-q-head-center {
        flex: 1;
        min-width: 0;
        text-align: center;
      }
      .pm-q-head-title {
        font-size: 15px;
        font-weight: 800;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .pm-q-head-sub {
        font-size: 11px;
        color: var(--muted, #64748B);
        font-weight: 600;
        margin-top: 2px;
      }
      .pm-q-chip-btn {
        border: 1px solid var(--border, #E2E8F0);
        background: var(--card-soft, #F8FAFC);
        color: var(--text, #0F172A);
        padding: 8px 12px;
        border-radius: 12px;
        font-size: 12.5px;
        font-weight: 700;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 5px;
        white-space: nowrap;
        transition: transform 0.14s, border-color 0.18s;
      }
      .pm-q-chip-btn:active { transform: scale(0.96); }
      body.dark .pm-q-chip-btn, [data-theme="dark"] .pm-q-chip-btn {
        background: var(--card-soft, #1E293B);
        border-color: var(--border, #334155);
        color: var(--text, #F8FAFC);
      }
      .pm-q-pill {
        padding: 6px 10px;
        border-radius: 999px;
        font-size: 11.5px;
        font-weight: 800;
        background: rgba(37, 99, 235, 0.12);
        color: var(--primary, #2563EB);
        white-space: nowrap;
      }
      .pm-q-pill.ok { background: rgba(16, 185, 129, 0.15); color: var(--emerald, #10B981); }
      .pm-q-pill.warn { background: rgba(245, 158, 11, 0.16); color: var(--gold, #D97706); }
      .pm-q-pill.bad { background: rgba(239, 68, 68, 0.14); color: var(--danger, #EF4444); }

      .pm-q-body {
        flex: 1;
        overflow-y: auto;
        -webkit-overflow-scrolling: touch;
        padding: 16px 16px calc(32px + env(safe-area-inset-bottom, 0px));
        width: 100%;
        max-width: 720px;
        margin: 0 auto;
        box-sizing: border-box;
      }

      /* Progress Bar & Mini Dots */
      .pm-q-prog-card {
        background: var(--card, #FFFFFF);
        border: 1px solid var(--border, #E2E8F0);
        border-radius: 18px;
        padding: 12px 14px;
        margin-bottom: 14px;
        box-shadow: var(--shadow, 0 8px 24px rgba(15, 23, 42, 0.05));
      }
      body.dark .pm-q-prog-card, [data-theme="dark"] .pm-q-prog-card {
        background: var(--card, #111827);
        border-color: var(--border, #1E293B);
      }
      .pm-q-prog-top {
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-size: 12px;
        font-weight: 700;
        color: var(--muted, #64748B);
        margin-bottom: 8px;
      }
      .pm-q-prog-track {
        height: 8px;
        border-radius: 999px;
        background: var(--border, #E2E8F0);
        overflow: hidden;
      }
      .pm-q-prog-fill {
        height: 100%;
        border-radius: 999px;
        background: linear-gradient(90deg, var(--primary, #2563EB), var(--accent, #7C3AED));
        transition: width 0.3s ease;
      }
      .pm-q-dots {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-top: 10px;
      }
      .pm-q-dot {
        width: 10px;
        height: 10px;
        border-radius: 999px;
        background: var(--border, #CBD5E1);
        transition: transform 0.18s, background 0.18s;
      }
      .pm-q-dot.cur { background: var(--primary, #2563EB); transform: scale(1.25); }
      .pm-q-dot.ok { background: var(--emerald, #10B981); }
      .pm-q-dot.bad { background: var(--danger, #EF4444); }

      /* Question Card */
      .pm-q-card {
        background: var(--card, #FFFFFF);
        border: 1px solid var(--border, #E2E8F0);
        border-radius: 22px;
        padding: 18px 16px;
        margin-bottom: 14px;
        box-shadow: var(--shadow, 0 10px 28px rgba(15, 23, 42, 0.06));
      }
      body.dark .pm-q-card, [data-theme="dark"] .pm-q-card {
        background: var(--card, #111827);
        border-color: var(--border, #1E293B);
      }
      .pm-q-tags {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-bottom: 10px;
      }
      .pm-q-tag {
        font-size: 11px;
        font-weight: 800;
        padding: 4px 9px;
        border-radius: 999px;
        background: rgba(37, 99, 235, 0.1);
        color: var(--primary, #2563EB);
      }
      .pm-q-tag.pro {
        background: linear-gradient(135deg, #F59E0B, #D97706);
        color: #FFFFFF;
      }
      .pm-q-tag.diff-easy { background: rgba(16, 185, 129, 0.12); color: #059669; }
      .pm-q-tag.diff-hard { background: rgba(239, 68, 68, 0.12); color: #DC2626; }
      .pm-q-text {
        font-size: 16px;
        font-weight: 800;
        line-height: 1.48;
      }
      .pm-q-img {
        width: 100%;
        max-height: 240px;
        object-fit: contain;
        border-radius: 14px;
        margin-top: 12px;
        border: 1px solid var(--border, #E2E8F0);
        background: var(--card-soft, #F8FAFC);
      }

      /* Options */
      .pm-q-opts {
        display: flex;
        flex-direction: column;
        gap: 10px;
        margin-bottom: 12px;
      }
      .pm-q-opt {
        width: 100%;
        text-align: left;
        border: 1.5px solid var(--border, #E2E8F0);
        background: var(--card, #FFFFFF);
        color: var(--text, #0F172A);
        border-radius: 16px;
        padding: 13px 14px;
        font-size: 14px;
        font-weight: 600;
        line-height: 1.4;
        cursor: pointer;
        display: flex;
        align-items: center;
        gap: 12px;
        transition: border-color 0.16s, background 0.16s, transform 0.12s;
      }
      body.dark .pm-q-opt, [data-theme="dark"] .pm-q-opt {
        background: var(--card, #111827);
        border-color: var(--border, #1E293B);
        color: var(--text, #F8FAFC);
      }
      .pm-q-opt:active:not(:disabled) { transform: scale(0.985); }
      .pm-q-opt:disabled { cursor: default; }
      .pm-q-opt-let {
        width: 30px;
        height: 30px;
        border-radius: 10px;
        background: var(--card-soft, #F1F5F9);
        border: 1px solid var(--border, #E2E8F0);
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-size: 12.5px;
        font-weight: 900;
        flex-shrink: 0;
      }
      body.dark .pm-q-opt-let, [data-theme="dark"] .pm-q-opt-let {
        background: #1E293B;
        border-color: #334155;
      }
      .pm-q-opt.selected {
        border-color: var(--primary, #2563EB);
        background: rgba(37, 99, 235, 0.1);
      }
      .pm-q-opt.selected .pm-q-opt-let {
        background: var(--primary, #2563EB);
        color: #FFFFFF;
        border-color: transparent;
      }
      .pm-q-opt.correct {
        border-color: var(--emerald, #10B981);
        background: rgba(16, 185, 129, 0.13);
      }
      .pm-q-opt.correct .pm-q-opt-let {
        background: var(--emerald, #10B981);
        color: #FFFFFF;
        border-color: transparent;
      }
      .pm-q-opt.wrong {
        border-color: var(--danger, #EF4444);
        background: rgba(239, 68, 68, 0.12);
      }
      .pm-q-opt.wrong .pm-q-opt-let {
        background: var(--danger, #EF4444);
        color: #FFFFFF;
        border-color: transparent;
      }

      /* Explanation Box */
      .pm-q-exp {
        background: var(--card-soft, #F8FAFC);
        border: 1px solid var(--border, #E2E8F0);
        border-left: 4px solid var(--primary, #2563EB);
        border-radius: 14px;
        padding: 13px 14px;
        font-size: 13px;
        line-height: 1.5;
        margin: 12px 0;
        animation: pmQSlideIn 0.2s ease;
      }
      body.dark .pm-q-exp, [data-theme="dark"] .pm-q-exp {
        background: #1E293B;
        border-color: #334155;
        border-left-color: var(--primary, #3B82F6);
      }
      .pm-q-exp.is-ok { border-left-color: var(--emerald, #10B981); }
      .pm-q-exp.is-bad { border-left-color: var(--danger, #EF4444); }
      @keyframes pmQSlideIn {
        from { opacity: 0; transform: translateY(6px); }
        to { opacity: 1; transform: translateY(0); }
      }
      .pm-q-exp-foot {
        display: flex;
        justify-content: flex-end;
        margin-top: 8px;
      }
      .pm-q-report-link {
        border: none;
        background: none;
        color: var(--muted, #64748B);
        font-size: 11.5px;
        font-weight: 700;
        cursor: pointer;
        padding: 3px 6px;
        border-radius: 8px;
      }
      .pm-q-report-link:hover { color: var(--danger, #EF4444); }

      /* Buttons */
      .pm-q-btn {
        width: 100%;
        border: none;
        border-radius: 16px;
        padding: 14px 16px;
        font-size: 14.5px;
        font-weight: 800;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 7px;
        transition: transform 0.14s, opacity 0.18s;
      }
      .pm-q-btn:active:not(:disabled) { transform: scale(0.98); }
      .pm-q-btn:disabled { opacity: 0.52; cursor: not-allowed; }
      .pm-q-btn-primary {
        background: linear-gradient(135deg, var(--primary, #2563EB), var(--accent, #7C3AED));
        color: #FFFFFF;
        box-shadow: 0 10px 22px rgba(37, 99, 235, 0.25);
      }
      .pm-q-btn-emerald {
        background: linear-gradient(135deg, #059669, #10B981);
        color: #FFFFFF;
        box-shadow: 0 10px 20px rgba(16, 185, 129, 0.26);
      }
      .pm-q-btn-outline {
        background: var(--card, #FFFFFF);
        color: var(--text, #0F172A);
        border: 1.5px solid var(--border, #E2E8F0);
      }
      body.dark .pm-q-btn-outline, [data-theme="dark"] .pm-q-btn-outline {
        background: var(--card, #111827);
        border-color: #334155;
        color: #F8FAFC;
      }
      .pm-q-btn-danger-outline {
        background: rgba(239, 68, 68, 0.08);
        color: var(--danger, #EF4444);
        border: 1.5px solid rgba(239, 68, 68, 0.35);
      }
      .pm-q-grid-2 {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 10px;
      }

      /* Result Card */
      .pm-q-res-hero {
        background: var(--card, #FFFFFF);
        border: 1px solid var(--border, #E2E8F0);
        border-radius: 26px;
        padding: 24px 18px;
        text-align: center;
        margin-bottom: 14px;
        box-shadow: var(--shadow, 0 12px 30px rgba(15, 23, 42, 0.06));
      }
      body.dark .pm-q-res-hero, [data-theme="dark"] .pm-q-res-hero {
        background: var(--card, #111827);
        border-color: #1E293B;
      }
      .pm-q-ring-wrap {
        width: 120px;
        height: 120px;
        margin: 0 auto 12px;
        position: relative;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .pm-q-ring-val {
        position: absolute;
        font-size: 27px;
        font-weight: 900;
      }
      .pm-q-stats-row {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 8px;
        margin-top: 14px;
      }
      .pm-q-stat-box {
        background: var(--card-soft, #F8FAFC);
        border: 1px solid var(--border, #E2E8F0);
        border-radius: 14px;
        padding: 10px 6px;
      }
      body.dark .pm-q-stat-box, [data-theme="dark"] .pm-q-stat-box {
        background: #1E293B;
        border-color: #334155;
      }
      .pm-q-stat-box span {
        display: block;
        font-size: 11px;
        color: var(--muted, #64748B);
        font-weight: 700;
      }
      .pm-q-stat-box b {
        font-size: 15px;
        font-weight: 900;
        margin-top: 2px;
        display: block;
      }

      .pm-q-banner {
        border-radius: 16px;
        padding: 12px 14px;
        font-size: 13px;
        line-height: 1.48;
        margin-bottom: 12px;
        border: 1px solid var(--border, #E2E8F0);
        background: var(--card-soft, #F8FAFC);
      }
      body.dark .pm-q-banner, [data-theme="dark"] .pm-q-banner {
        background: #1E293B;
        border-color: #334155;
      }
      .pm-q-banner.ok {
        background: rgba(16, 185, 129, 0.11);
        border-color: rgba(16, 185, 129, 0.4);
        color: #047857;
      }
      body.dark .pm-q-banner.ok, [data-theme="dark"] .pm-q-banner.ok { color: #6EE7B7; }
      .pm-q-banner.warn {
        background: rgba(245, 158, 11, 0.12);
        border-color: rgba(245, 158, 11, 0.4);
        color: #B45309;
      }
      body.dark .pm-q-banner.warn, [data-theme="dark"] .pm-q-banner.warn { color: #FDE68A; }
      .pm-q-banner.bad {
        background: rgba(239, 68, 68, 0.1);
        border-color: rgba(239, 68, 68, 0.36);
        color: #B91C1C;
      }
      body.dark .pm-q-banner.bad, [data-theme="dark"] .pm-q-banner.bad { color: #FCA5A5; }

      /* Quiz Hub Cards */
      .pm-q-hub-hero {
        background: linear-gradient(135deg, #0F172A 0%, #1E3A8A 55%, #5B21B6 100%);
        color: #FFFFFF;
        border-radius: 24px;
        padding: 18px;
        margin-bottom: 14px;
        box-shadow: 0 12px 26px rgba(37, 99, 235, 0.25);
      }
      .pm-q-hub-stats {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 8px;
        margin-top: 12px;
      }
      .pm-q-hub-stat {
        background: rgba(255, 255, 255, 0.13);
        border-radius: 14px;
        padding: 9px 6px;
        text-align: center;
      }
      .pm-q-hub-stat span { display: block; font-size: 10.5px; opacity: 0.85; font-weight: 600; }
      .pm-q-hub-stat b { font-size: 15px; font-weight: 900; }

      .pm-q-feature-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 10px;
        margin-bottom: 16px;
      }
      .pm-q-feature-card {
        background: var(--card, #FFFFFF);
        border: 1.5px solid var(--border, #E2E8F0);
        border-radius: 20px;
        padding: 14px;
        cursor: pointer;
        position: relative;
        transition: transform 0.15s, border-color 0.18s;
      }
      body.dark .pm-q-feature-card, [data-theme="dark"] .pm-q-feature-card {
        background: var(--card, #111827);
        border-color: #1E293B;
      }
      .pm-q-feature-card:active { transform: scale(0.975); }
      .pm-q-feature-card h4 { font-size: 14px; font-weight: 800; margin: 8px 0 3px; }
      .pm-q-feature-card p { font-size: 11.5px; color: var(--muted, #64748B); line-height: 1.35; }
      .pm-q-badge-dot {
        position: absolute;
        top: 10px;
        right: 10px;
        min-width: 22px;
        height: 22px;
        padding: 0 6px;
        border-radius: 999px;
        background: var(--danger, #EF4444);
        color: #FFFFFF;
        font-size: 11px;
        font-weight: 900;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }

      .pm-q-topic-row {
        background: var(--card, #FFFFFF);
        border: 1px solid var(--border, #E2E8F0);
        border-radius: 18px;
        padding: 13px 14px;
        margin-bottom: 10px;
        display: flex;
        align-items: center;
        gap: 12px;
        cursor: pointer;
        transition: transform 0.14s, border-color 0.18s;
      }
      body.dark .pm-q-topic-row, [data-theme="dark"] .pm-q-topic-row {
        background: var(--card, #111827);
        border-color: #1E293B;
      }
      .pm-q-topic-row:active { transform: scale(0.985); }
      .pm-q-topic-ico {
        width: 44px;
        height: 44px;
        border-radius: 14px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 20px;
        color: #FFFFFF;
        flex-shrink: 0;
      }
      .pm-q-topic-meta { flex: 1; min-width: 0; }
      .pm-q-topic-meta h4 { font-size: 14px; font-weight: 800; margin-bottom: 2px; }
      .pm-q-topic-meta p { font-size: 11.5px; color: var(--muted, #64748B); }

      /* Toast fallback */
      #${TOAST_ID} {
        position: fixed;
        top: calc(16px + env(safe-area-inset-top, 0px));
        left: 50%;
        transform: translateX(-50%) translateY(-16px);
        z-index: 1200;
        background: #0F172A;
        color: #FFFFFF;
        padding: 10px 16px;
        border-radius: 14px;
        font-size: 12.5px;
        font-weight: 700;
        box-shadow: 0 12px 28px rgba(0, 0, 0, 0.35);
        opacity: 0;
        pointer-events: none;
        transition: opacity 0.2s, transform 0.2s;
        max-width: 90vw;
        text-align: center;
      }
      #${TOAST_ID}.show { opacity: 1; transform: translateX(-50%) translateY(0); }
      #${TOAST_ID}.pm-q-toast-ok { background: #065F46; }
      #${TOAST_ID}.pm-q-toast-warn { background: #92400E; }
      #${TOAST_ID}.pm-q-toast-err { background: #991B1B; }

      /* Floating AI exam-lock safeguard */
      body.pm-exam-ai-locked .floating-orb,
      body.pm-exam-ai-locked #pm-floating-ai,
      body.pm-exam-ai-locked .pm-floating-ai-btn {
        opacity: 0.3 !important;
        pointer-events: none !important;
        filter: grayscale(1);
      }
    `;
    document.head.appendChild(style);
  }

  function buildScoreRingSvg(pct, passed) {
    const r = 48;
    const c = 2 * Math.PI * r;
    const safePct = Math.max(0, Math.min(100, Number(pct) || 0));
    const offset = c * (1 - safePct / 100);
    const stroke = passed ? '#10B981' : '#EF4444';
    return `
      <div class="pm-q-ring-wrap">
        <svg width="118" height="118" viewBox="0 0 118 118" style="transform:rotate(-90deg);">
          <circle cx="59" cy="59" r="${r}" fill="none" stroke="rgba(148,163,184,0.22)" stroke-width="10"/>
          <circle cx="59" cy="59" r="${r}" fill="none" stroke="${stroke}" stroke-width="10"
            stroke-linecap="round" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}"
            style="transition:stroke-dashoffset 0.55s ease;"/>
        </svg>
        <div class="pm-q-ring-val" style="color:${stroke};">${safePct}%</div>
      </div>
    `;
  }

  function mountOverlay(id, html) {
    const { overlays } = ensureRoots();
    let el = document.getElementById(id);
    if (!el) {
      el = document.createElement('div');
      el.id = id;
      el.className = 'pm-q-overlay';
      overlays.appendChild(el);
    }
    el.innerHTML = html;
    requestAnimationFrame(() => el.classList.add('open'));
    pushOverlayHistory(id);
    return el;
  }

  function closeOverlayById(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove('open');
  }

  const openHistoryIds = [];
  function pushOverlayHistory(id) {
    if (openHistoryIds[openHistoryIds.length - 1] !== id) {
      openHistoryIds.push(id);
      try { window.history.pushState({ pmQuizOverlay: id }, ''); } catch (e) {}
    }
  }

  /* ==========================================================================
   * 12. TEST SESSIYASI (MAVZU TESTI VA QAYTA TEST UCHUN UMUMIY DVIGATEL)
   * ========================================================================== */
  let session = null;
  let keydownBound = false;

  function prepareShuffledItems(questions) {
    return shuffle(questions).map(q => {
      const mappedOpts = q.opts.map((text, idx) => ({ text, isCorrect: idx === q.ans }));
      return {
        id: q.id,
        topicId: q.topicId,
        q: q.q,
        opts: shuffle(mappedOpts),
        exp: q.exp,
        diff: q.diff || 'medium',
        tier: q.tier || 'free',
        imageUrl: q.imageUrl || '',
        rawRef: q
      };
    });
  }

  function openTopicQuiz(topicId, opts = {}) {
    ensureStyles();
    const rawTid = String(topicId || 't1');
    const resolvedKey = resolveTopicKey(rawTid);
    const meta = getTopicMeta(rawTid);
    let pool = getQuestionsForTopic(rawTid, { includePro: isProUser() });

    if (!pool.length) {
      toast('ℹ️ Bu mavzu uchun hali test savollari kiritilmagan', 'warn');
      return openHub();
    }

    const limit = opts.limit && opts.limit > 0 ? Math.min(opts.limit, pool.length) : pool.length;
    const prepared = prepareShuffledItems(pool).slice(0, limit);

    return startQuizSession({
      mode: 'topic',
      topicId: resolvedKey,
      rawTopicId: rawTid,
      title: `${meta.order ? meta.order + '-mavzu: ' : ''}${meta.title}`,
      subtitle: `${prepared.length} ta tasodifiy savol • O‘tish: ${RULES.passScore}%+`,
      questions: prepared,
      passThreshold: RULES.passScore,
      onComplete: opts.onComplete || null
    });
  }

  function startQuizSession(config) {
    ensureStyles();
    if (!config || !Array.isArray(config.questions) || !config.questions.length) {
      toast('⚠️ Savollar topilmadi', 'warn');
      return false;
    }
    session = {
      mode: config.mode || 'topic',
      scope: config.scope || null,
      topicId: config.topicId || 't1',
      rawTopicId: config.rawTopicId || config.topicId || 't1',
      title: config.title || 'Mavzu testi',
      subtitle: config.subtitle || '',
      questions: config.questions,
      passThreshold: Number(config.passThreshold || RULES.passScore),
      idx: 0,
      answered: false,
      results: [],        // ['ok' | 'bad']
      correctIds: [],
      wrongIds: [],
      startedAt: Date.now(),
      onComplete: config.onComplete || null,
      onClearAction: config.onClearAction || null,
      hideRetryClearNote: !!config.hideRetryClearNote
    };

    mountOverlay(OVERLAY_ID, `
      <div class="pm-q-head">
        <button class="pm-q-chip-btn" id="pm-q-back-btn">← Orqaga</button>
        <div class="pm-q-head-center">
          <div class="pm-q-head-title" id="pm-q-title">${esc(session.title)}</div>
          <div class="pm-q-head-sub" id="pm-q-sub">${esc(session.subtitle)}</div>
        </div>
        <span class="pm-q-pill" id="pm-q-counter">1/${session.questions.length}</span>
      </div>
      <div class="pm-q-body" id="pm-q-body"></div>
    `);

    const backBtn = document.getElementById('pm-q-back-btn');
    if (backBtn) backBtn.onclick = () => closeOverlay();

    bindKeyboardShortcuts();
    emit('pm:quizStarted', { mode: session.mode, topicId: session.topicId, total: session.questions.length });
    renderQuestionStep();
    return true;
  }

  function renderQuestionStep() {
    if (!session) return;
    const body = document.getElementById('pm-q-body');
    if (!body) return;

    if (session.idx >= session.questions.length) {
      return renderSessionResult();
    }

    const cur = session.questions[session.idx];
    const total = session.questions.length;
    const pct = Math.round((session.idx / total) * 100);
    const counterEl = document.getElementById('pm-q-counter');
    if (counterEl) counterEl.textContent = `${session.idx + 1}/${total}`;

    const dotsHtml = session.questions.map((_, i) => {
      let cls = 'pm-q-dot';
      if (i === session.idx) cls += ' cur';
      else if (session.results[i] === 'ok') cls += ' ok';
      else if (session.results[i] === 'bad') cls += ' bad';
      return `<span class="${cls}"></span>`;
    }).join('');

    const letters = ['A', 'B', 'C', 'D', 'E'];
    const optsHtml = cur.opts.map((o, i) => `
      <button type="button" class="pm-q-opt" data-opt-idx="${i}">
        <span class="pm-q-opt-let">${letters[i] || i + 1}</span>
        <span style="flex:1;">${esc(o.text)}</span>
      </button>
    `).join('');

    const diffLabel = cur.diff === 'easy' ? 'Oson' : (cur.diff === 'hard' ? 'Qiyin' : 'O‘rta');
    const topicMeta = getTopicMeta(cur.topicId);
    const imgHtml = cur.imageUrl ? `<img class="pm-q-img" src="${esc(cur.imageUrl)}" alt="Savol rasmi" loading="lazy">` : '';

    body.innerHTML = `
      <div class="pm-q-prog-card">
        <div class="pm-q-prog-top">
          <span>Savol ${session.idx + 1} / ${total}</span>
          <span>✅ ${session.correctIds.length} &nbsp; ❌ ${session.wrongIds.length}</span>
        </div>
        <div class="pm-q-prog-track"><div class="pm-q-prog-fill" style="width:${pct}%;"></div></div>
        <div class="pm-q-dots">${dotsHtml}</div>
      </div>

      <div class="pm-q-card">
        <div class="pm-q-tags">
          <span class="pm-q-tag">${esc(topicMeta.icon)} ${esc(topicMeta.title)}</span>
          <span class="pm-q-tag diff-${esc(cur.diff)}">${diffLabel}</span>
          ${cur.tier === 'pro' ? '<span class="pm-q-tag pro">👑 PRO</span>' : ''}
        </div>
        <div class="pm-q-text">${esc(cur.q)}</div>
        ${imgHtml}
      </div>

      <div class="pm-q-opts" id="pm-q-opts">${optsHtml}</div>

      <div id="pm-q-exp-slot"></div>

      <button type="button" class="pm-q-btn pm-q-btn-primary" id="pm-q-next-btn" style="display:none;">
        ${session.idx + 1 === total ? 'Natijani ko‘rish →' : 'Keyingi savol →'}
      </button>
    `;

    session.answered = false;
    body.querySelectorAll('.pm-q-opt').forEach(btn => {
      btn.addEventListener('click', () => handleAnswerSelect(Number(btn.getAttribute('data-opt-idx'))));
    });
    const nextBtn = document.getElementById('pm-q-next-btn');
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        if (!session) return;
        session.idx++;
        renderQuestionStep();
      });
    }
    body.scrollTop = 0;
  }

  function handleAnswerSelect(optIdx) {
    if (!session || session.answered) return;
    const cur = session.questions[session.idx];
    if (!cur || !cur.opts[optIdx]) return;
    session.answered = true;

    const chosen = cur.opts[optIdx];
    const buttons = document.querySelectorAll('#pm-q-opts .pm-q-opt');
    buttons.forEach((btn, i) => {
      btn.disabled = true;
      if (cur.opts[i].isCorrect) btn.classList.add('correct');
      else if (i === optIdx) btn.classList.add('wrong');
    });

    const isRight = !!chosen.isCorrect;
    if (isRight) {
      session.results[session.idx] = 'ok';
      session.correctIds.push(cur.id);
    } else {
      session.results[session.idx] = 'bad';
      session.wrongIds.push(cur.id);
      // Xato savolni avtomatik Xatolar omboriga saqlash (mavzu testida)
      if (session.mode === 'topic') {
        recordMistake(cur.rawRef || cur.id, {
          source: 'topic_quiz',
          topicId: session.rawTopicId || cur.topicId
        });
      }
    }

    const expSlot = document.getElementById('pm-q-exp-slot');
    if (expSlot) {
      expSlot.innerHTML = `
        <div class="pm-q-exp ${isRight ? 'is-ok' : 'is-bad'}">
          <div style="font-weight:800; margin-bottom:4px; color:${isRight ? 'var(--emerald,#10B981)' : 'var(--danger,#EF4444)'};">
            ${isRight ? '✅ To‘g‘ri javob!' : '❌ Noto‘g‘ri — xatolar omboriga saqlandi'}
          </div>
          <div><b>💡 Izoh:</b> ${esc(cur.exp)}</div>
          <div class="pm-q-exp-foot">
            <button type="button" class="pm-q-report-link" id="pm-q-report-btn">🚩 Xato topsam xabar berish</button>
          </div>
        </div>
      `;
      const repBtn = document.getElementById('pm-q-report-btn');
      if (repBtn) repBtn.addEventListener('click', () => reportQuestion(cur.id));
    }

    const nextBtn = document.getElementById('pm-q-next-btn');
    if (nextBtn) nextBtn.style.display = 'inline-flex';
  }

  function renderSessionResult() {
    if (!session) return;
    const body = document.getElementById('pm-q-body');
    if (!body) return;

    const total = session.questions.length;
    const correct = session.correctIds.length;
    const wrong = session.wrongIds.length;
    const pct = Math.round((correct / total) * 100);
    const durationSec = Math.max(1, Math.round((Date.now() - session.startedAt) / 1000));
    const passed = pct >= session.passThreshold;

    const counterEl = document.getElementById('pm-q-counter');
    if (counterEl) {
      counterEl.textContent = `${pct}%`;
      counterEl.className = `pm-q-pill ${passed ? 'ok' : 'bad'}`;
    }

    // Agar custom result renderer bo‘lsa (masalan 4.3 Xatolar ombori qayta testi)
    if (typeof session.onComplete === 'function') {
      const customHandled = session.onComplete({
        session,
        total,
        correct,
        wrong,
        pct,
        durationSec,
        passed,
        container: body
      });
      if (customHandled === true) return;
    }

    // Standart MAVZU TESTI natijasi
    const st = getState();
    const key = session.topicId;
    const prevBest = getBestScore(key);
    if (pct > prevBest) {
      st.passedTopics[key] = pct;
      st.passedTopics[String(session.rawTopicId)] = pct;
    }
    st.attemptsCount[key] = (Number(st.attemptsCount[key]) || 0) + 1;
    st.lastAttempt = { topicId: key, pct, passed, at: Date.now() };

    let xpGranted = 0;
    let xpBannerHtml = '';

    if (passed) {
      const alreadyRewarded = hasXpForTopic(key) || hasXpForTopic(session.rawTopicId);
      if (!alreadyRewarded) {
        st.xpAwardedTopics.push(key);
        if (String(session.rawTopicId) !== String(key)) {
          st.xpAwardedTopics.push(String(session.rawTopicId));
        }
        saveState();
        const xpRes = awardXP(RULES.xpFirstPass, `Mavzu testi: ${session.title}`, { topicId: key, pct });
        xpGranted = xpRes.granted;
        xpBannerHtml = `
          <div class="pm-q-banner ok">
            💎 <b>Halol XP: +${xpGranted} XP</b> qo‘shildi!<br>
            🎉 ${RULES.passScore}%+ natija olganingiz uchun <b>keyingi mavzu qulfi ochildi</b>.
          </div>
        `;
      } else {
        saveState();
        xpBannerHtml = `
          <div class="pm-q-banner">
            🛡️ <b>Halol XP (anti-farming):</b> Bu mavzu uchun XP avval berilgan. Qayta ishlash faqat bilimni mustahkamlash uchun xizmat qiladi (+0 XP).
          </div>
        `;
      }
      // PM_TOPICS.recordTestScore(topicId, pct) ni chaqirish
      notifyTopicScore(session.rawTopicId, key, pct);
    } else {
      saveState();
      // 70% dan past bo‘lsa ham recordTestScore ni xabardor qilib qo‘yamiz (eng yaxshi natija saqlansin)
      notifyTopicScore(session.rawTopicId, key, Math.max(pct, prevBest));
      xpBannerHtml = `
        <div class="pm-q-banner bad">
          🔒 Keyingi mavzuni ochish uchun kamida <b>${RULES.passScore}%</b> natija kerak.<br>
          Xato qilingan <b>${wrong} ta</b> savol avtomatik <b>Xatolar ombori</b>ga yig‘ildi.
        </div>
      `;
    }

    syncAttemptToCloud({
      topicId: session.rawTopicId,
      mode: 'topic',
      pct,
      correct,
      total,
      passed,
      durationSec,
      xpGranted
    });

    emit('pm:quizCompleted', {
      mode: 'topic',
      topicId: session.rawTopicId,
      topicKey: key,
      pct,
      passed,
      correct,
      wrong,
      total,
      wrongIds: session.wrongIds.slice(),
      correctIds: session.correctIds.slice(),
      xpGranted,
      durationSec
    });

    const topics = getTopicsList();
    const curIdx = topics.findIndex(t => t.id === session.rawTopicId || t.id === key);
    const nextTopic = (passed && curIdx >= 0 && curIdx + 1 < topics.length) ? topics[curIdx + 1] : null;
    const mistakeCnt = getMistakesCount();

    body.innerHTML = `
      <div class="pm-q-res-hero">
        ${buildScoreRingSvg(pct, passed)}
        <h3 style="font-size:20px; font-weight:900; margin-bottom:4px;">
          ${passed ? '🎉 Mavzu testi topshirildi!' : '📚 Yana bir bor urinib ko‘ring'}
        </h3>
        <p style="font-size:13px; color:var(--muted,#64748B);">${esc(session.title)}</p>
        <div class="pm-q-stats-row">
          <div class="pm-q-stat-box"><span>To‘g‘ri</span><b style="color:var(--emerald,#10B981);">${correct}/${total}</b></div>
          <div class="pm-q-stat-box"><span>Vaqt</span><b>${formatDuration(durationSec)}</b></div>
          <div class="pm-q-stat-box"><span>Eng yaxshi</span><b style="color:var(--primary,#2563EB);">${Math.max(pct, prevBest)}%</b></div>
        </div>
      </div>

      ${xpBannerHtml}

      ${mistakeCnt > 0 ? `
        <button type="button" class="pm-q-btn pm-q-btn-danger-outline" id="pm-q-res-mistakes" style="margin-bottom:10px;">
          🎯 Xatolar omborini ochish (${mistakeCnt})
        </button>
      ` : ''}

      ${nextTopic ? `
        <button type="button" class="pm-q-btn pm-q-btn-emerald" id="pm-q-res-next" style="margin-bottom:10px;">
          ➡️ Keyingi mavzu: ${esc(nextTopic.title)}
        </button>
      ` : ''}

      <div class="pm-q-grid-2">
        <button type="button" class="pm-q-btn pm-q-btn-outline" id="pm-q-res-retry">🔄 Qayta ishlash</button>
        <button type="button" class="pm-q-btn pm-q-btn-primary" id="pm-q-res-done">← Mavzularga qaytish</button>
      </div>
    `;

    const mBtn = document.getElementById('pm-q-res-mistakes');
    if (mBtn) mBtn.onclick = () => { closeOverlay(); openMistakes(); };
    const nextTopicBtn = document.getElementById('pm-q-res-next');
    if (nextTopicBtn) {
      nextTopicBtn.onclick = () => {
        closeOverlay();
        emit('pm:openModule', { module: 'topic', topicId: nextTopic.id });
        if (window.PM_TOPICS && typeof window.PM_TOPICS.openTopic === 'function') {
          try { window.PM_TOPICS.openTopic(nextTopic.id); } catch (e) {}
        }
      };
    }
    const rBtn = document.getElementById('pm-q-res-retry');
    if (rBtn) rBtn.onclick = () => openTopicQuiz(session.rawTopicId);
    const dBtn = document.getElementById('pm-q-res-done');
    if (dBtn) dBtn.onclick = () => closeOverlay();
  }

  function closeOverlay() {
    closeOverlayById(OVERLAY_ID);
    const idx = openHistoryIds.lastIndexOf(OVERLAY_ID);
    if (idx >= 0) openHistoryIds.splice(idx, 1);
    session = null;
    const hubEl = document.getElementById(HUB_OVERLAY_ID);
    if (hubEl && hubEl.classList.contains('open')) {
      renderHubContent();
    }
  }

  function bindKeyboardShortcuts() {
    if (keydownBound) return;
    keydownBound = true;
    document.addEventListener('keydown', (e) => {
      const ov = document.getElementById(OVERLAY_ID);
      if (!ov || !ov.classList.contains('open') || !session) return;
      if (e.key === 'Escape') {
        closeOverlay();
        return;
      }
      if (!session.answered) {
        const keyMap = { '1': 0, '2': 1, '3': 2, '4': 3, a: 0, b: 1, c: 2, d: 3 };
        const idx = keyMap[String(e.key).toLowerCase()];
        if (idx !== undefined) handleAnswerSelect(idx);
      } else if (e.key === 'Enter' || e.key === ' ') {
        const nextBtn = document.getElementById('pm-q-next-btn');
        if (nextBtn && nextBtn.style.display !== 'none') {
          e.preventDefault();
          nextBtn.click();
        }
      }
    });
  }

  /* ==========================================================================
   * 13. TEST MARKAZI (HUB) — 4.1, 4.2, 4.3, 4.4 UCHUN YAGONA KIRISH OYNASI
   * ========================================================================== */
  function renderHubContent() {
    const hubEl = document.getElementById(HUB_OVERLAY_ID);
    if (!hubEl) return;
    const topics = getTopicsList();
    const st = getState();
    const passedCount = topics.filter(t => isTopicPassed(t.id)).length;
    const mistakeCnt = getMistakesCount();
    const isAdmin = canManageBank();

    const rowsHtml = topics.map(t => {
      const qCount = getQuestionsForTopic(t.id, { includePro: isProUser() }).length;
      const best = getBestScore(t.id);
      const ok = best >= RULES.passScore;
      const xpDone = hasXpForTopic(t.id);
      return `
        <div class="pm-q-topic-row" data-tid="${esc(t.id)}">
          <div class="pm-q-topic-ico" style="background:${esc(t.color || '#2563EB')};">${esc(t.icon || '📘')}</div>
          <div class="pm-q-topic-meta">
            <h4>${t.order ? t.order + '-mavzu. ' : ''}${esc(t.title)}</h4>
            <p>${qCount} ta savol ${xpDone ? '• 💎 XP olingan' : `• +${RULES.xpFirstPass} XP`}</p>
          </div>
          <span class="pm-q-pill ${ok ? 'ok' : ''}">${ok ? '✓ ' + best + '%' : (qCount > 0 ? 'Boshlash ›' : 'Bo‘sh')}</span>
        </div>
      `;
    }).join('');

    hubEl.innerHTML = `
      <div class="pm-q-head">
        <button class="pm-q-chip-btn" id="pm-qhub-back">← Orqaga</button>
        <div class="pm-q-head-center">
          <div class="pm-q-head-title">Test va Nazorat markazi</div>
          <div class="pm-q-head-sub">${isTestMode() ? '🧪 Tekshiruv rejimi faol' : `${RULES.passScore}%+ mavzu qulfi • ${RULES.mistakeClearScore}%+ tozalash`}</div>
        </div>
        ${isAdmin ? '<button class="pm-q-chip-btn" id="pm-qhub-admin">⚙️ Bank</button>' : '<span class="pm-q-pill">v3.0</span>'}
      </div>
      <div class="pm-q-body">
        <div class="pm-q-hub-hero">
          <div style="font-size:11px; font-weight:800; opacity:0.85;">📊 NAZORAT PROGRESSI</div>
          <div style="font-size:19px; font-weight:900; margin-top:3px;">${passedCount} / ${topics.length} mavzu topshirilgan</div>
          <div class="pm-q-hub-stats">
            <div class="pm-q-hub-stat"><span>Jami savol</span><b>${getAllQuestions().length}</b></div>
            <div class="pm-q-hub-stat"><span>Test XP</span><b>💎 ${st.totalQuizXp}</b></div>
            <div class="pm-q-hub-stat"><span>Xatolar</span><b>${mistakeCnt}</b></div>
          </div>
        </div>

        <div class="pm-q-feature-grid">
          <div class="pm-q-feature-card" id="pm-qhub-exam">
            <div style="font-size:26px;">⏱️</div>
            <h4>Imtihon simulyatori</h4>
            <p>Taymer, AI qulf, tab nazorati va zaif mavzular tahlili</p>
          </div>
          <div class="pm-q-feature-card" id="pm-qhub-mistakes">
            ${mistakeCnt > 0 ? `<span class="pm-q-badge-dot">${mistakeCnt}</span>` : ''}
            <div style="font-size:26px;">🎯</div>
            <h4>Xatolar ombori</h4>
            <p>Izohlarni o‘qish va ${RULES.mistakeClearScore}%+ bilan aqlli tozalash</p>
          </div>
        </div>

        <div style="display:flex; justify-content:space-between; align-items:center; margin:6px 2px 10px;">
          <b style="font-size:14.5px;">📚 Mavzular bo‘yicha testlar</b>
          <span style="font-size:11.5px; color:var(--muted,#64748B); font-weight:700;">O‘tish: ${RULES.passScore}%+</span>
        </div>
        <div id="pm-qhub-list">${rowsHtml}</div>
      </div>
    `;

    const back = document.getElementById('pm-qhub-back');
    if (back) back.onclick = () => {
      closeOverlayById(HUB_OVERLAY_ID);
      const idx = openHistoryIds.lastIndexOf(HUB_OVERLAY_ID);
      if (idx >= 0) openHistoryIds.splice(idx, 1);
    };
    const adm = document.getElementById('pm-qhub-admin');
    if (adm) adm.onclick = () => openBankAdmin();
    const ex = document.getElementById('pm-qhub-exam');
    if (ex) ex.onclick = () => openExam();
    const ms = document.getElementById('pm-qhub-mistakes');
    if (ms) ms.onclick = () => openMistakes();
    hubEl.querySelectorAll('#pm-qhub-list .pm-q-topic-row').forEach(row => {
      row.addEventListener('click', () => {
        const tid = row.getAttribute('data-tid');
        openTopicQuiz(tid);
      });
    });
  }

  function openHub() {
    ensureStyles();
    mountOverlay(HUB_OVERLAY_ID, '');
    renderHubContent();
  }

  /* ==========================================================================
   * 14. 4.2 / 4.3 / 4.4 PLAGIN KO‘PRIKLARI (Fallback xabarlar bilan)
   * ========================================================================== */
  const modules = { exam: null, mistakes: null, admin: null };

  function openExam(opts = {}) {
    if (modules.exam && typeof modules.exam.open === 'function') {
      return modules.exam.open(opts);
    }
    toast('⏳ Imtihon simulyatori moduli (4.2: js/04-quiz-exam.js) hali ulanmagan', 'warn');
  }

  function openMistakes(scope = 'all') {
    if (modules.mistakes && typeof modules.mistakes.open === 'function') {
      return modules.mistakes.open(scope);
    }
    toast(`🎯 Xatolar omborida ${getMistakesCount()} ta savol bor (4.3: js/04-quiz-mistakes.js ni ulang)`, 'warn');
  }

  function openBankAdmin(topicId = null) {
    if (!canManageBank() && !isTestMode()) {
      toast('🔒 Test banki faqat adminlar uchun ochiq', 'err');
      return;
    }
    if (modules.admin && typeof modules.admin.open === 'function') {
      return modules.admin.open(topicId);
    }
    toast('⚙️ Savollar banki / Import moduli (4.4: js/04-quiz-bank-tools.js) hali ulanmagan', 'warn');
  }

  function reportQuestion(qId) {
    if (modules.admin && typeof modules.admin.openReport === 'function') {
      return modules.admin.openReport(qId);
    }
    // 4.4 ulanmagan bo‘lsa ham tezkor lokal qayd saqlab qo‘yamiz
    const reports = readJSON(REPORTS_KEY, []);
    const q = findQuestion(qId);
    reports.unshift({
      id: `rep_${Date.now().toString(36)}`,
      questionId: String(qId),
      topicId: q ? q.topicId : '',
      questionPreview: q ? q.q.slice(0, 90) : '',
      userId: getUserId(),
      note: 'Talaba tezkor xabar yubordi',
      status: 'open',
      createdAt: new Date().toISOString()
    });
    writeJSON(REPORTS_KEY, reports.slice(0, 200));
    toast('🚩 Xato haqida xabar adminga qayd etildi. Rahmat!', 'ok');
  }

  /* ==========================================================================
   * 15. SUPABASE / BACKEND INTEGRATSIYA (IXTIYORIY — Oflaynda ham ishlaydi)
   * ========================================================================== */
  async function syncQuestionsFromCloud() {
    const sb = getSupabaseClient();
    if (!sb) return { ok: false, count: 0 };
    try {
      const { data, error } = await sb.from('quiz_questions').select('*').limit(1000);
      if (error || !Array.isArray(data) || !data.length) return { ok: false, count: 0 };
      const mapped = data.map(row => normalizeQuestion({
        id: row.id,
        topicId: row.topic_id || row.topicId || 't1',
        q: row.question || row.q,
        opts: row.options || row.opts,
        ans: row.correct_index !== undefined ? row.correct_index : row.ans,
        exp: row.explanation || row.exp,
        diff: row.difficulty || row.diff,
        tier: row.tier || 'free',
        imageUrl: row.image_url || row.imageUrl || ''
      })).filter(Boolean);
      if (mapped.length) {
        mapped.forEach(item => {
          const i = customBank.findIndex(x => x.id === item.id);
          if (i >= 0) customBank[i] = item;
          else customBank.push(item);
        });
        saveCustomBank();
      }
      return { ok: true, count: mapped.length };
    } catch (e) {
      return { ok: false, count: 0 };
    }
  }

  /* ==========================================================================
   * 16. HODISALAR (pm:ready, pm:tabChanged, pm:openModule, popstate)
   * ========================================================================== */
  const handledEvents = typeof WeakSet === 'function' ? new WeakSet() : null;

  function onOpenModule(e) {
    if (handledEvents) {
      if (handledEvents.has(e)) return;
      handledEvents.add(e);
    }
    const d = (e && e.detail) || {};
    const mod = String(d.module || d.name || '').toLowerCase();
    if (mod === 'quiz' || mod === 'test') {
      if (d.mode === 'exam') return openExam(d);
      if (d.topicId) return openTopicQuiz(d.topicId, d);
      return openHub();
    }
    if (mod === 'exam') {
      return openExam(d);
    }
    if (mod === 'mistakes' || mod === 'errors') {
      return openMistakes(d.scope || d.topicId || 'all');
    }
    if (mod === 'quiz-admin' || mod === 'question-bank') {
      return openBankAdmin(d.topicId || null);
    }
  }

  function onTabChanged(e) {
    if (handledEvents) {
      if (handledEvents.has(e)) return;
      handledEvents.add(e);
    }
    // Foydalanuvchi boshqa tabga o‘tganda quiz hub yopilishi mumkin, lekin faol imtihon 4.2 da alohida boshqariladi
    const d = (e && e.detail) || {};
    if (d.tab && d.tab !== 'quiz' && !session) {
      closeOverlayById(HUB_OVERLAY_ID);
    }
  }

  function onReady(e) {
    if (handledEvents) {
      if (handledEvents.has(e)) return;
      handledEvents.add(e);
    }
    init();
  }

  function onPopState() {
    if (openHistoryIds.length > 0) {
      const topId = openHistoryIds.pop();
      if (topId === OVERLAY_ID) {
        session = null;
      }
      closeOverlayById(topId);
    }
  }

  let initialized = false;
  function init() {
    if (initialized) return;
    initialized = true;
    loadStores();
    ensureRoots();
    ensureStyles();
    syncQuestionsFromCloud();
    emit('pm:quizReady', { version: VERSION, mistakes: getMistakesCount(), questions: getAllQuestions().length });
  }

  // Global hodisalarga ulanish (window + document xavfsiz deduplikatsiya bilan)
  ['document', 'window'].forEach(scope => {
    const target = scope === 'window' ? window : document;
    target.addEventListener('pm:openModule', onOpenModule);
    target.addEventListener('pm:tabChanged', onTabChanged);
    target.addEventListener('pm:ready', onReady);
  });
  window.addEventListener('popstate', onPopState);

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  /* ==========================================================================
   * 17. OMMAVIY API (window.PM_QUIZ)
   * ========================================================================== */
  window.PM_QUIZ = {
    version: VERSION,
    _initialized: true,
    rules: RULES,
    keys: { STORAGE_KEY, CUSTOM_BANK_KEY, REPORTS_KEY, EXAM_LOG_KEY },
    modules,

    // Asosiy oynalar
    init,
    openHub,
    openTopicQuiz,
    startQuizSession,
    closeOverlay,
    openExam,
    openMistakes,
    openBankAdmin,
    reportQuestion,

    // Mavzular & Savollar banki
    getTopicsList,
    resolveTopicKey,
    getTopicMeta,
    getQuestionsForTopic,
    getAllQuestions,
    findQuestion,
    normalizeQuestion,
    upsertCustomQuestion,
    deleteCustomQuestion,
    replaceCustomBank,
    syncQuestionsFromCloud,

    // Xatolar ombori xotira API
    recordMistake,
    addMistakes,
    getMistakes,
    getMistakesCount,
    removeMistakeIds,

    // Natija, XP va Huquqlar
    getState,
    saveState,
    getBestScore,
    isTopicPassed,
    hasXpForTopic,
    awardXP,
    getCurrentXP,
    notifyTopicScore,
    syncAttemptToCloud,
    getUserObj,
    getUserId,
    isProUser,
    isTestMode,
    canManageBank,
    getSupabaseClient,
    setFloatingAILocked,

    // 4.2, 4.3, 4.4 uchun umumiy UI & yordamchilar
    ui: {
      ensureRoots,
      ensureStyles,
      esc,
      shuffle,
      safeImgUrl,
      formatDuration,
      buildScoreRingSvg,
      mountOverlay,
      closeOverlayById,
      popOverlayHistory: (id) => { const idx = openHistoryIds.lastIndexOf(id); if (idx >= 0) openHistoryIds.splice(idx, 1); },
      prepareShuffledItems,
      toast,
      emit,
      readJSON,
      writeJSON,
      OVERLAY_ID,
      HUB_OVERLAY_ID,
      renderHubContent
    }
  };
})(window, document);
