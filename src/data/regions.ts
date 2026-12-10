import type { Region, RegionSlug } from "@/types";

/**
 * Editorial content for the seven oblasts.
 * STATUS: draft editorial material. Every historical statement must be checked by an
 * editor against primary sources before publication (the UI shows this notice).
 */
export const regions: Region[] = [
  {
    slug: "chuy",
    name: { en: "Chüy Region", ru: "Чуйская область", ky: "Чүй облусу" },
    center: { en: "Administrative centre: Tokmok", ru: "Административный центр: Токмок" },
    accent: "#18B7B0",
    tagline: { en: "Silk Road ruins and alpine gorges next to the capital", ru: "Руины Шёлкового пути и альпийские ущелья рядом со столицей" },
    summary: {
      en: "The northern region that surrounds Bishkek. Within an hour of the capital you reach the glaciers of Ala-Archa, the Burana Tower and green gorges of the Kyrgyz Range.",
      ru: "Северная область, окружающая Бишкек. За час от столицы можно добраться до ледников Ала-Арчи, башни Бурана и зелёных ущелий Кыргызского хребта.",
    },
    history: {
      en: "The Chüy Valley was a corridor of the Silk Road. The settlements of Suyab (Ak-Beshim), Balasagun (Burana) and Navekat (Krasnaya Rechka) are part of the UNESCO World Heritage property “Silk Roads: the Routes Network of Chang'an-Tianshan Corridor” (2014). Balasagun was one of the capitals of the Karakhanid state.",
      ru: "Чуйская долина была коридором Великого шёлкового пути. Городища Суяб (Ак-Бешим), Баласагун (Бурана) и Невакет (Красная Речка) входят в объект Всемирного наследия ЮНЕСКО «Шёлковый путь: сеть маршрутов Чанъань-Тяньшаньского коридора» (2014). Баласагун был одной из столиц государства Караханидов.",
    },
    nameOrigin: {
      en: "Named after the Chüy River, which flows along the valley and forms part of the border with Kazakhstan.",
      ru: "Названа по реке Чу (Чүй), которая течёт по долине и частично образует границу с Казахстаном.",
    },
    geography: {
      en: "Northern Kyrgyzstan: the fertile Chüy Valley in the north and the Kyrgyz Ala-Too range in the south. Borders Kazakhstan, Talas, Jalal-Abad, Naryn and Issyk-Kul regions.",
      ru: "Север Кыргызстана: плодородная Чуйская долина на севере и Кыргызский Ала-Тоо на юге. Граничит с Казахстаном, Таласской, Джалал-Абадской, Нарынской и Иссык-Кульской областями.",
    },
    culture: {
      en: "A multi-ethnic region where Kyrgyz traditions meet those of Russian, Dungan, Uzbek and other communities. Dungan cuisine (ashlan-fu) in Karakol and Tokmok, kok-boru games on holidays.",
      ru: "Многонациональный регион, где кыргызские традиции соседствуют с культурой русских, дунган, узбеков и других народов. Дунганская кухня, игры кок-бору по праздникам.",
    },
    people: [
      { name: { en: "Yusuf Balasaguni", ru: "Юсуф Баласагуни" }, note: { en: "11th-century poet, author of “Kutadgu Bilig”, associated with Balasagun.", ru: "Поэт XI века, автор «Кутадгу билиг», связан с Баласагуном." } },
    ],
    towns: [
      { en: "Tokmok", ru: "Токмок" }, { en: "Kant", ru: "Кант" }, { en: "Kemin", ru: "Кемин" }, { en: "Kara-Balta", ru: "Кара-Балта" }, { en: "Chong-Kemin village", ru: "село Чон-Кемин" },
    ],
    museums: [
      { name: { en: "Burana Tower open-air museum", ru: "Музей под открытым небом «Бурана»" }, note: { en: "Minaret, balbal stone figures and a small exhibition hall.", ru: "Минарет, каменные балбалы и небольшой выставочный зал." } },
    ],
    excursions: [
      { en: "Day trip: Bishkek → Burana Tower → Konorchek canyons", ru: "Однодневная поездка: Бишкек → Бурана → каньоны Конорчек" },
      { en: "Hike to Ak-Sai glacier viewpoint in Ala-Archa", ru: "Поход к смотровой ледника Ак-Сай в Ала-Арче" },
      { en: "Horse riding in Chong-Kemin valley", ru: "Конные прогулки в долине Чон-Кемин" },
    ],
    seasonal: {
      spring: { en: "Blooming apricots in the valley, waterfalls of Kegeti at full flow.", ru: "Цветение абрикосов в долине, водопады Кегети в полную силу." },
      summer: { en: "Alpine hikes in Ala-Archa, cool gorges as an escape from Bishkek heat.", ru: "Альпийские походы в Ала-Арче, прохладные ущелья вместо жары Бишкека." },
      autumn: { en: "Golden birch and poplar groves in the gorges.", ru: "Золотые берёзы и тополя в ущельях." },
      winter: { en: "Ski slopes close to Bishkek, winter walks in Ala-Archa.", ru: "Горнолыжные базы рядом с Бишкеком, зимние прогулки в Ала-Арче." },
    },
    bounds: [[41.9, 72.8], [43.3, 76.9]],
    cover: { wiki: [{ lang: "en", title: "Ala Archa National Park" }, { lang: "ru", title: "Ала-Арча (национальный парк)" }], alt: "Ala-Archa gorge" },
    gallery: [
      { wiki: [{ lang: "en", title: "Burana Tower" }], alt: "Burana Tower" },
      { wiki: [{ lang: "en", title: "Chong-Kemin National Park" }, { lang: "ru", title: "Чон-Кемин (национальный парк)" }], alt: "Chong-Kemin" },
      { wiki: [{ lang: "en", title: "Bishkek" }], alt: "Bishkek" },
    ],
  },
  {
    slug: "issyk-kul",
    name: { en: "Issyk-Kul Region", ru: "Иссык-Кульская область", ky: "Ысык-Көл облусу" },
    center: { en: "Administrative centre: Karakol", ru: "Административный центр: Каракол" },
    accent: "#2A8FC9",
    tagline: { en: "The “warm lake” ringed by the Tian Shan", ru: "«Тёплое озеро» в кольце Тянь-Шаня" },
    summary: {
      en: "Kyrgyzstan's most visited region: beaches on the north shore, wild gorges on the south shore, and Karakol as the base for treks and skiing.",
      ru: "Самая посещаемая область страны: пляжи северного берега, дикие ущелья южного берега и Каракол — база для треккинга и горных лыж.",
    },
    history: {
      en: "The shores of Issyk-Kul hold petroglyphs (open-air gallery at Cholpon-Ata) and Saka burial mounds. In the 19th century the explorer Nikolai Przhevalsky died in Karakol (1888); the town carried the name Przhevalsk for several decades of the 20th century.",
      ru: "На берегах Иссык-Куля сохранились петроглифы (музей под открытым небом в Чолпон-Ате) и сакские курганы. В 1888 году в Караколе умер исследователь Николай Пржевальский; в XX веке город несколько десятилетий назывался Пржевальском.",
    },
    nameOrigin: {
      en: "From Kyrgyz “ysyk köl” — “warm (hot) lake”: the slightly saline lake does not freeze in winter.",
      ru: "От кыргызского «ысык көл» — «тёплое (горячее) озеро»: слабосолёное озеро не замерзает зимой.",
    },
    geography: {
      en: "A closed basin between the Kungey Ala-Too (north) and Teskey Ala-Too (south). Issyk-Kul is one of the largest mountain lakes in the world, at about 1,600 m above sea level.",
      ru: "Замкнутая котловина между хребтами Кюнгёй Ала-Тоо (север) и Терскей Ала-Тоо (юг). Иссык-Куль — одно из крупнейших горных озёр мира, около 1600 м над уровнем моря.",
    },
    culture: {
      en: "Home of the World Nomad Games venues, eagle hunters (berkutchi) demonstrations, Dungan ashlan-fu in Karakol and the wooden Holy Trinity Cathedral.",
      ru: "Здесь проходили Всемирные игры кочевников, показывают охоту с беркутом, в Караколе — дунганский ашлянфу и деревянный Свято-Троицкий собор.",
    },
    people: [
      { name: { en: "Nikolai Przhevalsky", ru: "Николай Пржевальский" }, note: { en: "Explorer of Central Asia; memorial complex near Karakol.", ru: "Исследователь Центральной Азии; мемориальный комплекс у Каракола." } },
      { name: { en: "Kasym Tynystanov", ru: "Касым Тыныстанов" }, note: { en: "Scholar and poet, a founder of Kyrgyz written literary language.", ru: "Учёный и поэт, один из основоположников кыргызского литературного языка." } },
    ],
    towns: [{ en: "Karakol", ru: "Каракол" }, { en: "Cholpon-Ata", ru: "Чолпон-Ата" }, { en: "Balykchy", ru: "Балыкчы" }, { en: "Bokonbaevo", ru: "Боконбаево" }, { en: "Tamga", ru: "Тамга" }],
    museums: [
      { name: { en: "Przhevalsky Memorial Museum", ru: "Мемориальный музей Пржевальского" }, note: { en: "Near Karakol, by the explorer's grave.", ru: "Рядом с Караколом, у могилы исследователя." } },
      { name: { en: "Cholpon-Ata petroglyphs", ru: "Петроглифы Чолпон-Аты" }, note: { en: "Open-air field of rock carvings above the town.", ru: "Поле наскальных рисунков под открытым небом над городом." } },
    ],
    excursions: [
      { en: "3 days around the lake: Cholpon-Ata → Karakol → Jeti-Oguz → Skazka", ru: "3 дня вокруг озера: Чолпон-Ата → Каракол → Джети-Огуз → Сказка" },
      { en: "Trek Karakol → Altyn-Arashan hot springs", ru: "Треккинг Каракол → горячие источники Алтын-Арашан" },
      { en: "Eagle hunting demonstration near Bokonbaevo", ru: "Показ охоты с беркутом у Боконбаево" },
    ],
    seasonal: {
      spring: { en: "Apricot blossom in Karakol, quiet shores.", ru: "Цветение абрикосов в Караколе, тихие берега." },
      summer: { en: "Beach season (July–August), yurt camps, treks.", ru: "Пляжный сезон (июль–август), юрточные лагеря, треккинг." },
      autumn: { en: "Golden larch-free spruce gorges, harvest of apples and sea buckthorn.", ru: "Золотые ущелья, урожай яблок и облепихи." },
      winter: { en: "Skiing at Karakol ski base, hot springs.", ru: "Горные лыжи на базе Каракол, горячие источники." },
    },
    bounds: [[41.3, 76.0], [43.0, 80.3]],
    cover: { wiki: [{ lang: "en", title: "Issyk-Kul" }], alt: "Lake Issyk-Kul" },
    gallery: [
      { wiki: [{ lang: "en", title: "Jeti-Ögüz Rocks" }, { lang: "ru", title: "Джеты-Огуз (скалы)" }], alt: "Jeti-Oguz rocks" },
      { wiki: [{ lang: "en", title: "Karakol" }], alt: "Karakol" },
      { wiki: [{ lang: "en", title: "Altyn-Arashan" }, { lang: "ru", title: "Алтын-Арашан" }], alt: "Altyn-Arashan" },
    ],
  },
  {
    slug: "naryn",
    name: { en: "Naryn Region", ru: "Нарынская область", ky: "Нарын облусу" },
    center: { en: "Administrative centre: Naryn", ru: "Административный центр: Нарын" },
    accent: "#5B8C51",
    tagline: { en: "High pastures, yurts and the caravanserai of Tash-Rabat", ru: "Высокогорные пастбища, юрты и караван-сарай Таш-Рабат" },
    summary: {
      en: "The highest and least populated region, where nomadic life on summer pastures (jailoo) is still everyday reality. Son-Kul lake and Tash-Rabat are the classic destinations.",
      ru: "Самая высокогорная и малонаселённая область, где кочевая жизнь на летних пастбищах (жайлоо) — повседневность. Классические направления — Сон-Куль и Таш-Рабат.",
    },
    history: {
      en: "Naryn lies on the historical route from the Chüy Valley to Kashgar via the Torugart pass. Tash-Rabat is a stone caravanserai; its dating (often given as the 15th century) is debated by researchers.",
      ru: "Нарын лежит на историческом пути из Чуйской долины в Кашгар через перевал Торугарт. Таш-Рабат — каменный караван-сарай; его датировка (часто называют XV век) обсуждается исследователями.",
    },
    nameOrigin: {
      en: "Named after the Naryn River, one of the main sources of the Syr Darya.",
      ru: "Названа по реке Нарын — одной из главных составляющих Сырдарьи.",
    },
    geography: {
      en: "Inner Tian Shan: high valleys and plateaus, most of the territory above 2,000 m. Borders China in the south-east.",
      ru: "Внутренний Тянь-Шань: высокие долины и плато, большая часть территории выше 2000 м. На юго-востоке граничит с Китаем.",
    },
    culture: {
      en: "Felt crafts (shyrdak, ala-kiyiz), horse games, kumis season in summer, yurt hospitality on the jailoo.",
      ru: "Войлочные ремёсла (шырдак, ала-кийиз), конные игры, сезон кымыза летом, гостеприимство в юртах на жайлоо.",
    },
    people: [],
    towns: [{ en: "Naryn", ru: "Нарын" }, { en: "At-Bashy", ru: "Ат-Башы" }, { en: "Kochkor", ru: "Кочкор" }, { en: "Chaek", ru: "Чаек" }],
    museums: [
      { name: { en: "Naryn regional museum of local lore", ru: "Нарынский областной краеведческий музей" }, note: { en: "Exhibits on nomadic life — check opening hours locally.", ru: "Экспозиции о кочевом быте — режим работы уточняйте на месте." } },
    ],
    excursions: [
      { en: "Kochkor felt workshops → Son-Kul overnight in a yurt", ru: "Войлочные мастерские Кочкора → ночь в юрте на Сон-Куле" },
      { en: "Naryn → Tash-Rabat → Chatyr-Kul viewpoint (border permit zone)", ru: "Нарын → Таш-Рабат → смотровая на Чатыр-Куль (пограничная зона, нужен пропуск)" },
    ],
    seasonal: {
      summer: { en: "Main season: June–September for Son-Kul and Tash-Rabat yurt camps.", ru: "Основной сезон: июнь–сентябрь для юрточных лагерей Сон-Куля и Таш-Рабата." },
      autumn: { en: "Herders move down from the pastures; early snow possible in September.", ru: "Скот спускается с пастбищ; ранний снег возможен уже в сентябре." },
      winter: { en: "Very cold; most yurt camps closed. Roads require checks.", ru: "Очень холодно; большинство юрточных лагерей закрыты. Дороги нужно проверять." },
    },
    bounds: [[40.2, 73.6], [42.3, 78.4]],
    cover: { wiki: [{ lang: "en", title: "Song Kol" }, { lang: "ru", title: "Сонкёль" }], alt: "Son-Kul lake" },
    gallery: [
      { wiki: [{ lang: "en", title: "Tash Rabat" }], alt: "Tash-Rabat" },
      { wiki: [{ lang: "en", title: "Naryn" }], alt: "Naryn town" },
      { wiki: [{ lang: "en", title: "Kel-Suu" }, { lang: "ru", title: "Кёль-Суу" }], alt: "Kel-Suu" },
    ],
  },
  {
    slug: "talas",
    name: { en: "Talas Region", ru: "Таласская область", ky: "Талас облусу" },
    center: { en: "Administrative centre: Talas", ru: "Административный центр: Талас" },
    accent: "#C9853A",
    tagline: { en: "The land of the Manas epic", ru: "Земля эпоса «Манас»" },
    summary: {
      en: "A quiet valley in the north-west, closely associated with the epic hero Manas. The Manas Ordo complex and Besh-Tash National Park are its main attractions.",
      ru: "Тихая долина на северо-западе, тесно связанная с эпическим героем Манасом. Главные достопримечательности — комплекс Манас Ордо и национальный парк Беш-Таш.",
    },
    history: {
      en: "The Talas valley gave its name to the Battle of Talas (751) between the Abbasid Caliphate and Tang China; the exact battlefield location is still debated. The Manas Ordo complex includes the Gumbez mausoleum, traditionally linked to Manas; an inscription on it refers to a woman named Kenizek.",
      ru: "Долина Таласа дала название Таласской битве (751) между Аббасидским халифатом и Танской империей; точное место сражения обсуждается. Комплекс Манас Ордо включает мавзолей Гумбез, который по традиции связывают с Манасом; надпись на нём упоминает женщину по имени Кенизек.",
    },
    nameOrigin: {
      en: "Named after the Talas River. The etymology of the river name is not firmly established — editorial check required.",
      ru: "Названа по реке Талас. Этимология названия реки окончательно не установлена — требуется редакционная проверка.",
    },
    geography: {
      en: "The Talas valley between the Kyrgyz Ala-Too and Talas Ala-Too ranges; borders Kazakhstan in the north and west.",
      ru: "Таласская долина между Кыргызским Ала-Тоо и Таласским Ала-Тоо; на севере и западе граничит с Казахстаном.",
    },
    culture: {
      en: "Manaschi storytellers, the Manas festivals, bean fields of the valley and village hospitality.",
      ru: "Сказители-манасчи, праздники «Манаса», фасолевые поля долины и сельское гостеприимство.",
    },
    people: [
      { name: { en: "Chingiz Aitmatov", ru: "Чингиз Айтматов" }, note: { en: "Writer, born in Sheker village, Talas Region (1928).", ru: "Писатель, родился в селе Шекер Таласской области (1928)." } },
      { name: { en: "Manas (epic hero)", ru: "Манас (эпический герой)" }, note: { en: "Legendary hero of the Kyrgyz epic — a literary figure, not a documented historical person.", ru: "Легендарный герой кыргызского эпоса — литературный образ, а не документально подтверждённое лицо." } },
    ],
    towns: [{ en: "Talas", ru: "Талас" }, { en: "Kyzyl-Adyr", ru: "Кызыл-Адыр" }, { en: "Sheker", ru: "Шекер" }, { en: "Pokrovka (Manas district)", ru: "Покровка (Манасский район)" }],
    museums: [
      { name: { en: "Manas Ordo museum", ru: "Музей Манас Ордо" }, note: { en: "Part of the historical-cultural complex near Talas.", ru: "Часть историко-культурного комплекса у Таласа." } },
      { name: { en: "Aitmatov memorial sites in Sheker", ru: "Памятные места Айтматова в Шекере" }, note: { en: "Details to be verified before publication.", ru: "Сведения требуют проверки перед публикацией." } },
    ],
    excursions: [
      { en: "Manas Ordo with a manaschi performance (on request)", ru: "Манас Ордо и выступление манасчи (по запросу)" },
      { en: "Hike in Besh-Tash gorge to the lake", ru: "Поход по ущелью Беш-Таш к озеру" },
    ],
    seasonal: {
      spring: { en: "Green valley, tulips on the foothills.", ru: "Зелёная долина, тюльпаны на предгорьях." },
      summer: { en: "Besh-Tash hikes and picnics.", ru: "Походы и пикники в Беш-Таше." },
      autumn: { en: "Harvest season in the valley.", ru: "Сезон урожая в долине." },
    },
    bounds: [[41.9, 70.9], [42.9, 73.6]],
    cover: { wiki: [{ lang: "en", title: "Manas Ordo" }, { lang: "ru", title: "Манас Ордо" }, { lang: "en", title: "Talas Region" }], alt: "Manas Ordo" },
    gallery: [
      { wiki: [{ lang: "en", title: "Talas, Kyrgyzstan" }], alt: "Talas" },
      { wiki: [{ lang: "en", title: "Besh-Tash National Park" }, { lang: "ru", title: "Беш-Таш (национальный парк)" }], alt: "Besh-Tash" },
    ],
  },
  {
    slug: "jalal-abad",
    name: { en: "Jalal-Abad Region", ru: "Джалал-Абадская область", ky: "Жалал-Абад облусу" },
    center: { en: "Administrative centre: Jalal-Abad", ru: "Административный центр: Джалал-Абад" },
    accent: "#3F8F5A",
    tagline: { en: "Walnut forests and turquoise mountain lakes", ru: "Ореховые леса и бирюзовые горные озёра" },
    summary: {
      en: "Home to some of the world's largest wild walnut forests around Arslanbob and Kyzyl-Unkur, the Sary-Chelek biosphere reserve and the Toktogul reservoir.",
      ru: "Здесь одни из крупнейших в мире диких ореховых лесов (Арсланбоб, Кызыл-Ункур), биосферный заповедник Сары-Челек и Токтогульское водохранилище.",
    },
    history: {
      en: "The region lies on the northern edge of the Fergana Valley, an ancient agricultural area. Arslanbob is associated with legends about walnut forests; such stories are folklore, not historical record.",
      ru: "Область лежит на северной окраине Ферганской долины — древнего земледельческого района. С Арсланбобом связаны легенды о происхождении ореховых лесов; это фольклор, а не исторический факт.",
    },
    nameOrigin: {
      en: "Traditionally linked to the name of Jalal ad-Din and the healing springs of the town; this version needs editorial verification.",
      ru: "Традиционно связывают с именем Джалал-ад-дина и целебными источниками города; версия требует редакционной проверки.",
    },
    geography: {
      en: "From the Fergana Valley lowlands up to the Chatkal and Fergana ranges; the Naryn River and Toktogul reservoir cross the region.",
      ru: "От низменностей Ферганской долины до Чаткальского и Ферганского хребтов; область пересекает река Нарын и Токтогульское водохранилище.",
    },
    culture: {
      en: "Southern Kyrgyz and Uzbek traditions, walnut and fruit harvests, community-based tourism in Arslanbob.",
      ru: "Южнокыргызские и узбекские традиции, сбор орехов и фруктов, общинный туризм в Арсланбобе.",
    },
    people: [
      { name: { en: "Toktogul Satylganov", ru: "Токтогул Сатылганов" }, note: { en: "Akyn (poet-singer) of the late 19th–early 20th century; the town and district Toktogul bear his name.", ru: "Акын конца XIX – начала XX века; его имя носят город и район Токтогул." } },
    ],
    towns: [{ en: "Jalal-Abad", ru: "Джалал-Абад" }, { en: "Arslanbob", ru: "Арсланбоб" }, { en: "Kerben", ru: "Кербен" }, { en: "Toktogul", ru: "Токтогул" }, { en: "Kara-Kul", ru: "Кара-Куль" }],
    museums: [
      { name: { en: "Toktogul memorial museum", ru: "Мемориальный музей Токтогула" }, note: { en: "In Toktogul district — check details locally.", ru: "В Токтогульском районе — сведения уточняйте на месте." } },
    ],
    excursions: [
      { en: "Arslanbob: big and small waterfalls, walnut forest walk", ru: "Арсланбоб: большой и малый водопады, прогулка по ореховому лесу" },
      { en: "Sary-Chelek lake by the reserve trail", ru: "Озеро Сары-Челек по тропе заповедника" },
    ],
    seasonal: {
      spring: { en: "Blossoming orchards in the valley.", ru: "Цветущие сады в долине." },
      summer: { en: "Sary-Chelek swimming season is short; mountain lakes are cold.", ru: "Купальный сезон на Сары-Челеке короткий; горные озёра холодные." },
      autumn: { en: "Walnut harvest in Arslanbob (usually September–October).", ru: "Сбор орехов в Арсланбобе (обычно сентябрь–октябрь)." },
    },
    bounds: [[40.6, 70.2], [42.3, 74.0]],
    cover: { wiki: [{ lang: "en", title: "Sary-Chelek" }, { lang: "en", title: "Sary-Chelek Lake" }, { lang: "ru", title: "Сары-Челек (озеро)" }], alt: "Sary-Chelek lake" },
    gallery: [
      { wiki: [{ lang: "en", title: "Arslanbob" }], alt: "Arslanbob" },
      { wiki: [{ lang: "en", title: "Toktogul Reservoir" }], alt: "Toktogul reservoir" },
      { wiki: [{ lang: "en", title: "Jalal-Abad" }], alt: "Jalal-Abad" },
    ],
  },
  {
    slug: "osh",
    name: { en: "Osh Region", ru: "Ошская область", ky: "Ош облусу" },
    center: { en: "Administrative centre: Osh", ru: "Административный центр: Ош" },
    accent: "#B5533C",
    tagline: { en: "Sacred mountain, ancient bazaar and the Pamir gateway", ru: "Священная гора, древний базар и ворота Памира" },
    summary: {
      en: "From the city of Osh with Sulaiman-Too (UNESCO) to the Alay Valley under Lenin Peak — the south combines history, food culture and high mountains.",
      ru: "От Оша с горой Сулайман-Тоо (ЮНЕСКО) до Алайской долины под пиком Ленина — юг сочетает историю, гастрономию и высокие горы.",
    },
    history: {
      en: "Osh is one of the oldest cities of Central Asia. Sulaiman-Too Sacred Mountain was inscribed on the UNESCO World Heritage List in 2009. Uzgen holds an 11th–12th-century Karakhanid minaret and mausoleums.",
      ru: "Ош — один из древнейших городов Центральной Азии. Священная гора Сулайман-Тоо внесена в список Всемирного наследия ЮНЕСКО в 2009 году. В Узгене сохранились минарет и мавзолеи Караханидов XI–XII веков.",
    },
    nameOrigin: {
      en: "Several legends explain the name “Osh”; none is confirmed — editorial verification required.",
      ru: "Название «Ош» объясняют несколько легенд; ни одна не подтверждена — требуется редакционная проверка.",
    },
    geography: {
      en: "Eastern Fergana Valley, the Alay and Trans-Alay ranges; the Alay Valley borders Tajikistan, and the Irkeshtam pass leads to China.",
      ru: "Восток Ферганской долины, Алайский и Заалайский хребты; Алайская долина граничит с Таджикистаном, перевал Иркештам ведёт в Китай.",
    },
    culture: {
      en: "Jayma bazaar, Osh plov and samsa from tandyr ovens, Uzbek and Kyrgyz craft traditions, pilgrimage to Sulaiman-Too.",
      ru: "Базар Жайма, ошский плов и самса из тандыра, узбекские и кыргызские ремёсла, паломничество на Сулайман-Тоо.",
    },
    people: [
      { name: { en: "Kurmanjan Datka", ru: "Курманжан Датка" }, note: { en: "19th-century stateswoman of the Alay, known as the “Queen of the Alay”.", ru: "Государственный деятель XIX века, известная как «Алайская царица»." } },
    ],
    towns: [{ en: "Osh (city)", ru: "Ош (город)" }, { en: "Uzgen", ru: "Узген" }, { en: "Gulcha", ru: "Гульча" }, { en: "Sary-Tash", ru: "Сары-Таш" }, { en: "Nookat", ru: "Ноокат" }],
    museums: [
      { name: { en: "Sulaiman-Too museum (inside the mountain cave)", ru: "Музей Сулайман-Тоо (в пещере горы)" }, note: { en: "Historical and ethnographic exhibition.", ru: "Историко-этнографическая экспозиция." } },
      { name: { en: "Uzgen architectural complex", ru: "Узгенский архитектурный комплекс" }, note: { en: "Minaret and three mausoleums.", ru: "Минарет и три мавзолея." } },
    ],
    excursions: [
      { en: "Osh city walk: Sulaiman-Too → Jayma bazaar", ru: "Прогулка по Ошу: Сулайман-Тоо → базар Жайма" },
      { en: "Osh → Uzgen minaret day trip", ru: "Однодневка Ош → минарет Узгена" },
      { en: "Alay Valley and Tulpar-Kul lake (summer)", ru: "Алайская долина и озеро Тулпар-Куль (летом)" },
    ],
    seasonal: {
      spring: { en: "Warm early spring in the city; Nowruz celebrations.", ru: "Ранняя тёплая весна в городе; празднование Нооруза." },
      summer: { en: "Alay Valley and Lenin Peak base camp season.", ru: "Сезон Алайской долины и базового лагеря пика Ленина." },
      autumn: { en: "Fruit markets; Abshir-Ata waterfall with fewer crowds.", ru: "Фруктовые рынки; водопад Абшир-Ата без толп." },
    },
    bounds: [[39.2, 72.0], [41.2, 75.0]],
    cover: { wiki: [{ lang: "en", title: "Sulayman Mountain" }, { lang: "ru", title: "Сулейман-Тоо" }], alt: "Sulaiman-Too" },
    gallery: [
      { wiki: [{ lang: "en", title: "Uzgen" }], alt: "Uzgen" },
      { wiki: [{ lang: "en", title: "Osh" }], alt: "Osh city" },
      { wiki: [{ lang: "en", title: "Lenin Peak" }], alt: "Lenin Peak" },
    ],
  },
  {
    slug: "batken",
    name: { en: "Batken Region", ru: "Баткенская область", ky: "Баткен облусу" },
    center: { en: "Administrative centre: Batken", ru: "Административный центр: Баткен" },
    accent: "#A2577E",
    tagline: { en: "Granite walls and the rare Aigul flower", ru: "Гранитные стены и редкий цветок айгуль" },
    summary: {
      en: "The south-western region: big-wall climbing in the Karavshin and Ak-Suu valleys, and the Aigul flower blooming on Aigul-Tash in spring.",
      ru: "Юго-западная область: скалолазание на «большие стены» в Каравшине и Ак-Суу и цветение айгуля на горе Айгуль-Таш весной.",
    },
    history: {
      en: "Batken Region was formed in 1999 from the western part of Osh Region. The area is part of the historic Fergana Valley.",
      ru: "Баткенская область образована в 1999 году из западной части Ошской области. Территория относится к исторической Ферганской долине.",
    },
    nameOrigin: {
      en: "The origin of the name “Batken” is not established — editorial verification required.",
      ru: "Происхождение названия «Баткен» не установлено — требуется редакционная проверка.",
    },
    geography: {
      en: "Southern rim of the Fergana Valley and the Turkestan and Alay ranges; borders Tajikistan and Uzbekistan, with enclaves.",
      ru: "Южная окраина Ферганской долины, Туркестанский и Алайский хребты; граничит с Таджикистаном и Узбекистаном, есть анклавы.",
    },
    culture: {
      en: "Apricot gardens, the Aigul flower festival in spring, mountain villages of the Leilek district.",
      ru: "Абрикосовые сады, весенний фестиваль цветка айгуль, горные сёла Лейлекского района.",
    },
    people: [],
    towns: [{ en: "Batken", ru: "Баткен" }, { en: "Isfana", ru: "Исфана" }, { en: "Kyzyl-Kiya", ru: "Кызыл-Кия" }, { en: "Sulukta", ru: "Сулюкта" }],
    museums: [
      { name: { en: "Batken regional museum", ru: "Баткенский областной музей" }, note: { en: "Information not available — verify before publication.", ru: "Информация недоступна — проверить перед публикацией." } },
    ],
    excursions: [
      { en: "Aigul-Tash during flowering (late March–April, varies)", ru: "Айгуль-Таш во время цветения (конец марта–апрель, по погоде)" },
      { en: "Expedition to Karavshin gorge (experienced climbers, permits)", ru: "Экспедиция в Каравшинское ущелье (опытные альпинисты, разрешения)" },
    ],
    seasonal: {
      spring: { en: "Aigul flowering — the signature event of the region.", ru: "Цветение айгуля — главное событие области." },
      summer: { en: "Climbing season in Karavshin; check border-zone permits.", ru: "Сезон скалолазания в Каравшине; проверьте пропуска в погранзону." },
    },
    bounds: [[39.4, 69.2], [40.4, 72.4]],
    cover: { wiki: [{ lang: "en", title: "Batken" }, { lang: "en", title: "Batken Region" }], alt: "Batken" },
    gallery: [
      { wiki: [{ lang: "en", title: "Fritillaria eduardii" }], alt: "Aigul flower" },
      { wiki: [{ lang: "en", title: "Isfana" }], alt: "Isfana" },
    ],
  },
];

export const regionSlugs = regions.map((r) => r.slug) as RegionSlug[];

export function getRegion(slug: string) {
  return regions.find((r) => r.slug === slug);
}

/** Cities shown as separate urban destinations (not oblasts). */
export const cityDestinations = ["bishkek", "osh-city"] as const;
