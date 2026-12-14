export type DepartmentId =
  | 'space'
  | 'robotics'
  | 'transport'
  | 'ai'
  | 'ancient';

export interface Department {
  id: DepartmentId;
  indexLabel: string;
  name: string;
  shortName: string;
  subtitle: string;
  description: string;
  accentHex: string;
  hallAmbientHex: string;
  wallTintHex: string;
}

export interface ExhibitSpec {
  label: string;
  value: string;
}

export interface Exhibit {
  id: string;
  accessionNumber: string;
  departmentId: DepartmentId;
  title: string;
  subtitle: string;
  eraOrYear: string;
  origin: string;
  description: string;
  facts: string[];
  specs: ExhibitSpec[];
  pedestalPos: [number, number, number];
  modelScale: number;
  schematicId: string;
}

export const DEPARTMENTS: Department[] = [
  {
    id: 'space',
    indexLabel: '01',
    name: 'Kosmos va sayyoralar',
    shortName: 'Kosmos',
    subtitle: 'Astrofizika, chuqur koinot teleskoplari va sayyoraviy tadqiqotlar',
    description:
      'Insoniyatning Quyosh tizimi va undan tashqaridagi galaktikalarni o‘rganish uchun yaratgan eng murakkab kosmik apparatlari hamda sayyoralar modellarini ko‘zdan kechiring.',
    accentHex: '#1E3A8A',
    hallAmbientHex: '#DCE5F2',
    wallTintHex: '#EDF2F7',
  },
  {
    id: 'robotics',
    indexLabel: '02',
    name: 'Robototexnika',
    shortName: 'Robototexnika',
    subtitle: 'Avtonom mexanika, gumanoid tizimlar va sanoat manipulyatorlari',
    description:
      'Sensorli idrok, muvozanat dinamikasi va ko‘p o‘qli harakat aniqligini birlashtirgan zamonaviy va kelajak avlod robototexnika yechimlari zali.',
    accentHex: '#0F4C81',
    hallAmbientHex: '#E2E8F0',
    wallTintHex: '#F1F5F9',
  },
  {
    id: 'transport',
    indexLabel: '03',
    name: 'Kelajak transporti',
    shortName: 'Transport',
    subtitle: 'Magnit levitatsiya, aerodinamika va nol-chiqindili mobillik',
    description:
      'Yerdagi va havodagi masofalarni qisqartirishga mo‘ljallangan magnit poyezdlar, elektr giperkarlar va shahar havo taksilari ekspozitsiyasi.',
    accentHex: '#1D4ED8',
    hallAmbientHex: '#E5EBF3',
    wallTintHex: '#F4F7FB',
  },
  {
    id: 'ai',
    indexLabel: '04',
    name: 'Sun’iy intellekt va texnologiyalar',
    shortName: 'Sun’iy intellekt',
    subtitle: 'Kvant hisoblash, foton neyron tarmoqlar va bio-interfeyslar',
    description:
      'Klassik kompyuterlar chegarasidan o‘tuvchi kvant protsessorlari, optik neyron kublar va golografik bio-tahlil texnologiyalari.',
    accentHex: '#1E40AF',
    hallAmbientHex: '#DFEAFA',
    wallTintHex: '#EEF3FA',
  },
  {
    id: 'ancient',
    indexLabel: '05',
    name: 'Qadimgi ixtirolar va ilmiy kashfiyotlar',
    shortName: 'Qadimgi ixtirolar',
    subtitle: 'Zamonaviy texnologiyalarga poydevor qo‘ygan tarixiy mexanizmlar',
    description:
      'Qadimgi yunon astronomik hisoblagichlaridan tortib Uyg‘onish davri muhandisligi va ilk optik teleskoplargacha bo‘lgan buyuk kashfiyotlar.',
    accentHex: '#334155',
    hallAmbientHex: '#E6E9EE',
    wallTintHex: '#F3F4F6',
  },
];

