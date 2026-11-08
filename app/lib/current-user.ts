// Проверяет сессию и загружает актуального пользователя из базы.

import { readSession } from "./auth";
import { prisma } from "./prisma";

export async function getCurrentUser() {
    const session = await readSession();

    if (!session) {
        return null;
    }

    return prisma.user.findUnique({
        where: { id: session.userId },
        select: {
            id: true,
            name: true,
            email: true,
        },
    });
}
