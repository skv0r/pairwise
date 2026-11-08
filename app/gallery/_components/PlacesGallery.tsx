"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { toGallerySpot, type GallerySpot, type PlaceCard } from "../../lib/place";
import { useAuth } from "../../providers/AuthProvider";
import PhotoMap from "./PhotoMap";
import PhotoModal from "./PhotoModal";
import styles from "./PlacesGallery.module.css";

type LoadStatus = "loading" | "error" | "empty" | "ready";

const PlacesGallery = () => {
    const { status: authStatus, user, refresh } = useAuth();
    const [spots, setSpots] = useState<GallerySpot[]>([]);
    const [favoriteIds, setFavoriteIds] = useState<Set<string>>(() => new Set());
    const [loadStatus, setLoadStatus] = useState<LoadStatus>("loading");
    const [selected, setSelected] = useState<GallerySpot | null>(null);
    const [returnFocusTo, setReturnFocusTo] = useState<HTMLButtonElement | null>(null);
    const [pendingId, setPendingId] = useState<string | null>(null);
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        if (authStatus === "loading") {
            return;
        }

        const controller = new AbortController();

        fetch("/api/places", {
            credentials: "same-origin",
            signal: controller.signal,
        })
            .then(async (response) => {
                if (!response.ok) {
                    throw new Error("load");
                }

                const body = await response.json() as { places: PlaceCard[] };
                setSpots(body.places.map(toGallerySpot));
                setFavoriteIds(new Set(
                    body.places.filter((place) => place.isFavorite).map((place) => place.id),
                ));
                setLoadStatus(body.places.length === 0 ? "empty" : "ready");
            })
            .catch((error: unknown) => {
                if (error instanceof DOMException && error.name === "AbortError") {
                    return;
                }

                setSpots([]);
                setFavoriteIds(new Set());
                setLoadStatus("error");
            });

        return () => controller.abort();
    }, [attempt, authStatus, user?.id]);

    function openFromCard(spot: GallerySpot, button: HTMLButtonElement) {
        setReturnFocusTo(button);
        setSelected(spot);
    }

    const openFromMap = useCallback((spot: GallerySpot) => {
        setReturnFocusTo(null);
        setSelected(spot);
    }, []);

    function closeModal() {
        setSelected(null);
    }

    async function toggleFavorite(id: string) {
        if (pendingId) {
            return;
        }

        setPendingId(id);
        const isFavorite = favoriteIds.has(id);
        const response = await fetch(`/api/favorites/${id}`, {
            method: isFavorite ? "DELETE" : "POST",
            credentials: "same-origin",
        });

        if (response.ok) {
            setFavoriteIds((current) => {
                const next = new Set(current);

                if (isFavorite) {
                    next.delete(id);
                } else {
                    next.add(id);
                }

                return next;
            });
        } else if (response.status === 401) {
            await refresh();
        }

        setPendingId(null);
    }

    const note = loadStatus === "loading"
        ? "Загрузка площадок…"
        : loadStatus === "error"
            ? "Не удалось загрузить площадки."
            : loadStatus === "empty"
                ? "Площадок пока нет."
                : "Избранное сохраняется в базе и остаётся после обновления страницы.";

    return (
        <>
            {loadStatus === "ready" ? (
                <ul className={styles.gallery__grid}>
                    {spots.map((spot) => (
                        <li
                            key={spot.id}
                            className={styles.gallery__item}
                        >
                            <button
                                className={styles.gallery__card}
                                type="button"
                                onClick={(event) => openFromCard(spot, event.currentTarget)}
                            >
                                <span className={styles.gallery__media}>
                                    <Image
                                        src={spot.image}
                                        alt={spot.imageAlt}
                                        fill
                                        sizes="(max-width: 700px) 100vw, 33vw"
                                        className={styles.gallery__image}
                                    />
                                </span>
                                <span className={styles.gallery__name}>{spot.name}</span>
                                <span className={styles.gallery__text}>{spot.description}</span>
                            </button>
                        </li>
                    ))}
                </ul>
            ) : null}

            <p className={styles.gallery__note}>{note}</p>
            {loadStatus === "error" ? (
                <button
                    className={styles.gallery__card}
                    type="button"
                    onClick={() => {
                        setLoadStatus("loading");
                        setAttempt((current) => current + 1);
                    }}
                >
                    Повторить
                </button>
            ) : null}

            {loadStatus === "ready" ? (
                <PhotoMap
                    spots={spots}
                    onSelect={openFromMap}
                />
            ) : null}

            {selected ? (
                <PhotoModal
                    spot={selected}
                    isFavorite={favoriteIds.has(selected.id)}
                    isPending={pendingId === selected.id}
                    onToggleFavorite={() => {
                        void toggleFavorite(selected.id);
                    }}
                    onClose={closeModal}
                    returnFocusTo={returnFocusTo}
                />
            ) : null}
        </>
    );
};

export default PlacesGallery;
