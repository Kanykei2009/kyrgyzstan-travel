import { destinations } from "@/data/destinations";
import { businesses, foodTypes, stayTypes } from "@/data/businesses";
import { regions } from "@/data/regions";
import type { Business, Destination, DestinationCategory, RegionSlug, Season } from "@/types";
import type { AIResponse, AIService, BudgetLine, ChatMessage, TripPreferences } from "./types";

/**
 * DEMO AI engine — deterministic, rule-based, works offline on the platform's demo data.
 * It is NOT a language model and says so in every answer.
 */

/** Indicative assumption used only for converting a USD budget; not a live exchange rate. */
export const DEMO_USD_RATE = 87;

/** Indicative round-trip ground transport per person from Bishkek, KGS (DEMO assumption). */
const TRANSPORT_FROM_BISHKEK: Record<RegionSlug, number> = {
  chuy: 1200, "issyk-kul": 3000, naryn: 4000, talas: 3500, "jalal-abad": 5000, osh: 6500, batken: 8000,
};
const ACTIVITIES_PER_PERSON_DAY = 1500;
const OTHER_SHARE = 0.1;

const REGION_PATTERNS: [RegionSlug, RegExp][] = [
  ["issyk-kul", /иссык|ысык|issyk|каракол|karakol|чолпон|cholpon|джети|jeti|алтын|altyn/i],
  ["naryn", /нарын|naryn|сон-?к[уө]л|son-?k[uo]l|song[- ]?k[oö]l|таш-?рабат|tash-?rabat|кочкор|kochkor/i],
  ["talas", /талас|talas|манас ордо|manas ordo/i],
  ["jalal-abad", /джалал|жалал|jalal|арсланбоб|arslanbob|сары-?челек|sary-?chelek|токтогул|toktogul/i],
  ["osh", /(^|[^а-яё])ош(ск\S*|[еауи]|ом)?(?=[^а-яё]|$)|\bosh\b|сулайман|sulaiman|узген|uzgen|алай|alay/i],
  ["batken", /баткен|batken|айгуль|aigul|каравшин|karavshin/i],
  ["chuy", /чуй|chuy|ch[üu]y|ала-?арч|ala-?arch|бурана|burana|кегети|kegeti/i],
];

const INTERESTS: [string, RegExp, DestinationCategory[]][] = [
  ["lakes", /озер|озёр|lake|пляж|beach|купа|swim/i, ["lakes"]],
  ["mountains", /гор[аыу ]|горн|mountain|trek|hik|поход|треккинг/i, ["mountains", "adventure", "national-parks"]],
  ["family", /сем[ьеи]|family|дет|kid|child/i, ["family"]],
  ["history", /истор|history|histor|культур|cultur|музе|museum|памятник/i, ["historical", "cultural-heritage", "museums"]],
  ["ski", /лыж|ski|сноуборд|snowboard/i, ["ski"]],
  ["waterfalls", /водопад|waterfall/i, ["waterfalls"]],
  ["hot-springs", /источник|spring[s]? |hot spring|термал/i, ["hot-springs"]],
  ["yurts", /юрт|yurt|кочев|nomad/i, ["yurt-camps"]],
  ["nature", /природ|nature|красив|beautiful|scenic/i, ["nature", "national-parks"]],
];

const NUM_WORDS: Record<string, number> = {
  один: 1, одну: 1, одного: 1, два: 2, две: 2, двух: 2, три: 3, трёх: 3, трех: 3, четыре: 4, пять: 5, шесть: 6, семь: 7, неделю: 7,
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, week: 7,
};

export function detectLang(text: string, uiLocale?: string): "ru" | "en" {
  if (/[а-яё]/i.test(text)) return "ru";
  if (!text.trim() && (uiLocale === "ru" || uiLocale === "ky")) return "ru";
  return "en";
}

export function currentSeason(d = new Date()): Season {
  const m = d.getMonth();
  return m <= 1 || m === 11 ? "winter" : m <= 4 ? "spring" : m <= 7 ? "summer" : "autumn";
}

