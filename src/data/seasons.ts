import type { LocalizedText, Season } from "@/types";

export interface SeasonGuide {
  season: Season;
  months: LocalizedText;
  themes: LocalizedText[];
  destinations: string[];
  budget: LocalizedText; // indicative, per person, DEMO
  duration: LocalizedText;
  difficulty: "easy" | "moderate" | "challenging";
  clothing: LocalizedText;
  warnings: LocalizedText[];
  photo: { wiki: { lang: "en" | "ru"; title: string }[]; alt: string };
}

export const seasonGuides: SeasonGuide[] = [
  {
    season: "spring", months: { en: "March – May", ru: "Март – май" },
    themes: [{ en: "Blossoming orchards", ru: "Цветущие сады" }, { en: "Walks in the foothills", ru: "Прогулки в предгорьях" }, { en: "Cultural trips & Nooruz", ru: "Культурные поездки и Нооруз" }, { en: "Aigul flower in Batken", ru: "Цветение айгуля в Баткене" }],
    destinations: ["burana-tower", "aigul-tash", "sulaiman-too", "kegeti", "konorchek", "skazka-canyon"],
    budget: { en: "≈ 4,000–9,000 KGS per person for 2 days (DEMO estimate)", ru: "≈ 4 000–9 000 сом на человека за 2 дня (DEMO-оценка)" },
    duration: { en: "Weekend to 5 days", ru: "От выходных до 5 дней" }, difficulty: "easy",
    clothing: { en: "Layers, rain jacket, waterproof shoes; nights are cold above 2,000 m.", ru: "Многослойная одежда, дождевик, непромокаемая обувь; выше 2000 м ночи холодные." },
    warnings: [{ en: "High passes may still be closed by snow.", ru: "Высокие перевалы могут быть закрыты снегом." }, { en: "Mudflow risk after heavy rain in gorges.", ru: "Риск селей в ущельях после сильных дождей." }],
    photo: { wiki: [{ lang: "en", title: "Fritillaria eduardii" }], alt: "Spring in Kyrgyzstan" },
  },
  {
    season: "summer", months: { en: "June – August", ru: "Июнь – август" },
    themes: [{ en: "Issyk-Kul beaches", ru: "Пляжи Иссык-Куля" }, { en: "Son-Kul yurt camps", ru: "Юрточные лагеря Сон-Куля" }, { en: "Mountain treks", ru: "Горные маршруты" }, { en: "Lakes and waterfalls", ru: "Озёра и водопады" }],
    destinations: ["issyk-kul-lake", "son-kul", "altyn-arashan", "sary-chelek", "tash-rabat", "alay-valley", "ala-archa"],
    budget: { en: "≈ 8,000–20,000 KGS per person for 3 days (DEMO estimate)", ru: "≈ 8 000–20 000 сом на человека за 3 дня (DEMO-оценка)" },
    duration: { en: "3–10 days", ru: "3–10 дней" }, difficulty: "moderate",
    clothing: { en: "Sun protection, hat, fleece for evenings, sturdy trekking shoes.", ru: "Защита от солнца, шляпа, флис на вечер, прочная треккинговая обувь." },
    warnings: [{ en: "Strong UV at altitude.", ru: "Сильное ультрафиолетовое излучение на высоте." }, { en: "Peak season: book yurt camps early.", ru: "Высокий сезон: бронируйте юрты заранее." }, { en: "Border-zone destinations need permits.", ru: "Для пограничной зоны нужны пропуска." }],
    photo: { wiki: [{ lang: "en", title: "Song Kol" }], alt: "Summer at Son-Kul" },
  },
  {
    season: "autumn", months: { en: "September – November", ru: "Сентябрь – ноябрь" },
    themes: [{ en: "Golden autumn", ru: "Золотая осень" }, { en: "Photo tours", ru: "Фототуры" }, { en: "Mountain gorges", ru: "Горные ущелья" }, { en: "Calm, quiet holidays", ru: "Спокойный отдых" }],
    destinations: ["jeti-oguz", "arslanbob", "chong-kemin", "grigoriev-gorge", "uzgen", "manas-ordo"],
    budget: { en: "≈ 5,000–12,000 KGS per person for 3 days (DEMO estimate)", ru: "≈ 5 000–12 000 сом на человека за 3 дня (DEMO-оценка)" },
    duration: { en: "2–5 days", ru: "2–5 дней" }, difficulty: "easy",
    clothing: { en: "Warm layers, gloves and a hat for mornings.", ru: "Тёплые слои, перчатки и шапка для утра." },
    warnings: [{ en: "Early snow possible in high areas from late September.", ru: "С конца сентября в высокогорье возможен ранний снег." }, { en: "Many yurt camps close in September.", ru: "Многие юрточные лагеря закрываются в сентябре." }],
    photo: { wiki: [{ lang: "en", title: "Jeti-Ögüz Rocks" }], alt: "Autumn gorge" },
  },
  {
    season: "winter", months: { en: "December – February", ru: "Декабрь – февраль" },
    themes: [{ en: "Ski holidays", ru: "Горнолыжный отдых" }, { en: "Karakol", ru: "Каракол" }, { en: "Skiing & snowboarding", ru: "Лыжи и сноуборд" }, { en: "Winter excursions & hot springs", ru: "Зимние экскурсии и горячие источники" }],
    destinations: ["karakol-ski", "karakol", "issyk-ata", "ala-archa", "bishkek", "burana-tower"],
    budget: { en: "≈ 7,000–18,000 KGS per person for 3 days incl. ski pass (DEMO estimate)", ru: "≈ 7 000–18 000 сом на человека за 3 дня со ски-пассом (DEMO-оценка)" },
    duration: { en: "2–7 days", ru: "2–7 дней" }, difficulty: "moderate",
    clothing: { en: "Insulated jacket, thermal underwear, ski goggles, winter boots.", ru: "Утеплённая куртка, термобельё, горнолыжная маска, зимняя обувь." },
    warnings: [{ en: "Avalanche risk off-piste — check local bulletins.", ru: "Лавинная опасность вне трасс — проверяйте местные бюллетени." }, { en: "Mountain roads may close after snowfall.", ru: "Горные дороги могут закрываться после снегопадов." }],
    photo: { wiki: [{ lang: "en", title: "Karakol Ski Base" }, { lang: "en", title: "Karakol" }], alt: "Winter in Karakol" },
  },
];
