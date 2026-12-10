import type { Business, BusinessType, LocalizedText, Price, PriceType, RegionSlug, Season } from "@/types";

/**
 * DEMO DATA. All businesses below are fictional placeholders created for the prototype.
 * Names, prices and ratings are NOT real commercial offers. Phone numbers and street
 * addresses are intentionally omitted ("Information not available").
 */
type Row = [
  id: string, name: string, type: BusinessType, region: RegionSlug, city: LocalizedText,
  coords: [number, number], priceFrom: number, priceTo: number, rating: number, reviews: number,
  popularity: number, updatedAt: string, family: boolean, accessible: boolean, seasons: Season[],
  near: string[], desc: LocalizedText, photoTitle: string,
];

const ALL: Season[] = ["spring", "summer", "autumn", "winter"];
const SUMMER: Season[] = ["summer"];
const WARM: Season[] = ["spring", "summer", "autumn"];

const C = {
  bishkek: { en: "Bishkek", ru: "Бишкек" }, tokmok: { en: "Tokmok", ru: "Токмок" }, alaArcha: { en: "Ala-Archa gorge", ru: "Ущелье Ала-Арча" },
  chongKemin: { en: "Chong-Kemin", ru: "Чон-Кемин" }, karakol: { en: "Karakol", ru: "Каракол" }, cholponAta: { en: "Cholpon-Ata", ru: "Чолпон-Ата" },
  bokonbaevo: { en: "Bokonbaevo", ru: "Боконбаево" }, jetiOguz: { en: "Jeti-Oguz", ru: "Джети-Огуз" }, tamga: { en: "Tamga", ru: "Тамга" },
  naryn: { en: "Naryn", ru: "Нарын" }, kochkor: { en: "Kochkor", ru: "Кочкор" }, sonKul: { en: "Son-Kul shore", ru: "Берег Сон-Куля" },
  tashRabat: { en: "Tash-Rabat valley", ru: "Долина Таш-Рабат" }, talas: { en: "Talas", ru: "Талас" }, jalalAbad: { en: "Jalal-Abad", ru: "Джалал-Абад" },
  arslanbob: { en: "Arslanbob", ru: "Арсланбоб" }, sarychelek: { en: "Arkyt (Sary-Chelek)", ru: "Аркыт (Сары-Челек)" }, osh: { en: "Osh", ru: "Ош" },
  uzgen: { en: "Uzgen", ru: "Узген" }, sarytash: { en: "Sary-Tash", ru: "Сары-Таш" }, batken: { en: "Batken", ru: "Баткен" },
};

