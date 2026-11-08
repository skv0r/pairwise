// Проверяет email и пароль, затем создаёт сессию пользователя.

import { compare } from "bcrypt";
import { NextResponse } from "next/server";
import { createSession } from "@/app/lib/auth";
import { prisma } from "@/app/lib/prisma";
import { normalizeEmail } from "@/app/lib/validation";

export const runtime = "nodejs";

export async function POST(request: Request) {
    try {
        let body: Record<string, unknown>;

        try {
            body = await request.json() as Record<string, unknown>;
        } catch {
            return NextResponse.json(
                { errors: ["Некорректный JSON"] },
                { status: 400 },
            );
        }

        const email = normalizeEmail(body.email);
        const password = String(body.password ?? "");

        if (!email || !password) {
            return NextResponse.json(
                { errors: ["Заполните email и пароль"] },
                { status: 400 },
            );
        }

        const account = await prisma.user.findUnique({ where: { email } });

        if (!account || !(await compare(password, account.passwordHash))) {
            return NextResponse.json(
                { errors: ["Неверный email или пароль"] },
                { status: 401 },
            );
        }

        await createSession({ userId: account.id, name: account.name });

        return NextResponse.json({
            user: {
                id: account.id,
                name: account.name,
                email: account.email,
            },
        });
    } catch {
        return NextResponse.json(
            { errors: ["Внутренняя ошибка сервера"] },
            { status: 500 },
        );
    }
}