export function parseQuery(text: string): TripPreferences {
  const t = text.toLowerCase();
  const prefs: TripPreferences = { interests: [] };

  if (/из бишкек|from bishkek/.test(t)) prefs.start = "Bishkek";
  else if (/из оша|from osh/.test(t)) prefs.start = "Osh";

  for (const [slug, re] of REGION_PATTERNS) {
    // "from Bishkek" must not mark Chüy as the destination.
    if (slug === "chuy" && !re.test(t.replace(/из бишкека|from bishkek/g, ""))) continue;
    if (slug === "osh" && prefs.start === "Osh" && !re.test(t.replace(/из оша|from osh/g, ""))) continue;
    if (re.test(t)) { prefs.destination = slug; break; }
  }

  const money = t.match(/(\d[\d\s.,]*\d|\d)\s*(k\b|к\b|тыс\S*)?\s*(сом|som|kgs|\$|usd|доллар|dollar)/i) ?? t.match(/(\$)\s*(\d[\d\s.,]*)/);
  if (money) {
    const isDollarPrefix = money[1] === "$";
    const raw = isDollarPrefix ? money[2] : money[1];
    let amount = Number(raw.replace(/[\s,]/g, "").replace(/\.(?=\d{3}\b)/g, ""));
    if (money[2] && !isDollarPrefix && /k|к|тыс/.test(money[2])) amount *= 1000;
    const unit = isDollarPrefix ? "$" : money[3];
    if (/\$|usd|доллар|dollar/.test(unit ?? "")) amount *= DEMO_USD_RATE;
    if (amount > 0) prefs.budget = Math.round(amount);
  } else if (/бюджет|budget/.test(t)) {
    const n = t.match(/(\d[\d\s]{2,})/);
    if (n) prefs.budget = Number(n[1].replace(/\s/g, ""));
  }

  const days = t.match(/(\d+)\s*(дн|день|дня|дней|day|сут|night|ноч)/);
  if (days) prefs.days = Number(days[1]);
  else {
    const w = t.match(/(?:на|for)\s+(\S+)\s+(дн|день|дня|дней|day|сут|недел|week)/);
    if (w && NUM_WORDS[w[1]]) prefs.days = NUM_WORDS[w[1]];
    else if (/выходн|weekend/.test(t)) prefs.days = 2;
    else if (/недел|week/.test(t)) prefs.days = 7;
  }

  const people = t.match(/(\d+)\s*(чел|person|people|travell|путешеств|взросл|adult|гост)/);
  if (people) prefs.travelers = Number(people[1]);
  else if (/вдво[её]м|двоих|couple|for two|на двоих|romantic|романт/.test(t)) prefs.travelers = 2;
  else if (/сем[ьеи]|family/.test(t)) prefs.travelers = 4;

  if (/зим|winter/.test(t)) prefs.season = "winter";
  else if (/летом|лето|летн|summer/.test(t)) prefs.season = "summer";
  else if (/весн|spring(?! water)/.test(t) && !/hot spring/.test(t)) prefs.season = "spring";
  else if (/осен|autumn|fall/.test(t)) prefs.season = "autumn";

  for (const [name, re] of INTERESTS) if (re.test(t)) prefs.interests!.push(name);
  if (/недорог|дешев|cheap|budget|эконом|бюджетн/.test(t)) prefs.travelType = "budget";
  else if (/люкс|luxury|премиум|premium/.test(t)) prefs.travelType = "luxury";
  else if (/сем[ьеи]|family/.test(t)) prefs.travelType = "family";
  else if (/романт|romantic/.test(t)) prefs.travelType = "romantic";
  return prefs;
}

function median(xs: number[]) {
  if (!xs.length) return 0;
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.floor(s.length / 2)];
}