const rows: Row[] = [
  ["b-bishkek-silkroad-hotel", "Silk Road Boulevard Hotel", "hotel", "chuy", C.bishkek, [42.8760, 74.6050], 4800, 9500, 4.5, 214, 92, "2026-11-20", true, true, ALL, ["bishkek"], { en: "Business hotel near the central squares, airport transfer on request.", ru: "Бизнес-отель рядом с центральными площадями, трансфер из аэропорта по запросу." }, "Bishkek"],
  ["b-bishkek-nomad-hostel", "Nomad Backpackers Hostel", "hostel", "chuy", C.bishkek, [42.8700, 74.5900], 900, 2200, 4.6, 388, 88, "2026-10-02", false, false, ALL, ["bishkek"], { en: "Dorms and private rooms, shared kitchen, trip desk for Ala-Archa and Issyk-Kul.", ru: "Общие и отдельные номера, кухня, стойка экскурсий в Ала-Арчу и на Иссык-Куль." }, "Bishkek"],
  ["b-bishkek-oimo-guest", "Oimo Courtyard Guest House", "guesthouse", "chuy", C.bishkek, [42.8650, 74.6200], 2500, 4200, 4.7, 96, 61, "2026-08-14", true, false, ALL, ["bishkek"], { en: "Family-run house with an orchard courtyard and homemade breakfast.", ru: "Семейный гостевой дом с садом во дворе и домашним завтраком." }, "Bishkek"],
  ["b-bishkek-tunduk-rest", "Tunduk Kitchen", "restaurant", "chuy", C.bishkek, [42.8790, 74.6100], 700, 1800, 4.6, 512, 95, "2026-11-28", true, true, ALL, ["bishkek"], { en: "Kyrgyz and Central Asian dishes: beshbarmak, kuurdak, lagman, plov.", ru: "Кыргызская и центральноазиатская кухня: бешбармак, куурдак, лагман, плов." }, "Kyrgyz cuisine"],
  ["b-bishkek-chaikhana", "Ala-Too Tea House", "cafe", "chuy", C.bishkek, [42.8740, 74.6000], 350, 900, 4.3, 167, 70, "2026-06-30", true, true, ALL, ["bishkek"], { en: "Samsa, tea and boorsok in a calm café near the park.", ru: "Самса, чай и боорсоки в спокойном кафе у парка." }, "Samsa"],
  ["b-alaarcha-lodge", "Archa Mountain Lodge", "recreation", "chuy", C.alaArcha, [42.6000, 74.4900], 3500, 7000, 4.4, 141, 74, "2026-09-12", true, false, ALL, ["ala-archa"], { en: "Cabins at the mouth of the gorge, sauna and trail briefings.", ru: "Домики у входа в ущелье, сауна и инструктаж по тропам." }, "Ala Archa National Park"],
  ["b-burana-yurts", "Balasagun Yurt Stay", "yurt-camp", "chuy", C.tokmok, [42.7400, 75.2600], 1800, 3000, 4.2, 58, 40, "2026-07-01", true, false, WARM, ["burana-tower"], { en: "Yurts beside the Burana fields, felt-making demos for groups.", ru: "Юрты рядом с полями Бураны, мастер-классы по войлоку для групп." }, "Yurt"],
  ["b-chongkemin-guest", "Kemin Valley Homestay", "guesthouse", "chuy", C.chongKemin, [42.7900, 76.1800], 2000, 3500, 4.8, 77, 52, "2026-05-18", true, false, WARM, ["chong-kemin"], { en: "Village homestay with horse trips into the national park.", ru: "Сельский гостевой дом с конными поездками в нацпарк." }, "Chong-Kemin National Park"],
  ["b-bishkek-tours", "Tian Shan Trails Co.", "tour-company", "chuy", C.bishkek, [42.8720, 74.5950], 4500, 60000, 4.7, 203, 81, "2026-11-10", true, false, ALL, ["ala-archa", "son-kul", "issyk-kul-lake"], { en: "Small-group tours: day hikes, Son-Kul jeep trips, multi-day treks.", ru: "Туры в мини-группах: однодневные походы, джип-туры на Сон-Куль, многодневный треккинг." }, "Tian Shan"],

  ["b-karakol-guesthouse", "Spruce & Snow Guest House", "guesthouse", "issyk-kul", C.karakol, [42.4950, 78.3950], 1800, 3600, 4.8, 296, 90, "2026-11-02", true, false, ALL, ["karakol", "karakol-ski", "altyn-arashan"], { en: "Cosy rooms, ski storage and trek planning maps in Karakol.", ru: "Уютные номера, лыжехранилище и карты треккингов в Караколе." }, "Karakol"],
  ["b-karakol-hostel", "Teskey Hikers Hostel", "hostel", "issyk-kul", C.karakol, [42.4900, 78.3900], 700, 1600, 4.7, 431, 93, "2026-10-21", false, false, ALL, ["karakol", "altyn-arashan"], { en: "The budget base for Altyn-Arashan and Ala-Kul treks; gear rental.", ru: "Бюджетная база для треккингов на Алтын-Арашан и Ала-Куль; прокат снаряжения." }, "Karakol"],
  ["b-karakol-hotel", "Przhevalsk Garden Hotel", "hotel", "issyk-kul", C.karakol, [42.4880, 78.3980], 3800, 7500, 4.3, 118, 64, "2026-04-03", true, true, ALL, ["karakol", "karakol-ski"], { en: "Mid-range hotel with a garden, family rooms and ski shuttle in winter.", ru: "Отель среднего класса с садом, семейными номерами и шаттлом на лыжную базу зимой." }, "Karakol"],
  ["b-karakol-dungan", "Ashlan-Fu Corner", "cafe", "issyk-kul", C.karakol, [42.4920, 78.3920], 150, 450, 4.6, 640, 97, "2026-09-30", true, true, ALL, ["karakol"], { en: "Cold noodle soup ashlan-fu, the Karakol classic.", ru: "Холодный лапшевый суп ашлянфу — визитная карточка Каракола." }, "Ashlan-fu"],
  ["b-karakol-rest", "Dungan Family Dinner", "restaurant", "issyk-kul", C.karakol, [42.4960, 78.3880], 900, 2000, 4.8, 205, 80, "2026-08-08", true, false, ALL, ["karakol"], { en: "Multi-course Dungan home dinner for small groups, by reservation.", ru: "Дунганский домашний ужин из многих блюд для небольших групп, по записи." }, "Dungan cuisine"],
  ["b-cholpon-resort", "Blue Shore Resort", "recreation", "issyk-kul", C.cholponAta, [42.6500, 77.0800], 4500, 14000, 4.2, 389, 91, "2026-06-12", true, true, SUMMER, ["issyk-kul-lake", "cholpon-ata-petroglyphs"], { en: "Beach resort on the north shore with pools and children's club.", ru: "Пляжный курорт на северном берегу с бассейнами и детским клубом." }, "Cholpon-Ata"],
  ["b-cholpon-hotel", "Kungey Lake Hotel", "hotel", "issyk-kul", C.cholponAta, [42.6480, 77.1000], 3200, 6500, 4.1, 174, 66, "2025-12-01", true, false, ["summer", "autumn"], ["issyk-kul-lake", "grigoriev-gorge"], { en: "Simple lakeside hotel, five minutes from the beach.", ru: "Простой отель у озера, пять минут до пляжа." }, "Issyk-Kul"],
  ["b-bokonbaevo-yurts", "Southern Shore Yurt Camp", "yurt-camp", "issyk-kul", C.bokonbaevo, [42.1200, 76.9900], 2200, 3800, 4.6, 133, 71, "2026-07-20", true, false, SUMMER, ["skazka-canyon", "issyk-kul-lake"], { en: "Yurts on the quiet south shore, eagle-hunting show nearby.", ru: "Юрты на тихом южном берегу, рядом показ охоты с беркутом." }, "Yurt"],
  ["b-jetioguz-sanatorium", "Red Rocks Recreation Base", "recreation", "issyk-kul", C.jetiOguz, [42.3300, 78.2300], 2500, 5000, 3.9, 88, 45, "2025-09-15", true, false, WARM, ["jeti-oguz"], { en: "Old-style recreation base with mineral baths at the foot of the red rocks.", ru: "База отдыха в старом стиле с минеральными ваннами у подножия красных скал." }, "Jeti-Ögüz Rocks"],
  ["b-tamga-guest", "Tamga Apricot Homestay", "guesthouse", "issyk-kul", C.tamga, [42.1500, 77.5400], 1500, 2800, 4.5, 64, 38, "2026-03-11", true, false, WARM, ["barskoon", "skazka-canyon"], { en: "Homestay in an apricot garden close to Barskoon gorge.", ru: "Гостевой дом в абрикосовом саду рядом с ущельем Барскоон." }, "Barskoon"],
  ["b-karakol-tours", "Karakol Peaks Expeditions", "tour-company", "issyk-kul", C.karakol, [42.4930, 78.3970], 3500, 45000, 4.6, 157, 69, "2026-10-15", false, false, ALL, ["altyn-arashan", "karakol-ski"], { en: "Guided treks, ski touring and horse trips from Karakol.", ru: "Треккинг с гидом, ски-тур и конные походы из Каракола." }, "Karakol"],
  ["b-issykkul-excursion", "Around the Lake Day Excursion", "excursion", "issyk-kul", C.cholponAta, [42.6550, 77.0850], 2500, 4000, 4.4, 92, 55, "2026-07-05", true, false, ["summer", "autumn"], ["cholpon-ata-petroglyphs", "grigoriev-gorge"], { en: "Petroglyphs + Grigoriev gorge in one day with lunch.", ru: "Петроглифы + Григорьевское ущелье за один день с обедом." }, "Cholpon-Ata"],

  ["b-sonkul-yurts", "Jailoo Stars Yurt Camp", "yurt-camp", "naryn", C.sonKul, [41.8500, 75.1200], 2500, 4000, 4.8, 268, 89, "2026-08-25", true, false, SUMMER, ["son-kul"], { en: "Herder family camp with horse rides, kumis and night skies.", ru: "Лагерь семьи пастухов: конные прогулки, кымыз и звёздное небо." }, "Song Kol"],
  ["b-sonkul-yurts-2", "Son-Kul Shore Yurts", "yurt-camp", "naryn", C.sonKul, [41.8100, 75.2000], 2200, 3500, 4.5, 143, 70, "2025-08-10", true, false, SUMMER, ["son-kul"], { en: "Simple yurts right on the shore, shared outdoor facilities.", ru: "Простые юрты прямо на берегу, общие удобства на улице." }, "Song Kol"],
  ["b-kochkor-guest", "Felt Makers' Guest House", "guesthouse", "naryn", C.kochkor, [42.2150, 75.7550], 1500, 2600, 4.6, 109, 58, "2026-05-02", true, false, ALL, ["son-kul"], { en: "Stay with a family of shyrdak makers before the Son-Kul trip.", ru: "Остановка у семьи мастериц шырдаков перед поездкой на Сон-Куль." }, "Shyrdak"],
  ["b-tashrabat-yurts", "Caravan Rest Yurt Camp", "yurt-camp", "naryn", C.tashRabat, [40.8300, 75.2800], 2300, 3800, 4.4, 96, 52, "2026-09-01", true, false, ["summer", "autumn"], ["tash-rabat"], { en: "Yurts a short walk from the caravanserai; hearty dinners.", ru: "Юрты в нескольких минутах ходьбы от караван-сарая; сытные ужины." }, "Tash Rabat"],
  ["b-naryn-hotel", "Naryn River Hotel", "hotel", "naryn", C.naryn, [41.4300, 75.9900], 2800, 5200, 4.0, 77, 41, "2025-11-19", true, true, ALL, ["naryn-town", "tash-rabat"], { en: "Practical hotel for travellers heading to Tash-Rabat.", ru: "Практичный отель для тех, кто едет к Таш-Рабату." }, "Naryn"],
  ["b-naryn-cafe", "Kumis & Kuurdak Café", "cafe", "naryn", C.naryn, [41.4280, 75.9950], 300, 800, 4.2, 61, 35, "2026-02-14", true, true, ALL, ["naryn-town"], { en: "Local dishes and seasonal kumis.", ru: "Местные блюда и сезонный кымыз." }, "Kuurdak"],

  ["b-talas-guest", "Manas Valley Guest House", "guesthouse", "talas", C.talas, [42.5200, 72.2400], 1400, 2500, 4.5, 48, 30, "2026-06-01", true, false, ALL, ["manas-ordo", "besh-tash"], { en: "Quiet guesthouse, bean dishes from the family garden.", ru: "Тихий гостевой дом, блюда из фасоли с семейного огорода." }, "Talas, Kyrgyzstan"],
  ["b-talas-rest", "Ordo Restaurant", "restaurant", "talas", C.talas, [42.5250, 72.2300], 500, 1200, 4.1, 39, 25, "2025-10-05", true, true, ALL, ["manas-ordo"], { en: "Traditional dishes near the town centre.", ru: "Традиционные блюда в центре города." }, "Beshbarmak"],

  ["b-arslanbob-cbt", "Walnut Forest Homestay", "guesthouse", "jalal-abad", C.arslanbob, [41.3350, 72.9350], 1200, 2400, 4.7, 186, 76, "2026-09-18", true, false, WARM, ["arslanbob", "kyzyl-unkur"], { en: "Homestay in the walnut forest, guided walks to both waterfalls.", ru: "Гостевой дом в ореховом лесу, прогулки с гидом к обоим водопадам." }, "Arslanbob"],
  ["b-arslanbob-hostel", "Babash-Ata Hostel", "hostel", "jalal-abad", C.arslanbob, [41.3320, 72.9300], 600, 1300, 4.4, 72, 44, "2025-06-20", false, false, WARM, ["arslanbob"], { en: "Budget dorm beds and a terrace with mountain views.", ru: "Бюджетные места в общих номерах и терраса с видом на горы." }, "Arslanbob"],
  ["b-jalalabad-hotel", "Spring Waters Hotel", "hotel", "jalal-abad", C.jalalAbad, [40.9330, 73.0000], 2600, 5500, 4.0, 91, 47, "2026-01-22", true, true, ALL, ["arslanbob"], { en: "City hotel convenient for Arslanbob and the Bishkek–Osh road.", ru: "Городской отель, удобный для Арсланбоба и трассы Бишкек–Ош." }, "Jalal-Abad"],
  ["b-sarychelek-guest", "Arkyt Reserve Guest House", "guesthouse", "jalal-abad", C.sarychelek, [41.8000, 71.9600], 1600, 3000, 4.6, 54, 33, "2026-07-29", true, false, ["summer", "autumn"], ["sary-chelek"], { en: "Last village stay before the Sary-Chelek lake trail.", ru: "Последняя деревенская ночёвка перед тропой к Сары-Челеку." }, "Sary-Chelek"],
  ["b-jalalabad-cafe", "Fergana Plov House", "restaurant", "jalal-abad", C.jalalAbad, [40.9350, 73.0050], 400, 1000, 4.5, 133, 62, "2026-10-28", true, true, ALL, [], { en: "Plov from a kazan every day until it runs out.", ru: "Плов из казана каждый день, пока не закончится." }, "Plov"],

  ["b-osh-hotel", "Sulaiman View Hotel", "hotel", "osh", C.osh, [40.5300, 72.7950], 3400, 7800, 4.4, 251, 84, "2026-11-05", true, true, ALL, ["sulaiman-too", "osh-city"], { en: "Rooms with views of the sacred mountain, close to the bazaar.", ru: "Номера с видом на священную гору, рядом базар." }, "Osh"],
  ["b-osh-hostel", "Southern Capital Hostel", "hostel", "osh", C.osh, [40.5250, 72.8000], 650, 1500, 4.6, 305, 86, "2026-09-09", false, false, ALL, ["osh-city"], { en: "Meeting point for Pamir Highway travellers, bike storage.", ru: "Точка встречи путешественников по Памирскому тракту, хранение велосипедов." }, "Osh"],
  ["b-osh-plov", "Jayma Plov Centre", "restaurant", "osh", C.osh, [40.5330, 72.8030], 300, 900, 4.8, 720, 98, "2026-11-25", true, true, ALL, ["osh-city"], { en: "Osh-style plov with devzira rice; lunch only.", ru: "Ошский плов из риса девзира; только обед." }, "Plov"],
  ["b-osh-samsa", "Tandyr Samsa Café", "cafe", "osh", C.osh, [40.5290, 72.7900], 100, 400, 4.7, 410, 90, "2025-07-14", true, true, ALL, ["sulaiman-too"], { en: "Samsa straight from the tandyr oven.", ru: "Самса прямо из тандыра." }, "Samsa"],
  ["b-uzgen-guest", "Minaret Guest House", "guesthouse", "osh", C.uzgen, [40.7700, 73.3050], 1200, 2200, 4.3, 37, 22, "2026-04-17", true, false, ALL, ["uzgen"], { en: "Family stay near the architectural complex, famous red Uzgen rice.", ru: "Семейный дом рядом с комплексом, знаменитый красный узгенский рис." }, "Uzgen"],
  ["b-sarytash-guest", "Alay Gateway Homestay", "guesthouse", "osh", C.sarytash, [39.7300, 73.2500], 1500, 2600, 4.5, 99, 57, "2026-08-02", false, false, ["summer", "autumn"], ["alay-valley"], { en: "Crossroads homestay towards the Pamirs and Lenin Peak.", ru: "Гостевой дом на перекрёстке дорог к Памиру и пику Ленина." }, "Sary-Tash"],
  ["b-alay-camp", "Lenin Peak Base Yurts", "yurt-camp", "osh", { en: "Achik-Tash", ru: "Ачик-Таш" }, [39.5300, 72.8800], 3000, 6000, 4.6, 81, 49, "2025-08-30", false, false, SUMMER, ["alay-valley"], { en: "Yurt base camp for acclimatisation hikes and Tulpar-Kul lake.", ru: "Базовый юрточный лагерь для акклиматизации и озера Тулпар-Куль." }, "Lenin Peak"],
  ["b-osh-tours", "Pamir Road Tours", "tour-company", "osh", C.osh, [40.5310, 72.7970], 3000, 80000, 4.5, 122, 63, "2026-10-01", true, false, ALL, ["alay-valley", "uzgen", "abshir-ata"], { en: "Day trips from Osh and Pamir Highway transfers.", ru: "Однодневные поездки из Оша и трансферы по Памирскому тракту." }, "Osh"],

  ["b-batken-guest", "Aigul Garden Guest House", "guesthouse", "batken", C.batken, [40.0600, 70.8200], 1300, 2400, 4.4, 29, 18, "2026-03-28", true, false, WARM, ["aigul-tash"], { en: "Family guesthouse, transport to Aigul-Tash in flowering season.", ru: "Семейный гостевой дом, транспорт до Айгуль-Таша в сезон цветения." }, "Batken"],
  ["b-batken-cafe", "Apricot Valley Café", "cafe", "batken", C.batken, [40.0620, 70.8180], 250, 700, 4.2, 22, 14, "2025-05-06", true, true, ALL, [], { en: "Local dishes, dried apricots and tea.", ru: "Местные блюда, курага и чай." }, "Batken"],
  ["b-batken-tours", "Turkestan Walls Expeditions", "tour-company", "batken", C.batken, [40.0580, 70.8250], 8000, 150000, 4.7, 31, 20, "2026-06-15", false, false, SUMMER, ["karavshin", "sarkent"], { en: "Logistics and permits support for Karavshin climbing expeditions.", ru: "Логистика и помощь с разрешениями для экспедиций в Каравшин." }, "Karavshin"],
];

