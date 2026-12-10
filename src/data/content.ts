import type { LocalizedText, PhotoRef } from "@/types";

export interface Story { id: string; author: string; title: LocalizedText; excerpt: LocalizedText; destination: string; photo: PhotoRef; readMin: number; }
export interface Experience { id: string; title: LocalizedText; text: LocalizedText; photo: PhotoRef; region?: string; }

/** DEMO travel stories written for the prototype (not real user submissions). */
export const stories: Story[] = [
  { id: "s1", author: "Demo author", destination: "son-kul", readMin: 4, title: { en: "Three nights on the jailoo at Son-Kul", ru: "Три ночи на жайлоо у Сон-Куля" }, excerpt: { en: "Morning mist on the lake, horses at the door of the yurt and kumis with the herder family.", ru: "Утренний туман над озером, лошади у входа в юрту и кымыз с семьёй пастухов." }, photo: { wiki: [{ lang: "en", title: "Song Kol" }], alt: "Son-Kul" } },
  { id: "s2", author: "Demo author", destination: "altyn-arashan", readMin: 6, title: { en: "Karakol to Ala-Kul: the loop that tested our legs", ru: "Каракол — Ала-Куль: кольцо, проверившее наши ноги" }, excerpt: { en: "Hot springs at Altyn-Arashan were the reward after the pass.", ru: "Горячие источники Алтын-Арашана стали наградой после перевала." }, photo: { wiki: [{ lang: "en", title: "Altyn-Arashan" }], alt: "Altyn-Arashan" } },
  { id: "s3", author: "Demo author", destination: "osh-city", readMin: 3, title: { en: "A food day in Osh", ru: "Гастрономический день в Оше" }, excerpt: { en: "Samsa from the tandyr for breakfast, plov at noon, sunset on Sulaiman-Too.", ru: "Самса из тандыра на завтрак, плов в полдень, закат на Сулайман-Тоо." }, photo: { wiki: [{ lang: "en", title: "Osh" }], alt: "Osh" } },
  { id: "s4", author: "Demo author", destination: "arslanbob", readMin: 5, title: { en: "Walnut season in Arslanbob", ru: "Ореховый сезон в Арсланбобе" }, excerpt: { en: "Whole families camp in the forest during the harvest.", ru: "Во время сбора урожая целые семьи живут в лесу." }, photo: { wiki: [{ lang: "en", title: "Arslanbob" }], alt: "Arslanbob" } },
];

export const experiences: Experience[] = [
  { id: "e1", title: { en: "Kyrgyz cuisine", ru: "Кыргызская кухня" }, text: { en: "Beshbarmak, kuurdak, boorsok, kumis and the southern plov culture.", ru: "Бешбармак, куурдак, боорсоки, кымыз и южная культура плова." }, photo: { wiki: [{ lang: "en", title: "Beshbarmak" }], alt: "Beshbarmak" } },
  { id: "e2", title: { en: "Life in a yurt", ru: "Жизнь в юрте" }, text: { en: "The boz üy and its tündük crown — a symbol on the national flag.", ru: "Боз үй и его тюндюк — символ на государственном флаге." }, photo: { wiki: [{ lang: "en", title: "Yurt" }], alt: "Yurt" } },
  { id: "e3", title: { en: "Felt crafts", ru: "Войлочные ремёсла" }, text: { en: "Shyrdak and ala-kiyiz carpets made by women's cooperatives in Kochkor and Naryn.", ru: "Шырдаки и ала-кийизы, которые делают женские кооперативы Кочкора и Нарына." }, photo: { wiki: [{ lang: "en", title: "Shyrdak" }], alt: "Shyrdak" } },
  { id: "e4", title: { en: "Nomad games", ru: "Игры кочевников" }, text: { en: "Kok-boru, er enish and eagle hunting shows during festivals.", ru: "Кок-бору, эр эниш и показы охоты с беркутом на праздниках." }, photo: { wiki: [{ lang: "en", title: "Kok-boru" }, { lang: "en", title: "Buzkashi" }], alt: "Kok-boru" } },
  { id: "e5", title: { en: "The Manas epic", ru: "Эпос «Манас»" }, text: { en: "Hear a manaschi recite the epic — one of the longest in the world.", ru: "Послушайте манасчи — исполнителя одного из самых длинных эпосов мира." }, photo: { wiki: [{ lang: "en", title: "Epic of Manas" }], alt: "Manas" } },
  { id: "e6", title: { en: "Festivals", ru: "Фестивали" }, text: { en: "Nooruz in March, summer jailoo festivals and the World Nomad Games (dates vary).", ru: "Нооруз в марте, летние фестивали на жайлоо и Всемирные игры кочевников (даты меняются)." }, photo: { wiki: [{ lang: "en", title: "World Nomad Games" }], alt: "Festival" } },
];
