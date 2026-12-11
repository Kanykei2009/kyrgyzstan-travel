// Browser check of the running site. Usage: npm run build && npm start, then in another terminal:
//   npx playwright install chromium && npm run test:e2e   (BASE_URL defaults to http://localhost:3000)
import { chromium } from "playwright";
const B = process.env.BASE_URL ?? "http://localhost:3000";
const b = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
const res = []; const ok = (n, c) => res.push(`${c ? "PASS" : "FAIL"}  ${n}`);
const errs = [];
async function ctx(w = 1440, h = 900) {
  const c = await b.newContext({ viewport: { width: w, height: h } });
  await c.addInitScript(() => Object.defineProperty(navigator, "webdriver", { get: () => false }));
  const p = await c.newPage();
  p.on("pageerror", (e) => errs.push(e.message));
  return p;
}
const p = await ctx();
// 1. first visit: role chooser → tourist → register
await p.goto(B + "/ru", { waitUntil: "networkidle" });
const modal = p.getByRole("dialog");
ok("Окно «Кто вы?» при первом визите", await modal.isVisible().catch(() => false));
await p.getByRole("button", { name: "Продолжить как турист" }).click();
await p.waitForURL(/register/); ok("Выбор роли ведёт на регистрацию", p.url().includes("/ru/register"));
await p.locator("#name").fill("Айдана");
await p.locator("#email").fill("aidana@example.com");
await p.locator("#password").fill("secret123");
await p.locator("#confirmPassword").fill("secret12");
await p.locator("#country").selectOption("KG");
await p.locator("form").getByRole("checkbox").check();
await p.getByRole("button", { name: /Создать/ }).click();
ok("Валидация: пароли не совпадают", await p.getByText(/не совпадают/).isVisible());
await p.locator("#confirmPassword").fill("secret123");
await p.getByRole("button", { name: /Создать/ }).click();
await p.waitForURL(/tourist-dashboard/, { timeout: 10000 }).catch(() => {});
ok("Регистрация → кабинет туриста", p.url().includes("tourist-dashboard"));
try {
// 2. navigation
await p.goto(B + "/ru", { waitUntil: "networkidle" });
await p.getByRole("navigation").getByRole("link", { name: "Области" }).first().click();
await p.waitForURL(/\/ru\/regions$/); ok("Меню → Области", true);
await p.getByRole("link", { name: /Нарынская/ }).first().click();
await p.waitForURL(/regions\/naryn/); ok("Карточка → страница Нарынской области", true);
// 3. language switch keeps page
await p.getByRole("button", { name: "Язык" }).first().click();
await p.getByRole("option", { name: /English/ }).click();
await p.waitForURL(/\/en\/regions\/naryn/); ok("Смена языка ru→en на той же странице", true);
await p.getByRole("button", { name: "Language" }).first().click();
await p.getByRole("option", { name: /العربية/ }).click();
await p.waitForURL(/\/ar\/regions\/naryn/);
ok("Арабский: dir=rtl", (await p.locator("html").getAttribute("dir")) === "rtl");
await p.goto(B + "/", { waitUntil: "networkidle" });
ok("Выбор языка запоминается (/ → /ar)", p.url().includes("/ar"));
// 4. map: click region polygon → region page
await p.goto(B + "/ru/map", { waitUntil: "networkidle" }); await p.waitForTimeout(1500);
ok("Карта Leaflet: 7 областей + маркеры", (await p.locator(".leaflet-overlay-pane path").count()) >= 7 && (await p.locator(".kt-pin").count()) > 50);
await p.getByRole("button", { name: /Музеи/ }).click(); await p.waitForTimeout(400);
const pinsAfter = await p.locator(".kt-pin").count();
ok(`Фильтр категории меняет маркеры (сейчас ${pinsAfter})`, pinsAfter < 82);
await p.getByPlaceholder("Поиск на карте…").fill("Бурана"); await p.waitForTimeout(400);
ok("Поиск по карте", await p.getByText("Башня Бурана").first().isVisible());
await p.goto(B + "/ru/regions", { waitUntil: "networkidle" }); await p.waitForTimeout(1500);
const box = await p.locator(".leaflet-overlay-pane path").nth(2).boundingBox();
await p.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
await p.waitForURL(/regions\/[a-z-]+$/, { timeout: 8000 }).catch(() => {});
ok("Клик по области на карте → страница области: " + p.url().split("/").pop(), /regions\/[a-z-]+$/.test(p.url()));
// 5. catalogs
await p.goto(B + "/ru/hotels", { waitUntil: "networkidle" });
const before = await p.locator("article").count();
await p.getByRole("button", { name: "Хостел" }).click(); await p.waitForTimeout(400);
const after = await p.locator("article").count();
ok(`Каталог отелей: фильтр «Хостел» ${before} → ${after}`, after > 0 && after < before);
await p.goto(B + "/ru/restaurants", { waitUntil: "networkidle" }); ok("Каталог ресторанов", (await p.locator("article").count()) > 0);
await p.goto(B + "/ru/destinations", { waitUntil: "networkidle" }); ok("Каталог достопримечательностей", (await p.locator("article").count()) > 10);
// 6. AI assistant
await p.goto(B + "/ru/ai-assistant", { waitUntil: "networkidle" });
await p.getByPlaceholder(/Спросите/).fill("Куда поехать на выходные из Бишкека вдвоём?");
await p.keyboard.press("Enter"); await p.waitForTimeout(2500);
ok("AI-гид отвечает (демо, с бюджетом)", await p.getByText(/Ориентировочный бюджет/).first().isVisible());
// 7. entrepreneur: add business → pending; confirm prices
await p.goto(B + "/ru/login", { waitUntil: "networkidle" });
await p.getByRole("button", { name: /предприниматель/i }).first().click(); await p.waitForTimeout(1500);
await p.goto(B + "/ru/entrepreneur-dashboard#prices", { waitUntil: "networkidle" });
await p.getByRole("checkbox").check(); await p.getByRole("button", { name: "Подтвердить цены" }).last().click(); await p.waitForTimeout(500);
ok("Подтверждение цен → «Недавно проверено»", (await p.getByText("Недавно проверено").count()) >= 2);
await p.goto(B + "/ru/entrepreneur-dashboard#add", { waitUntil: "networkidle" });
ok("Форма добавления организации открыта", await p.locator("form").first().isVisible());
// 7b. submit → admin approves → appears in the public catalog and on its own page
await p.locator("#bf-name").fill("E2E Тестовый отель");
await p.locator("#bf-type").selectOption("hotel");
await p.locator("#bf-region").selectOption("naryn");
await p.locator("#bf-description").fill("Тестовая организация, созданная автоматическим сценарием.");
await p.locator("#bf-city").fill("Нарын"); await p.locator("#bf-address").fill("Демо-адрес для теста");
await p.locator("#bf-lat").fill("41.43"); await p.locator("#bf-lng").fill("76");
await p.locator("#bf-priceMin").fill("2000"); await p.locator("#bf-priceMax").fill("4000");
await p.getByRole("button", { name: "Отправить на модерацию" }).click(); await p.waitForTimeout(600);
ok("Новая организация → «На модерации»", (await p.getByText("E2E Тестовый отель").count()) > 0);
await p.goto(B + "/ru/hotels", { waitUntil: "networkidle" });
ok("До одобрения организации нет в каталоге", (await p.getByText("E2E Тестовый отель").count()) === 0);
await p.goto(B + "/ru/login", { waitUntil: "networkidle" });
await p.getByRole("button", { name: /администратор/i }).first().click(); await p.waitForTimeout(1500);
await p.goto(B + "/ru/admin", { waitUntil: "networkidle" });
const card = p.locator("div", { has: p.getByText("E2E Тестовый отель", { exact: true }) }).filter({ has: p.getByRole("button", { name: "Одобрить" }) }).last();
await card.getByRole("button", { name: "Одобрить" }).click(); await p.waitForTimeout(500);
await p.getByRole("button", { name: /Проверка цен/ }).first().click(); await p.waitForTimeout(300);
ok("Модератор видит очередь проверки цен", (await p.getByRole("button", { name: "Подтвердить цены как модератор" }).count()) > 0);
await p.goto(B + "/ru/hotels", { waitUntil: "networkidle" });
ok("После одобрения организация в каталоге с пометкой", (await p.getByText("E2E Тестовый отель").count()) > 0 && (await p.getByText("Добавлено предпринимателем").count()) > 0);
await p.getByRole("link", { name: "E2E Тестовый отель" }).first().click(); await p.waitForURL(/listing\?id=/, { timeout: 8000 }).catch(() => {});
ok("Страница добавленной организации открывается", await p.getByText("E2E Тестовый отель").first().isVisible());
} catch (e) { ok('ОШИБКА СЦЕНАРИЯ: ' + e.message.split('\n')[0], false); }
// 8. mobile
const m = await ctx(390, 844);
await m.goto(B + "/ru", { waitUntil: "networkidle" });
await m.getByRole("button", { name: "Пока просто посмотрю" }).click().catch(() => {});
await m.getByRole("button", { name: "Меню" }).click(); await m.waitForTimeout(400);
ok("Мобильное меню открывается", await m.getByRole("dialog").getByRole("link", { name: "Карта" }).isVisible());
const sw = await m.evaluate(() => document.documentElement.scrollWidth);
ok(`Нет горизонтальной прокрутки на 390px (ширина ${sw})`, sw <= 390);
console.log(res.join("\n")); console.log("JS errors:", errs.length ? errs : "нет");
await b.close();
process.exit(res.some((r) => r.startsWith("FAIL")) || errs.length ? 1 : 0);
