import type { Review } from "@/types";
import { destinations } from "./destinations";
import { businesses } from "./businesses";

/**
 * DEMO reviews generated from templates. They are clearly labelled "Demo" in the UI and
 * do not represent real visitor opinions. Real reviews require auth + backend.
 */
const names = ["Aida K.", "Tom W.", "Mei L.", "Bakyt S.", "Sofia R.", "Kenji T.", "Nurlan A.", "Emma D.", "Ji-woo P.", "Omar H.", "Lucas M.", "Aigerim T."];
const templates: { r: Review["rating"]; en: string; ru: string }[] = [
  { r: 5, en: "Unforgettable views. Go early in the morning to avoid crowds.", ru: "Незабываемые виды. Приезжайте рано утром, чтобы избежать толп." },
  { r: 4, en: "Beautiful place, but the road takes longer than expected.", ru: "Красивое место, но дорога заняла больше времени, чем ожидали." },
  { r: 5, en: "Perfect for a family weekend, kids loved it.", ru: "Отлично для семейных выходных, детям очень понравилось." },
  { r: 3, en: "Nice, but bring cash and warm clothes — evenings are cold.", ru: "Неплохо, но берите наличные и тёплую одежду — вечером холодно." },
  { r: 4, en: "Friendly hosts and good food. Signage could be better.", ru: "Гостеприимные хозяева и вкусная еда. Указателей могло быть больше." },
  { r: 5, en: "One of the highlights of our trip to Kyrgyzstan.", ru: "Одно из лучших впечатлений нашей поездки в Кыргызстан." },
  { r: 2, en: "Too crowded in August, and prices were higher than we thought.", ru: "В августе слишком многолюдно, цены выше, чем ожидали." },
];

function hash(s: string) {
  let h = 0;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
}

function makeReviews(targetId: string, count: number): Review[] {
  const h = hash(targetId);
  return Array.from({ length: count }, (_, i) => {
    const t = templates[(h + i * 3) % templates.length];
    const month = ((h + i * 5) % 11) + 1;
    return {
      id: `${targetId}-r${i}`,
      targetId,
      author: names[(h + i) % names.length],
      rating: t.r,
      date: `2026-${String(month).padStart(2, "0")}-${String(((h + i * 7) % 27) + 1).padStart(2, "0")}`,
      text: { en: t.en, ru: t.ru },
      isDemo: true,
    };
  });
}

export const reviews: Review[] = [
  ...destinations.flatMap((d) => makeReviews(d.slug, 4)),
  ...businesses.flatMap((b) => makeReviews(b.id, 3)),
];

export function getReviews(targetId: string) {
  return reviews.filter((r) => r.targetId === targetId);
}

export function regionReviews(destinationSlugs: string[]) {
  return reviews.filter((r) => destinationSlugs.includes(r.targetId)).slice(0, 6);
}
