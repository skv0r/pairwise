import { chromium } from "@playwright/test";
import { readFileSync } from "node:fs";

const text = readFileSync("lab-evidence/tables.txt", "utf8") + "\n" + readFileSync("lab-evidence/counts.txt", "utf8");
const escaped = text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1000, height: 700 } });
await page.setContent(`<!doctype html><pre style="margin:0;padding:24px;background:#111;color:#d7ffd7;font:14px Consolas,monospace">${escaped}</pre>`);
await page.screenshot({ path: "lab-evidence/prisma-studio.png", fullPage: true });
await browser.close();
console.log("studio shot");
