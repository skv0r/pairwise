// Общие типы площадки для серверного ответа и клиентской галереи.

export type PlaceCard = {
    id: string;
    slug: string;
    title: string;
    summary: string;
    address: string;
    image: string;
    imageAlt: string;
    latitude: number;
    longitude: number;
    isFavorite: boolean;
};

export type GallerySpot = {
    id: string;
    name: string;
    city: string;
    adress: string;
    description: string;
    image: string;
    imageAlt: string;
    latitude: number;
    longitude: number;
};

const cityPrefix = "Санкт-Петербург, ";

export function toGallerySpot(place: PlaceCard): GallerySpot {
    const adress = place.address.startsWith(cityPrefix)
        ? place.address.slice(cityPrefix.length)
        : place.address;

    return {
        id: place.id,
        name: place.title,
        city: "Санкт-Петербург",
        adress,
        description: place.summary,
        image: place.image,
        imageAlt: place.imageAlt,
        latitude: place.latitude,
        longitude: place.longitude,
    };
}
