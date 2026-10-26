"use client";

import Image from "next/image";
import { useCallback, useState } from "react";
import { spots, type SpotType } from "../../data/spots";
import PhotoMap from "./PhotoMap";
import PhotoModal from "./PhotoModal";
import styles from "./PlacesGallery.module.css";

const PlacesGallery = () => {
    const [selected, setSelected] = useState<SpotType | null>(null);
    const [favoriteIds, setFavoriteIds] = useState<Set<string>>(() => new Set());
    const [returnFocusTo, setReturnFocusTo] = useState<HTMLButtonElement | null>(null);

    function openFromCard(spot: SpotType, button: HTMLButtonElement) {
        setReturnFocusTo(button);
        setSelected(spot);
    }

    const openFromMap = useCallback((spot: SpotType) => {
        setReturnFocusTo(null);
        setSelected(spot);
    }, []);

    function closeModal() {
        setSelected(null);
    }

    function toggleFavorite(id: string) {
        setFavoriteIds((current) => {
            const next = new Set(current);

            if (next.has(id)) {
                next.delete(id);
            } else {
                next.add(id);
            }

            return next;
        });
    }

    return (
        <>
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

            <p className={styles.gallery__note}>
                Избранное хранится только до обновления страницы.
            </p>

            <PhotoMap
                spots={spots}
                onSelect={openFromMap}
            />

            {selected ? (
                <PhotoModal
                    spot={selected}
                    isFavorite={favoriteIds.has(String(selected.id))}
                    onToggleFavorite={() => toggleFavorite(String(selected.id))}
                    onClose={closeModal}
                    returnFocusTo={returnFocusTo}
                />
            ) : null}
        </>
    );
};

export default PlacesGallery;
