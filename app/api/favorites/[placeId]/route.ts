// Защищает добавление и удаление избранного серверной проверкой пользователя.

import { NextResponse } from "next/server";
import { getCurrentUser } from "@/app/lib/current-user";
import { prisma } from "@/app/lib/prisma";

type RouteParams = {
    params: Promise<{ placeId: string }>;
};

const PLACE_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function missingPlace() {
    return NextResponse.json({ error: "Place not found" }, { status: 404 });
}

export async function POST(_request: Request, context: RouteParams) {
    const user = await getCurrentUser();

    if (!user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { placeId } = await context.params;

    if (!PLACE_ID.test(placeId)) {
        return missingPlace();
    }

    const place = await prisma.studyPlace.findUnique({
        where: { id: placeId },
        select: { id: true },
    });

    if (!place) {
        return NextResponse.json({ error: "Place not found" }, { status: 404 });
    }

    const favorite = await prisma.favoritePlace.upsert({
        where: { userId_placeId: { userId: user.id, placeId } },
        update: {},
        create: { userId: user.id, placeId },
    });

    return NextResponse.json({ favorite }, { status: 201 });
}

export async function DELETE(_request: Request, context: RouteParams) {
    const user = await getCurrentUser();

    if (!user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { placeId } = await context.params;

    if (!PLACE_ID.test(placeId)) {
        return missingPlace();
    }

    const result = await prisma.favoritePlace.deleteMany({
        where: { userId: user.id, placeId },
    });

    return NextResponse.json({ deleted: result.count });
}