const priceTypeFor: Record<BusinessType, PriceType> = {
  hotel: "per_night", hostel: "per_night", guesthouse: "per_night", "yurt-camp": "per_night", recreation: "per_night",
  restaurant: "avg_check", cafe: "avg_check", "tour-company": "per_tour", excursion: "per_person",
};

const priceLabels: Record<PriceType, [LocalizedText, LocalizedText]> = {
  per_night: [{ en: "Standard room / bed, per night", ru: "Стандарт / место, за ночь" }, { en: "Best room, per night", ru: "Лучший номер, за ночь" }],
  avg_check: [{ en: "Average check, lunch", ru: "Средний чек, обед" }, { en: "Average check, dinner", ru: "Средний чек, ужин" }],
  per_tour: [{ en: "Shortest tour", ru: "Самый короткий тур" }, { en: "Longest tour", ru: "Самый длинный тур" }],
  per_person: [{ en: "Per person, group", ru: "С человека, в группе" }, { en: "Per person, private", ru: "С человека, индивидуально" }],
  per_day: [{ en: "Per day", ru: "В день" }, { en: "Per day, premium", ru: "В день, премиум" }],
};

function demoPrices(id: string, type: BusinessType, from: number, to: number): Price[] {
  const pt = priceTypeFor[type];
  return [from, to].map((amount, i) => ({
    id: `${id}-p${i}`,
    label: priceLabels[pt][i],
    amount,
    currency: "KGS",
    priceType: pt,
    lastVerifiedAt: null,
    nextVerificationAt: null,
    verificationStatus: "demo",
    verifiedBy: "demo",
  }));
}

export const businesses: Business[] = rows.map(
  ([id, name, type, region, city, coords, priceFrom, priceTo, rating, reviewCount, popularity, updatedAt, family, accessible, seasons, nearDestinations, description, photoTitle]) => ({
    id, name, type, region, city, coords, priceFrom, priceTo, rating, reviewCount, popularity, updatedAt, family, accessible, seasons, nearDestinations, description,
    prices: demoPrices(id, type, priceFrom, priceTo),
    photo: { wiki: [{ lang: "en", title: photoTitle }], alt: name },
    isDemo: true,
  }),
);

export const stayTypes: BusinessType[] = ["hotel", "hostel", "guesthouse", "yurt-camp", "recreation"];
export const foodTypes: BusinessType[] = ["restaurant", "cafe"];
export const tourTypes: BusinessType[] = ["tour-company", "excursion"];

export function getBusiness(id: string) {
  return businesses.find((b) => b.id === id);
}