export const EXHIBITS: Exhibit[] = [
  // 01. KOSMOS VA SAYYORALAR
  {
    id: 'james-webb',
    accessionNumber: 'FM-01-JWST',
    departmentId: 'space',
    title: 'James Webb Kosmik Teleskopi',
    subtitle: 'Oltin qoplamali 18 segmentli infraqizil observatoriya',
    eraOrYear: '2021-yil · L2 Nuqtasi',
    origin: 'NASA / ESA / CSA',
    description:
      'Koinotning ilk galaktikalari va ekzosayyoralar atmosferasini infraqizil diapazonda o‘rganish uchun yaratilgan eng yirik kosmik teleskop. Oltin bilan qoplangan 18 ta olti burchakli berilliy ko‘zgudan iborat.',
    facts: [
      'Asosiy ko‘zgusining diametri 6,5 metr bo‘lib, u Hubble teleskopiga nisbatan 6 baravar ko‘proq yorug‘lik to‘playdi.',
      '5 qatlamli Kapton quyosh qalqoni teleskopning issiq va sovuq tomonlari o‘rtasida 300 °C dan ortiq harorat farqini saqlaydi.',
      'Yer yuzasidan 1,5 million kilometr uzoqlikdagi Quyosh–Yer L2 Lagranj nuqtasida aylanadi.',
    ],
    specs: [
      { label: 'Ko‘zgu materiali', value: 'Berilliy + 24K Oltin' },
      { label: 'Ishchi harorat', value: '-223 °C (50 K)' },
      { label: 'Orbita masofasi', value: '1,5 mln km (L2)' },
    ],
    pedestalPos: [-7.2, 0, -4.5],
    modelScale: 1,
    schematicId: 'james-webb',
  },
  {
    id: 'saturn-system',
    accessionNumber: 'FM-01-SAT',
    departmentId: 'space',
    title: 'Saturn va Halqalar Tizimi',
    subtitle: 'Gaz giganti va dinamik muz-tosh halqalar modeli',
    eraOrYear: 'Quyosh tizimi · 6-sayyora',
    origin: 'Cassini-Huygens tadqiqoti asosida',
    description:
      'Quyosh tizimidagi eng murakkab va yorqin halqa tizimiga ega gaz giganti. Modelda sayyoraning atmosferaviy qatlamlari, A, B, C halqalari hamda uning yirik yo‘ldoshlari — Titan va Enseladning orbital harakati tasvirlangan.',
    facts: [
      'Saturnning o‘rtacha zichligi suvnikidan ham past (0,687 g/sm³) — nazariy jihatdan u ulkan okeanda suzishi mumkin.',
      'Halqalar kengligi 282 000 kilometrga cho‘zilgan bo‘lsa-da, ularning o‘rtacha qalinligi atigi 10–30 metrni tashkil etadi.',
      'Eng yirik yo‘ldoshi Titan yuzasida suyuq metan va etandan iborat daryo va ko‘llar mavjud.',
    ],
    specs: [
      { label: 'Diametri', value: '116 460 km' },
      { label: 'Sutka davomiyligi', value: '10 soat 33 daq' },
      { label: 'Tasdiqlangan yo‘ldoshlar', value: '146 ta' },
    ],
    pedestalPos: [0, 0, -7.8],
    modelScale: 1,
    schematicId: 'saturn-system',
  },
  {
    id: 'mars-rover',
    accessionNumber: 'FM-01-MARS',
    departmentId: 'space',
    title: 'Mars Tadqiqot Roveri',
    subtitle: 'Avtonom geologik va astrobiologik tadqiqot apparati',
    eraOrYear: '2020–2026 · Jezero krateri',
    origin: 'JPL Mars Tadqiqot Dasturi',
    description:
      'Qizil sayyora yuzasida qadimiy mikroorganizmlar izlarini qidirish, tog‘ jinslaridan namunalar olish va kelajakdagi boshqariladigan missiyalar uchun atmosfera kislorodini sinovdan o‘tkazishga mo‘ljallangan 6 g‘ildirakli rover.',
    facts: [
      'Rocker-bogie osma tizimi tufayli rover g‘ildiraklari diametridan kattaroq to‘siqlardan ham ag‘darilmasdan o‘ta oladi.',
      'Radioizotop termoelektrik generatori (MMRTG) quyosh nuriga bog‘liq bo‘lmagan holda 14 yilgacha uzluksiz energiya beradi.',
      'Mars bilan aloqa signali bir tomonga yetib borishi uchun 5 daqiqadan 20 daqiqagacha vaqt ketadi, shuning uchun u to‘siqlarni mustaqil aylanib o‘tadi.',
    ],
    specs: [
      { label: 'Og‘irligi (Yerda)', value: '1 025 kg' },
      { label: 'Quvvat manbai', value: 'Plutoniy-238 MMRTG' },
      { label: 'G‘ildiraklar', value: '6 ta titan g‘ildirak' },
    ],
    pedestalPos: [7.2, 0, -4.5],
    modelScale: 1,
    schematicId: 'mars-rover',
  },

  // 02. ROBOTOTEXNIKA
  {
    id: 'humanoid-atlas',
    accessionNumber: 'FM-02-HUM',
    departmentId: 'robotics',
    title: 'Avtonom Gumanoid Robot',
    subtitle: 'Ikki oyoqli dinamik muvozanat va nozik motorika tizimi',
    eraOrYear: '2025 · 4-avlod platformasi',
    origin: 'Avtonom Mexanika Laboratoriyasi',
    description:
      'Inson anatomiyasiga yaqin nisbatlarda loyihalashtirilgan to‘liq elektr gumanoid robot. Yuqori momentli aktuatorlar va stereoskopik ko‘rish tizimi yordamida murakkab muhitlarda erkin harakatlanadi va buyumlarni boshqaradi.',
    facts: [
      '28 dan ortiq erkinlik darajasiga (DoF) ega bo‘g‘inlari soniyasiga 1 000 marta muvozanatni qayta hisoblaydi.',
      'Titan va uglerod tolali karkas robotga yuqori mustahkamlik bilan birga yengil vazn (89 kg) beradi.',
      'Barmoqlaridagi taktil datchiklar mo‘rt shisha idishni ham sindirmasdan ushlash kuchini avtomatik moslaydi.',
    ],
    specs: [
      { label: 'Balandligi', value: '175 sm' },
      { label: 'Erkinlik darajasi', value: '28+ o‘q' },
      { label: 'Sensorlar', value: 'LiDAR + Stereo RGB-D' },
    ],
    pedestalPos: [-7.2, 0, -4.5],
    modelScale: 1,
    schematicId: 'humanoid-atlas',
  },
  {
    id: 'industrial-arm',
    accessionNumber: 'FM-02-ARM',
    departmentId: 'robotics',
    title: '6-O‘qli Sanoat Manipulyatori',
    subtitle: 'Mikron aniqlikdagi servo-gidravlik yig‘ish roboti',
    eraOrYear: '2024 · Aniq muhandislik',
    origin: 'Sanoat Avtomatizatsiya Markazi',
    description:
      'Mikroelektronika, jarrohlik va aerokosmik detallarni yig‘ishda qo‘llaniladigan ko‘p bo‘g‘inli kinematik manipulyator. Ichki optik enkoderlar har bir bo‘g‘in holatini millimetrning yuzdan bir ulushigacha aniqlaydi.',
    facts: [
      'Takrorlash aniqligi ±0,02 mm ni tashkil qiladi — bu inson soch tolasining diametridan ham ingichka.',
      'Kuch-moment sensorlari inson bilan yonma-yon (kobot rejimida) xavfsiz ishlash imkonini beradi.',
      'Tormoz energiyasini qayta tiklash tizimi zavodlarda elektr sarfini 22% gacha kamaytiradi.',
    ],
    specs: [
      { label: 'O‘qlar soni', value: '6 ta aylanma o‘q' },
      { label: 'Takrorlash aniqligi', value: '±0,02 mm' },
      { label: 'Maksimal yuk', value: '25 kg' },
    ],
    pedestalPos: [0, 0, -7.8],
    modelScale: 1,
    schematicId: 'industrial-arm',
  },
  {
    id: 'quadruped-scout',
    accessionNumber: 'FM-02-QUAD',
    departmentId: 'robotics',
    title: 'Kvadruped Razvedka Roboti',
    subtitle: 'To‘rt oyoqli avtonom qutqaruv va xaritalash platformasi',
    eraOrYear: '2025 · Mobil robototexnika',
    origin: 'Ekstremal Muhit Tizimlari',
    description:
      'Zinapoyalar, vayronalar, konlar va radiatsiya xavfi yuqori hududlarda inson o‘rniga xavfsiz tekshiruv o‘tkazuvchi to‘rt oyoqli robot. Yuqori qismida 360° LiDAR skaneri va termovizor moduli joylashgan.',
    facts: [
      'G‘ildirakli robotlar kira olmaydigan 45 darajali nishabliklar va notekis toshloqlardan bemalol o‘tadi.',
      '360 darajali lazer skaner (LiDAR) sekundiga 300 000 ta nuqtadan iborat real vaqt 3D xarita tuzadi.',
      'Qulab tushgan holatda ham 2 soniya ichida mustaqil ravishda o‘rnidan turib harakatni davom ettiradi.',
    ],
    specs: [
      { label: 'Harakat tezligi', value: '5,2 m/s gacha' },
      { label: 'Himoya darajasi', value: 'IP67 (chang va suv)' },
      { label: 'Avtonom ishlash', value: '180 daqiqa' },
    ],
    pedestalPos: [7.2, 0, -4.5],
    modelScale: 1,
    schematicId: 'quadruped-scout',
  },

  // 03. KELAJAK TRANSPORTI
  {
    id: 'maglev-hyperloop',
    accessionNumber: 'FM-03-MAG',
    departmentId: 'transport',
    title: 'Magnit Levitatsiya (Maglev) Poezdi',
    subtitle: 'O‘ta o‘tkazuvchan magnit yostiqda uchuvchi tezyurar tarkib',
    eraOrYear: '2030 Konsept · 600+ km/soat',
    origin: 'Yuqori Tezlikli Temir Yo‘l Instituti',
    description:
      'Relsslarga tegmasdan, elektromagnit maydon yordamida havoda muallaq harakatlanadigan aerodinamik poyezd. Mexanik ishqalanish yo‘qligi sababli shovqinsiz va rekord tezlikka erishadi.',
    facts: [
      'Harakat vaqtida korpus yo‘naltiruvchi relsdan 10–15 millimetr balandlikda magnit maydon ustida suzadi.',
      'Cho‘ziq o‘tkir burun shakli tunnelga kirishda havo qarshiligini va bosim zarbasini 40% ga pasaytiradi.',
      'Tormozlash vaqtida magnit g‘altaklar generator rejimiga o‘tib elektr energiyasini tarmoqqa qaytaradi.',
    ],
    specs: [
      { label: 'Kreyser tezligi', value: '620 km/soat' },
      { label: 'Levitatsiya bo‘shlig‘i', value: '12 mm' },
      { label: 'Tortish tizimi', value: 'Chiziqli sinxron motor' },
    ],
    pedestalPos: [-7.2, 0, -4.5],
    modelScale: 1,
    schematicId: 'maglev-hyperloop',
  },
  {
    id: 'aero-hypercar',
    accessionNumber: 'FM-03-CAR',
    departmentId: 'transport',
    title: 'Aerodinamik Elektr Giperkar',
    subtitle: 'Qattiq holatli batareya va faol aerodinamikali prototip',
    eraOrYear: '2027 Prototip · Nol emissiya',
    origin: 'Kelajak Mobillik Dizayn Studiyasi',
    description:
      'To‘liq uglerod monokok shassi va har bir g‘ildirakda alohida elektr dvigateliga ega yuqori samarali avtomobil. Shamol oqimini korpus ostidagi kanallar orqali yo‘naltirib, ulkan bosim kuchini hosil qiladi.',
    facts: [
      'Aerodinamik qarshilik koeffitsiyenti atigi Cd 0,19 bo‘lib, havo oqimi korpusni deyarli qarshiliksiz aylanib o‘tadi.',
      'Qattiq holatli (Solid-State) batareya bloki 10 daqiqada 80% quvvat oladi va 1 100 km masofani ta’minlaydi.',
      'Faol orqa qanot burilish va tormozlash paytida soniyaning mingdan bir ulushida burchagini o‘zgartiradi.',
    ],
    specs: [
      { label: 'Quvvati', value: '1 450 kVt (1 970 o.k.)' },
      { label: '0–100 km/soat', value: '1,85 soniya' },
      { label: 'Bir quvvatda yurish', value: '1 100 km' },
    ],
    pedestalPos: [0, 0, -7.8],
    modelScale: 1,
    schematicId: 'aero-hypercar',
  },
  {
    id: 'evtol-airtaxi',
    accessionNumber: 'FM-03-VTOL',
    departmentId: 'transport',
    title: 'Avtonom eVTOL Havo Taksisi',
    subtitle: 'Vertikal uchish va qo‘nishga ega shahar elektr havo kemasi',
    eraOrYear: '2028 · Shahar havo mobilligi',
    origin: 'Aero-Elektr Transport Konsorsiumi',
    description:
      'Megapolislar tirbandligidan xalos bo‘lish uchun yaratilgan 6 rotorli elektr havo taksisi. Vertolyot kabi tik ko‘tariladi, havoga chiqqach rotorlari oldinga burilib, samolyot kabi tejamkor parvoz qiladi.',
    facts: [
      'Past aylanishli ko‘p parrakli rotorlar tufayli shovqin darajasi oddiy vertolyotnikidan 100 baravar past.',
      '6 ta mustaqil elektr dvigateldan ikkitasi ishlamay qolganda ham apparat xavfsiz qo‘nishni amalga oshira oladi.',
      'Shahar markazidan aeroportgacha bo‘lgan 45 daqiqalik yo‘lni atigi 8 daqiqada bosib o‘tadi.',
    ],
    specs: [
      { label: 'Maksimal tezlik', value: '320 km/soat' },
      { label: 'Parvoz masofasi', value: '250 km' },
      { label: 'Yo‘lovchi sig‘imi', value: '4 nafar + AI pilot' },
    ],
    pedestalPos: [7.2, 0, -4.5],
    modelScale: 1,
    schematicId: 'evtol-airtaxi',
  },

  // 04. SUN’IY INTELLEKT VA TEXNOLOGIYALAR
  {
    id: 'quantum-cryostat',
    accessionNumber: 'FM-04-QPU',
    departmentId: 'ai',
    title: 'Kvant Protsessor Kriostati',
    subtitle: 'Millikelvin haroratda ishlovchi o‘ta o‘tkazuvchan kvant tizimi',
    eraOrYear: '2026 · 1 000+ Kubit arxitekturasi',
    origin: 'Kvant Hisoblash Tadqiqot Markazi',
    description:
      'Oltin bilan qoplangan mis qatlamli “qandil” shaklidagi suyultirish muzlatgichi. Uning eng quyi nuqtasida joylashgan kvant chipi koinotdagi eng sovuq tabiiy bo‘shliqdan ham sovuqroq muhitda ishlaydi.',
    facts: [
      'Eng pastki qatlam harorati 15 millikelvin (-273,135 °C) bo‘lib, chuqur koinot haroratidan (2,7 K) 180 marta sovuqroq.',
      'Superpozitsiya va chigallik (entanglement) hodisalari tufayli molekulyar simulyatsiyalarni milliardlab marta tezlashtiradi.',
      'Oltin qoplama mis plitalarning oksidlanishini oldini oladi va issiqlik o‘tkazuvchanligini maksimal darajada saqlaydi.',
    ],
    specs: [
      { label: 'Chip harorati', value: '0,015 K (-273,14 °C)' },
      { label: 'Kubitlar soni', value: '1 121 o‘ta o‘tkazuvchan' },
      { label: 'Ulanish kabellari', value: '2 000+ koaksial liniya' },
    ],
    pedestalPos: [-7.2, 0, -4.5],
    modelScale: 1,
    schematicId: 'quantum-cryostat',
  },
  {
    id: 'neural-optic-cube',
    accessionNumber: 'FM-04-OPT',
    departmentId: 'ai',
    title: 'Neyron Tarmoq Optik Kubi',
    subtitle: 'Elektronlar o‘rniga fotonlar bilan hisoblovchi AI yadrosi',
    eraOrYear: '2029 · Fotonik intellekt',
    origin: 'Optik Hisoblash Laboratoriyasi',
    description:
      'Kremniy mikrosxemalaridagi issiqlik va tezlik cheklovlarini yengib o‘tish uchun yaratilgan 3D optik neyron protsessor. Matritsa ko‘paytirish amallari lazer nurlarining interferensiyasi orqali yorug‘lik tezligida bajariladi.',
    facts: [
      'Fotonlar bir-biri bilan to‘qnashmagani uchun yuzlab ma’lumot oqimlari bitta kristall ichidan bir vaqtda o‘ta oladi.',
      'An’anaviy GPU chiplariga nisbatan energiya sarfini 50 baravargacha kamaytiradi va deyarli qizimaydi.',
      'Kubic panjara ichidagi 27 ta optik tugun real vaqtda trillionlab neyron vaznlarini qayta konfiguratsiya qiladi.',
    ],
    specs: [
      { label: 'Hisoblash tezligi', value: '100 PFLOPS (optik)' },
      { label: 'Kechikish vaqti', value: '< 10 pikosoniya' },
      { label: 'Tashuvchi muhit', value: 'Kremniy nitrid fotonikasi' },
    ],
    pedestalPos: [0, 0, -7.8],
    modelScale: 1,
    schematicId: 'neural-optic-cube',
  },
  {
    id: 'bio-hologram-deck',
    accessionNumber: 'FM-04-BIO',
    departmentId: 'ai',
    title: 'Golografik Bio-Interfeys Stansiyasi',
    subtitle: 'Real vaqtli genom va neyro-signallar vizualizatsiya moduli',
    eraOrYear: '2027 · Tibbiy AI diagnostika',
    origin: 'Raqamli Biotexnologiya Instituti',
    description:
      'Sun’iy intellekt yordamida DNK ketma-ketliklari, oqsil buklanishi va neyron impulslarini uch o‘lchamli gologramma shaklida proyeksiya qiluvchi ilmiy stansiya.',
    facts: [
      'Shaxsiy tibbiyotda bemorning to‘liq genom tahlilini 48 soatdan 15 daqiqagacha qisqartirishga yordam beradi.',
      'Lazerli fazaviy modulyator ko‘zoynaksiz ham havoda aniq hajmli 3D tasvir hosil qiladi.',
      'Oqsillarning uch o‘lchamli tuzilishini bashorat qilish orqali yangi dorilar yaratish muddatini yillardan oylarga tushiradi.',
    ],
    specs: [
      { label: 'Proyeksiya burchagi', value: '360° fazoviy maydon' },
      { label: 'Tahlil aniqligi', value: '99,98% genom mosligi' },
      { label: 'Optik manba', value: 'RGB mikro-lazer massivi' },
    ],
    pedestalPos: [7.2, 0, -4.5],
    modelScale: 1,
    schematicId: 'bio-hologram-deck',
  },

  // 05. QADIMGI IXTIROLAR VA ILMIY KASHFIYOTLAR
  {
    id: 'antikythera',
    accessionNumber: 'FM-05-ANT',
    departmentId: 'ancient',
    title: 'Antikitera Mexanizmi',
    subtitle: 'Dunyodagi ilk analog astronomik kompyuter (bronza tishli tizim)',
    eraOrYear: 'Mil. avv. ~150–100 yillar',
    origin: 'Qadimgi Yunoniston (Rodos / Egey dengizi)',
    description:
      '1901-yilda dengiz tubidan topilgan, 30 dan ortiq o‘zaro birikkan bronza tishli g‘ildiraklardan iborat noyob mexanik hisoblash qurilmasi. Quyosh va Oy tutilishlarini, sayyoralar harakatini hamda Olimpiya o‘yinlari davrini aniq bashorat qilgan.',
    facts: [
      'Mexanizmning murakkablik darajasi Yevropada faqat XIV asrdagi astronomik soatlardagina qayta takrorlangan.',
      'Oyning elliptik orbitasi tufayli tezligi o‘zgarishini hisobga oluvchi differensial epitsiklik uzatma tizimiga ega.',
      'Old panelidagi 365 kunlik Misr taqvimi halqasi kabisa yillarini hisobga olish uchun buriladigan qilib ishlangan.',
    ],
    specs: [
      { label: 'Materiali', value: 'Qalayli bronza' },
      { label: 'G‘ildiraklar soni', value: '30+ tishli shesternya' },
      { label: 'Topilgan joyi', value: 'Antikitera oroli yaqini' },
    ],
    pedestalPos: [-7.2, 0, -4.5],
    modelScale: 1,
    schematicId: 'antikythera',
  },
  {
    id: 'davinci-ornithopter',
    accessionNumber: 'FM-05-LEO',
    departmentId: 'ancient',
    title: 'Leonardo da Vinchi Ornitopteri',
    subtitle: 'Qush va ko‘rshapalak qanoti biomexanikasiga asoslangan uchish apparati',
    eraOrYear: '1488–1490 · Uyg‘onish davri',
    origin: 'Leonardo da Vinchi (Milan kodeksi)',
    description:
      'Buyuk musavvir va muhandis Leonardo da Vinchi tomonidan qushlarning parvozini uzoq yillar kuzatish natijasida loyihalashtirilgan mexanik uchish apparati. Yog‘och karkas, trossli bloklar va qanot qoqish richaglaridan iborat.',
    facts: [
      'Leonardo qanot tuzilishini loyihalashda ko‘rshapalak qanoti pardasi hamda qushlarning suyak bo‘g‘inlarini o‘rgangan.',
      'Inson mushak kuchi bunday og‘ir apparatni havoga ko‘tarishga yetmasligi keyinchalik aerodinamika fani orqali isbotlangan.',
      'Biroq undagi burilish mexanizmi va yengil karkas g‘oyalari zamonaviy aviatsiya muhandisligiga ilhom bergan.',
    ],
    specs: [
      { label: 'Karkas materiali', value: 'Qarag‘ay va yong‘oq yog‘ochi' },
      { label: 'Qanot qoplamasi', value: 'Moylashgan zig‘ir mato' },
      { label: 'Qanot qulochi', value: '10,4 metr (loyihada)' },
    ],
    pedestalPos: [0, 0, -7.8],
    modelScale: 1,
    schematicId: 'davinci-ornithopter',
  },
  {
    id: 'galileo-telescope',
    accessionNumber: 'FM-05-GAL',
    departmentId: 'ancient',
    title: 'Galiley Refraktor Teleskopi',
    subtitle: 'Ilmiy inqilobni boshlab bergan ilk astronomik optik truba',
    eraOrYear: '1609–1610 · Paduya',
    origin: 'Galileo Galiley',
    description:
      'Galileo Galiley tomonidan takomillashtirilgan va birinchi marta osmon jismlariga yo‘naltirilgan 20 karra kattalashtiruvchi optik teleskop. Aynan shu asbob yordamida Oy tog‘lari, Yupiterning 4 ta yo‘ldoshi va Venera fazalari kashf etilgan.',
    facts: [
      'Galiley linzalarni o‘zi silliqlagan va trubani 3 karralik kattalashtirishdan 20–30 karralik darajagacha kuchaytirgan.',
      '1610-yil yanvarida u Yupiter atrofida aylanayotgan 4 ta yo‘ldoshni (Galiley yo‘ldoshlari) ko‘rib, Yer koinot markazi emasligini isbotladi.',
      'Teleskop qavariq obyektiv va botiq okulyar linzalari kombinatsiyasidan iborat bo‘lib, tasvirni to‘g‘ri ko‘rsatgan.',
    ],
    specs: [
      { label: 'Kattalashtirish', value: '20× – 30× optik' },
      { label: 'Korpusi', value: 'Mis halqali yog‘och va charm' },
      { label: 'Uzunligi', value: '980 mm' },
    ],
    pedestalPos: [7.2, 0, -4.5],
    modelScale: 1,
    schematicId: 'galileo-telescope',
  },
];

export function getDepartmentById(id: DepartmentId): Department {
  return DEPARTMENTS.find((d) => d.id === id) ?? DEPARTMENTS[0];
}

export function getExhibitsByDepartment(id: DepartmentId): Exhibit[] {
  return EXHIBITS.filter((e) => e.departmentId === id);
}

export function getExhibitById(id: string): Exhibit | undefined {
  return EXHIBITS.find((e) => e.id === id);
}