const L = {
  ru: {
    demoNote: "DEMO: ответ собран локальным демонстрационным помощником по демо-данным платформы. Это не настоящий ИИ.",
    pricesDemo: "Все цены — демонстрационные (DEMO DATA), не коммерческие предложения.",
    noLive: "Погода, состояние дорог и наличие мест не обновляются в реальном времени — проверяйте перед поездкой.",
    noBooking: "Я не могу бронировать и не знаю актуальную погоду: этих данных на платформе пока нет.",
    places: "Подходящие места", stays: "Где остановиться (демо-заведения)", food: "Где поесть (демо-заведения)", tips: "Советы",
    budget: "Ориентировочный бюджет", route: "Маршрут", day: "День",
    travelTo: (r: string) => `Дорога в: ${r}`,
    intro: (p: string) => `Вот что я подобрал${p}.`,
    nothing: "На платформе пока недостаточно данных, чтобы ответить точно. Попробуйте указать область, сезон или интересы.",
    fits: "Укладываетесь в бюджет по демо-ценам.", notFits: "Демо-оценка превышает ваш бюджет — посмотрите варианты подешевле или сократите поездку.",
    permit: (n: string) => `${n}: пограничная зона, нужен пропуск — уточняйте заранее.`,
    seasonWarn: (n: string) => `${n}: в выбранный сезон посещение не рекомендуется или ограничено.`,
    followUps: ["Подбери недорогой отель в Караколе", "Составь маршрут по Иссык-Кулю на 3 дня", "Куда поехать зимой?"],
    seasons: { spring: "весной", summer: "летом", autumn: "осенью", winter: "зимой" } as Record<Season, string>,
  },
  en: {
    demoNote: "DEMO: this answer comes from the local demo assistant using the platform's demo data. It is not a real AI model.",
    pricesDemo: "All prices are DEMO DATA, not commercial offers.",
    noLive: "Weather, road conditions and availability are not live — check before you travel.",
    noBooking: "I can't book anything or check live weather: the platform doesn't have that data yet.",
    places: "Matching places", stays: "Where to stay (demo listings)", food: "Where to eat (demo listings)", tips: "Tips",
    budget: "Estimated budget", route: "Itinerary", day: "Day",
    travelTo: (r: string) => `Travel to: ${r}`,
    intro: (p: string) => `Here is what I found${p}.`,
    nothing: "The platform doesn't have enough data to answer this precisely yet. Try naming a region, a season or your interests.",
    fits: "Fits your budget at demo prices.", notFits: "The demo estimate is above your budget — consider cheaper options or a shorter trip.",
    permit: (n: string) => `${n}: border zone, a permit is required — arrange in advance.`,
    seasonWarn: (n: string) => `${n}: not recommended or limited in the selected season.`,
    followUps: ["Find a cheap hotel in Karakol", "Plan a 3-day Issyk-Kul itinerary", "Where to go in winter?"],
    seasons: { spring: "in spring", summer: "in summer", autumn: "in autumn", winter: "in winter" } as Record<Season, string>,
  },
};

const PERMIT_ZONE = new Set(["kel-suu", "karavshin", "alay-valley", "sarkent"]);
const NORTH: RegionSlug[] = ["chuy", "issyk-kul"];

export function scoreDestination(d: Destination, prefs: TripPreferences, weekendFromBishkek: boolean) {
  let s = d.rating;
  if (prefs.destination) s += d.region === prefs.destination ? 6 : -8;
  if (prefs.season) s += d.seasons.includes(prefs.season) ? 3 : -12;
  for (const name of prefs.interests ?? []) {
    const cats = INTERESTS.find(([n]) => n === name)?.[2] ?? [];
    if (cats.some((c) => d.categories.includes(c))) s += 2.5;
  }
  if (prefs.travelType === "family" && d.categories.includes("family")) s += 2;
  if (prefs.travelType === "family" && PERMIT_ZONE.has(d.slug)) s -= 5;
  if (weekendFromBishkek) s += NORTH.includes(d.region) ? 3 : -6;
  if (d.categories.includes("city") && !(prefs.interests ?? []).includes("history")) s -= 1;
  return s;
}

export function estimateBudget(region: RegionSlug, days: number, travelers: number, cheap: boolean): { lines: BudgetLine[]; total: number } {
  const stays = businesses.filter((b) => b.region === region && stayTypes.includes(b.type));
  const food = businesses.filter((b) => b.region === region && foodTypes.includes(b.type));
  const night = cheap ? Math.min(...stays.map((b) => b.priceFrom), 2000) : median(stays.map((b) => b.priceFrom)) || 2500;
  const nights = Math.max(1, days - 1);
  const rooms = Math.ceil(travelers / 2);
  const meal = (cheap ? Math.min(...food.map((b) => b.priceFrom), 500) : median(food.map((b) => (b.priceFrom + b.priceTo) / 2))) || 700;
  const lines: BudgetLine[] = [
    { key: "transport", amount: TRANSPORT_FROM_BISHKEK[region] * travelers },
    { key: "accommodation", amount: night * nights * rooms },
    { key: "food", amount: Math.round(meal * 2.5 * days * travelers) },
    { key: "activities", amount: (cheap ? 0.5 : 1) * ACTIVITIES_PER_PERSON_DAY * days * travelers },
  ];
  const sub = lines.reduce((a, l) => a + l.amount, 0);
  lines.push({ key: "other", amount: Math.round(sub * OTHER_SHARE) });
  const total = lines.reduce((a, l) => a + l.amount, 0);
  return { lines: lines.map((l) => ({ ...l, amount: Math.round(l.amount / 100) * 100 })), total: Math.round(total / 100) * 100 };
}

