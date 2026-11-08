// Отдаёт площадки PairWise и отметку избранного текущего пользователя.

import { NextResponse } from "next/server";
import { getCurrentUser } from "@/app/lib/current-user";
import type { PlaceCard } from "@/app/lib/place";
import { prisma } from "@/app/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
    try {
        const user = await getCurrentUser();
        const [places, favorites] = await Promise.all([
            prisma.studyPlace.findMany({ orderBy: { title: "asc" } }),
            user
                ? prisma.favoritePlace.findMany({
                    where: { userId: user.id },
                    select: { placeId: true },
                })
                : Promise.resolve([]),
        ]);
        const favoriteIds = new Set(favorites.map((row) => row.placeId));
        const body: PlaceCard[] = places.map((place) => ({
            id: place.id,
            slug: place.slug,
            title: place.title,
            summary: place.summary,
            address: place.address,
            image: place.image,
            imageAlt: place.imageAlt,
            latitude: Number(place.latitude),
            longitude: Number(place.longitude),
            isFavorite: favoriteIds.has(place.id),
        }));

        return NextResponse.json({ places: body });
    } catch {
        return NextResponse.json(
            { error: "Не удалось загрузить площадки" },
            { status: 500 },
        );
    }
}
