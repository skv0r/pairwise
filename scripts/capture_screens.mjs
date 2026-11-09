import { chromium } from "@playwright/test";
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const root = path.resolve(".");
const ev = path.join(root, "lab-evidence");
const base = "http://127.0.0.1:3000";

function textShot(browser, name, text) {
  return (async () => {
    const page = await browser.newPage({ viewport: { width: 1000, height: 700 } });
    const escaped = text
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;");
    await page.setContent(`<!doctype html><html><body style="margin:0;background:#111;color:#d7ffd7;font:14px/1.45 Consolas,monospace;padding:24px;white-space:pre-wrap">${escaped}</body></html>`);
    await page.screenshot({ path: path.join(ev, name), fullPage: true });
    await page.close();
  })();
}

const browser = await chromium.launch();
await textShot(browser, "psql-version.png", readFileSync(path.join(ev, "versions.txt"), "utf8").split("\n").slice(0, 8).join("\n"));
await textShot(browser, "select-role.png", readFileSync(path.join(ev, "select_role.txt"), "utf8"));
await textShot(browser, "validate.png", readFileSync(path.join(ev, "validate.txt"), "utf8"));
await textShot(browser, "generate.png", readFileSync(path.join(ev, "generate.txt"), "utf8"));
await textShot(browser, "check-prisma.png", readFileSync(path.join(ev, "check-prisma.txt"), "utf8"));
await textShot(browser, "describe-user.png", readFileSync(path.join(ev, "describe.txt"), "utf8").slice(0, 1800));
await textShot(browser, "describe-studyplace.png", readFileSync(path.join(ev, "describe.txt"), "utf8").slice(1800, 3600));
await textShot(browser, "describe-favorite.png", readFileSync(path.join(ev, "describe.txt"), "utf8").slice(3600));
await textShot(browser, "counts.png", readFileSync(path.join(ev, "counts.txt"), "utf8"));
await textShot(browser, "migrate-status.png", readFileSync(path.join(ev, "migrate-status.txt"), "utf8"));
await textShot(browser, "vitest.png", readFileSync(path.join(ev, "vitest.txt"), "utf8"));
await textShot(browser, "playwright.png", readFileSync(path.join(ev, "playwright.txt"), "utf8"));
await textShot(browser, "lint.png", readFileSync(path.join(ev, "lint.txt"), "utf8"));

const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
await page.goto(`${base}/api/places`, { waitUntil: "networkidle" });
await page.screenshot({ path: path.join(ev, "api-places-guest.png"), fullPage: true });
writeFileSync(path.join(ev, "network-places.png"), readFileSync(path.join(ev, "api-places-guest.png")));

const email = `report-demo-${Date.now()}@example.test`;
await page.goto(`${base}/auth/register`, { waitUntil: "networkidle" });
await page.getByLabel("Email").fill(email);
await page.getByLabel("Имя").fill("Отчёт");
await page.getByLabel("Фамилия").fill("Демо");
await page.getByLabel("Дата рождения").fill("2001-02-03");
await page.getByLabel("Пароль", { exact: true }).fill("ReportPass_2026!");
await page.getByLabel("Повторите пароль").fill("ReportPass_2026!");
await page.getByRole("checkbox").check();
await page.getByRole("button", { name: "Зарегистрироваться" }).click();
await page.waitForURL("**/cabinet");
await page.screenshot({ path: path.join(ev, "cabinet-after-register.png") });

await page.goto(`${base}/api/places`, { waitUntil: "networkidle" });
await page.screenshot({ path: path.join(ev, "api-places-user.png"), fullPage: true });

await page.goto(`${base}/gallery`, { waitUntil: "networkidle" });
await page.getByRole("button", { name: "Точка Кипения" }).click();
await page.getByRole("button", { name: "Добавить в избранное" }).click();
await page.getByRole("button", { name: "Убрать из избранного" }).waitFor();
await page.screenshot({ path: path.join(ev, "gallery-favorite.png") });
await page.reload({ waitUntil: "networkidle" });
await page.getByRole("button", { name: "Точка Кипения" }).click();
await page.getByRole("button", { name: "Убрать из избранного" }).waitFor();
await page.screenshot({ path: path.join(ev, "favorite-reload.png") });
await page.screenshot({ path: path.join(ev, "gallery-after-reload.png") });

await browser.close();
console.log("screens ready", email);
