import "dotenv/config";
import { expect, test } from "@playwright/test";
import { prisma } from "../../app/lib/prisma";

const email = `e2e-${Date.now()}@example.test`;
const password = "E2ePass_2026!";

test.afterAll(async () => {
    await prisma.user.deleteMany({ where: { email } });
    await prisma.$disconnect();
});

test("регистрация, избранное и выход", async ({ page }) => {
    await page.goto("/auth/register");
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Имя").fill("Тест");
    await page.getByLabel("Фамилия").fill("Лабы");
    await page.getByLabel("Дата рождения").fill("2000-01-01");
    await page.getByLabel("Пароль", { exact: true }).fill(password);
    await page.getByLabel("Повторите пароль").fill(password);
    await page.getByRole("checkbox").check();
    await page.getByRole("button", { name: "Зарегистрироваться" }).click();

    await expect(page).toHaveURL(/\/cabinet$/);
    await expect(page.getByText("Здравствуйте, Тест Лабы")).toBeVisible();

    await page.goto("/gallery");
    await page.getByRole("button", { name: /Точка Кипения/ }).click();
    await page.getByRole("button", { name: "Добавить в избранное" }).click();
    await expect(page.getByRole("button", { name: "Убрать из избранного" })).toBeVisible();

    await page.reload();
    await page.getByRole("button", { name: /Точка Кипения/ }).click();
    await expect(page.getByRole("button", { name: "Убрать из избранного" })).toBeVisible();

    await page.goto("/cabinet");
    await page.getByRole("button", { name: "Выйти" }).click();
    await expect(page.getByText("Войдите или зарегистрируйтесь")).toBeVisible();
});
