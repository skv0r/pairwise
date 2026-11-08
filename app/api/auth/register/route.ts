// Регистрирует пользователя, хеширует пароль и создаёт cookie-сессию.

import { Prisma } from "@prisma/client";
import { hash } from "bcrypt";
import { NextResponse } from "next/server";
import { createSession } from "@/app/lib/auth";
import { prisma } from "@/app/lib/prisma";
import { validateRegistration } from "@/app/lib/validation";

export const runtime = "nodejs";

async function readBody(request: Request): Promise<unknown | Response> {
    try {
        return await request.json();
    } catch {
        return NextResponse.json(
            { errors: ["Некорректный JSON"] },
            { status: 400 },
        );
    }
}

export async function POST(request: Request) {
    try {
        const body = await readBody(request);

        if (body instanceof Response) {
            return body;
        }

        const validation = validateRegistration(body);

        if (!validation.data) {
            return NextResponse.json(
                { errors: validation.errors },
                { status: 400 },
            );
        }

        const { name, email, password } = validation.data;
        const passwordHash = await hash(password, 12);
        const user = await prisma.user.create({
            data: { name, email, passwordHash },
            select: { id: true, name: true, email: true },
        });

        await createSession({ userId: user.id, name: user.name });

        return NextResponse.json({ user }, { status: 201 });
    } catch (error) {
        if (
            error instanceof Prisma.PrismaClientKnownRequestError
            && error.code === "P2002"
        ) {
            return NextResponse.json(
                { errors: ["Этот email уже зарегистрирован"] },
                { status: 409 },
            );
        }

        return NextResponse.json(
            { errors: ["Внутренняя ошибка сервера"] },
            { status: 500 },
        );
    }
}