function rankBusinesses(list: Business[], prefs: TripPreferences, perNightCap?: number) {
  let out = list;
  if (perNightCap) out = out.filter((b) => b.priceFrom <= perNightCap);
  if (prefs.travelType === "family") out = out.filter((b) => b.family);
  const cheap = prefs.travelType === "budget" || !!prefs.budget;
  return [...out].sort((a, b) => (cheap ? a.priceFrom - b.priceFrom : b.rating - a.rating));
}

export function answer(text: string, overrides: TripPreferences = {}, uiLocale?: string): AIResponse {
  const lang = detectLang(text, uiLocale);
  const tx = L[lang];
  const parsed = parseQuery(text);
  const prefs: TripPreferences = { ...parsed, ...Object.fromEntries(Object.entries(overrides).filter(([, v]) => v !== undefined && v !== "" && !(Array.isArray(v) && !v.length))) };
  prefs.interests = [...new Set([...(parsed.interests ?? []), ...(overrides.interests ?? [])])];
  const t = text.toLowerCase();
  const wantsStay = /отел|гостиниц|hotel|hostel|хостел|жиль|ночев|stay|guest|юрт|yurt/.test(t);
  const wantsFood = /ресторан|кафе|restaurant|cafe|café|еда|поесть|food|eat/.test(t);
  const wantsRoute = /маршрут|itinerar|route|план|plan/.test(t) || !!prefs.days;
  const warnings: string[] = [tx.demoNote];
  if (!prefs.season) {
    prefs.season = currentSeason();
    warnings.push(lang === "ru" ? `Сезон не указан — учитываю текущий (${tx.seasons[prefs.season]}).` : `No season given — assuming the current one (${tx.seasons[prefs.season]}).`);
  }
  const shortTrip = (prefs.days ?? 99) <= 2;
  const weekend = (/выходн|weekend/.test(t) || (shortTrip && !prefs.destination)) && (prefs.start ?? "Bishkek") === "Bishkek";
  if (/погод|weather|забронир|бронь|book/.test(t)) warnings.push(tx.noBooking);

  const travelers = prefs.travelers ?? 2;
  const days = prefs.days ?? (weekend ? 2 : 3);
  const season = prefs.season;

  const ranked = destinations
    .map((d) => ({ d, s: scoreDestination(d, prefs, weekend) }))
    .filter((x) => x.s > 3)
    .sort((a, b) => b.s - a.s);
  const top = ranked.slice(0, wantsStay && !wantsRoute ? 3 : 6).map((x) => x.d);

  if (!top.length) {
    return { lang, intro: tx.nothing, sections: [], places: [], warnings, followUps: tx.followUps, prefs, source: "demo" };
  }

  const mainRegion: RegionSlug = prefs.destination ?? top[0].region;
  const regionName = regions.find((r) => r.slug === mainRegion)!.name[lang] ?? regions.find((r) => r.slug === mainRegion)!.name.en;

  const sections: AIResponse["sections"] = [];
  sections.push({ title: tx.places, bullets: top.map((d) => `${d.name[lang] ?? d.name.en} — ${(d.description[lang] ?? d.description.en)}`) });

  const cheap = prefs.travelType === "budget";
  const nights = Math.max(1, days - 1);
  const rooms = Math.ceil(travelers / 2);
  const perNightCap = prefs.budget ? Math.round((prefs.budget * 0.45) / nights / rooms) : undefined;
  const stayList = rankBusinesses(businesses.filter((b) => b.region === mainRegion && stayTypes.includes(b.type) && (!season || b.seasons.includes(season))), prefs, perNightCap).slice(0, 3);
  const foodList = rankBusinesses(businesses.filter((b) => b.region === mainRegion && foodTypes.includes(b.type)), prefs).slice(0, 2);
  const priceTxt = (b: Business) => `${b.priceFrom.toLocaleString("ru-RU")}–${b.priceTo.toLocaleString("ru-RU")} KGS (DEMO)`;
  if (wantsStay || wantsRoute || prefs.budget) {
    sections.push({
      title: tx.stays,
      bullets: stayList.length
        ? stayList.map((b) => `${b.name} · ${b.city[lang] ?? b.city.en} · ${priceTxt(b)} · ★ ${b.rating}`)
        : [lang === "ru" ? "Подходящего жилья в пределах бюджета в демо-данных нет." : "No accommodation within this budget in the demo data."],
    });
  }
  if (wantsFood || wantsRoute) {
    if (foodList.length) sections.push({ title: tx.food, bullets: foodList.map((b) => `${b.name} · ${b.city[lang] ?? b.city.en} · ${priceTxt(b)}`) });
  }

  let itinerary: AIResponse["itinerary"];
  if (wantsRoute) {
    const regional = top.filter((d) => d.region === mainRegion);
    const stops = regional.length ? regional : top;
    itinerary = Array.from({ length: Math.min(days, 7) }, (_, i) => {
      const today = stops.slice(i * 2, i * 2 + 2).map((d) => d.slug);
      const title = i === 0 && (prefs.start ?? "Bishkek") ? tx.travelTo(regionName) : `${tx.day} ${i + 1}`;
      return { day: i + 1, title, stops: today };
    }).filter((d, i) => d.stops.length || i === 0);
  }

  let budget: AIResponse["budget"];
  if (prefs.budget || wantsRoute || cheap) {
    const est = estimateBudget(mainRegion, days, travelers, cheap || (!!prefs.budget && prefs.budget < 15000));
    budget = { total: est.total, perPerson: Math.round(est.total / travelers), travelers, days, lines: est.lines, userBudget: prefs.budget, fits: prefs.budget ? est.total <= prefs.budget : undefined };
    if (budget.fits === true) warnings.push(tx.fits);
    if (budget.fits === false) warnings.push(tx.notFits);
  }

  for (const d of top) {
    if (PERMIT_ZONE.has(d.slug)) warnings.push(tx.permit(d.name[lang] ?? d.name.en));
    if (season && !d.seasons.includes(season)) warnings.push(tx.seasonWarn(d.name[lang] ?? d.name.en));
  }
  if (stayList.length || foodList.length || budget) warnings.push(tx.pricesDemo);
  warnings.push(tx.noLive);

  const tips: string[] = [];
  if (season === "winter") tips.push(lang === "ru" ? "Зимой часть горных дорог и перевалов закрыта; юрточные лагеря не работают." : "In winter some mountain roads and passes close; yurt camps are shut.");
  if (season === "summer" && mainRegion === "issyk-kul") tips.push(lang === "ru" ? "Июль–август — пик сезона на Иссык-Куле, бронируйте жильё заранее." : "July–August is peak season at Issyk-Kul — book early.");
  if (prefs.travelType === "family") tips.push(lang === "ru" ? "Для семьи выбирайте места с коротким подходом и без высокогорных ночёвок." : "For families pick places with short walks and no high-altitude nights.");
  if (tips.length) sections.push({ title: tx.tips, bullets: tips });

  const label: string[] = [];
  if (prefs.destination) label.push(lang === "ru" ? `: ${regionName}` : ` in ${regionName}`);
  if (season) label.push(` ${tx.seasons[season]}`);
  return {
    lang,
    intro: tx.intro(label.join(",")),
    sections,
    places: [...top.map((d) => ({ kind: "destination" as const, id: d.slug })), ...stayList.map((b) => ({ kind: "business" as const, id: b.id })), ...foodList.map((b) => ({ kind: "business" as const, id: b.id }))],
    itinerary,
    budget,
    warnings: [...new Set(warnings)],
    followUps: tx.followUps,
    prefs: { ...prefs, travelers, days, destination: prefs.destination ?? mainRegion },
    source: "demo",
  };
}

export class DemoAIService implements AIService {
  readonly name = "demo-rule-based";
  readonly isLive = false;
  async chat(messages: ChatMessage[], prefs?: TripPreferences, uiLocale?: string) {
    const last = [...messages].reverse().find((m) => m.role === "user");
    return answer(last?.content ?? "", prefs, uiLocale);
  }
}
