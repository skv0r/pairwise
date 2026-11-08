import { describe, expect, it } from "vitest";
import { normalizeEmail, validateRegistration } from "../../app/lib/validation";

const validRegistration = {
    name: "Иван Петров",
    email: "ivan@example.test",
    password: "StudyPass_2026!",
    confirmPassword: "StudyPass_2026!",
};

describe("normalizeEmail", () => {
    it("обрезает пробелы и приводит адрес к нижнему регистру", () => {
        expect(normalizeEmail("  Student@Example.TEST ")).toBe("student@example.test");
    });
});

describe("validateRegistration", () => {
    it("принимает корректную регистрацию", () => {
        const result = validateRegistration(validRegistration);

        expect(result.errors).toEqual([]);
        expect(result.data).toEqual(validRegistration);
    });

    it("отклоняет пароль короче 8 символов", () => {
        const result = validateRegistration({
            ...validRegistration,
            password: "short",
            confirmPassword: "short",
        });

        expect(result.data).toBeNull();
        expect(result.errors).toContain("Пароль должен содержать не менее 8 символов");
    });

    it("отклоняет несовпадающие пароли", () => {
        const result = validateRegistration({
            ...validRegistration,
            confirmPassword: "OtherPass_2026!",
        });

        expect(result.data).toBeNull();
        expect(result.errors).toContain("Пароли не совпадают");
    });
});
