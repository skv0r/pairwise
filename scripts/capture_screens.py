# -*- coding: utf-8 -*-
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
EV = ROOT / "lab-evidence"
EV.mkdir(exist_ok=True)
BASE = "http://127.0.0.1:3000"


def main() -> None:
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch()
        page = browser.new_page(viewport={"width": 1280, "height": 900})
        page.goto(f"{BASE}/api/places", wait_until="networkidle")
        page.screenshot(path=str(EV / "api-places-guest.png"), full_page=True)

        page.goto(f"{BASE}/auth/register", wait_until="networkidle")
        email = "report-demo@example.test"
        page.get_by_label("Email").fill(email)
        page.get_by_label("Имя").fill("Отчёт")
        page.get_by_label("Фамилия").fill("Демо")
        page.get_by_label("Дата рождения").fill("2001-02-03")
        page.get_by_label("Пароль", exact=True).fill("ReportPass_2026!")
        page.get_by_label("Повторите пароль").fill("ReportPass_2026!")
        page.get_by_role("checkbox").check()
        page.get_by_role("button", name="Зарегистрироваться").click()
        page.wait_for_url("**/cabinet")
        page.screenshot(path=str(EV / "cabinet-after-register.png"))

        page.goto(f"{BASE}/api/places", wait_until="networkidle")
        page.screenshot(path=str(EV / "api-places-user.png"), full_page=True)

        page.goto(f"{BASE}/gallery", wait_until="networkidle")
        page.get_by_role("button", name="Точка Кипения").click()
        page.get_by_role("button", name="Добавить в избранное").click()
        page.get_by_role("button", name="Убрать из избранного").wait_for()
        page.screenshot(path=str(EV / "gallery-favorite.png"))
        page.reload(wait_until="networkidle")
        page.get_by_role("button", name="Точка Кипения").click()
        page.get_by_role("button", name="Убрать из избранного").wait_for()
        page.screenshot(path=str(EV / "gallery-after-reload.png"))

        browser.close()
    print("screens ready")


if __name__ == "__main__":
    main()
