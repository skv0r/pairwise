"use client";

import { useEffect, useRef, useState } from "react";
import type { GallerySpot } from "../../lib/place";
import styles from "./PhotoMap.module.css";

type Coordinates = [number, number];

type YandexPlacemark = {
    events: {
        add: (eventName: string, handler: () => void) => void;
    };
};

type YandexMap = {
    geoObjects: {
        add: (placemark: YandexPlacemark) => void;
    };
    destroy: () => void;
};

type YandexMapsApi = {
    ready: (callback: () => void) => void;
    Map: new (
        container: HTMLElement,
        state: { center: Coordinates; zoom: number; controls: string[] },
    ) => YandexMap;
    Placemark: new (
        coordinates: Coordinates,
        properties: { hintContent: string; balloonContent: string },
        options: { preset: string; iconColor: string },
    ) => YandexPlacemark;
};

declare global {
    interface Window {
        ymaps?: YandexMapsApi;
    }
}

const scriptId = "pairwise-yandex-maps";
let mapsPromise: Promise<YandexMapsApi> | null = null;

function loadMaps(apiKey: string): Promise<YandexMapsApi> {
    if (window.ymaps) {
        return new Promise((resolve) => {
            window.ymaps?.ready(() => resolve(window.ymaps as YandexMapsApi));
        });
    }

    if (mapsPromise) {
        return mapsPromise;
    }

    mapsPromise = new Promise((resolve, reject) => {
        function resolveWhenReady() {
            if (!window.ymaps) {
                mapsPromise = null;
                reject(new Error("Yandex Maps API is unavailable"));
                return;
            }

            window.ymaps.ready(() => resolve(window.ymaps as YandexMapsApi));
        }

        const existing = document.getElementById(scriptId) as HTMLScriptElement | null;

        if (existing) {
            existing.addEventListener("load", resolveWhenReady, { once: true });
            existing.addEventListener("error", () => reject(new Error("Map script error")), {
                once: true,
            });
            return;
        }

        const script = document.createElement("script");
        script.id = scriptId;
        script.src = `https://api-maps.yandex.ru/2.1/?apikey=${encodeURIComponent(apiKey)}&lang=ru_RU`;
        script.async = true;
        script.addEventListener("load", resolveWhenReady, { once: true });
        script.addEventListener("error", () => {
            mapsPromise = null;
            reject(new Error("Map script error"));
        }, { once: true });
        document.head.appendChild(script);
    });

    return mapsPromise;
}

type PhotoMapProps = Readonly<{
    spots: GallerySpot[];
    onSelect: (spot: GallerySpot) => void;
}>;

const PhotoMap = ({ spots, onSelect }: PhotoMapProps) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const apiKey = process.env.NEXT_PUBLIC_YANDEX_MAPS_API_KEY ?? "";
    const [status, setStatus] = useState<"loading" | "ready" | "error" | "no-key">(
        apiKey ? "loading" : "no-key",
    );

    useEffect(() => {
        if (!apiKey) {
            return;
        }

        if (!containerRef.current || spots.length === 0) {
            return;
        }

        let disposed = false;
        let map: YandexMap | null = null;

        async function buildMap() {
            try {
                const ymaps = await loadMaps(apiKey);

                if (disposed || !containerRef.current) {
                    return;
                }

                map = new ymaps.Map(containerRef.current, {
                    center: [59.942, 30.3],
                    zoom: 12,
                    controls: ["zoomControl"],
                });

                spots.forEach((spot) => {
                    const placemark = new ymaps.Placemark(
                        [spot.latitude, spot.longitude],
                        {
                            hintContent: spot.name,
                            balloonContent: spot.adress,
                        },
                        {
                            preset: "islands#circleDotIcon",
                            iconColor: "#111111",
                        },
                    );

                    placemark.events.add("click", () => onSelect(spot));
                    map?.geoObjects.add(placemark);
                });

                setStatus("ready");
            } catch {
                if (!disposed) {
                    setStatus("error");
                }
            }
        }

        void buildMap();

        return () => {
            disposed = true;
            map?.destroy();
        };
    }, [apiKey, onSelect, spots]);

    return (
        <section
            className={styles.map}
            aria-labelledby="spot-map-title"
        >
            <h2
                id="spot-map-title"
                className={styles.map__title}
            >
                Карта площадок
            </h2>
            {status === "no-key" ? (
                <p className={styles.map__status}>
                    Карта не подключена: в .env.local нет ключа NEXT_PUBLIC_YANDEX_MAPS_API_KEY.
                </p>
            ) : null}
            {status === "error" ? (
                <p className={styles.map__status}>Не удалось загрузить карту.</p>
            ) : null}
            {status === "loading" ? (
                <p className={styles.map__status}>Карта загружается…</p>
            ) : null}
            <div
                ref={containerRef}
                className={styles.map__canvas}
                aria-label="Интерактивная карта площадок"
            />
        </section>
    );
};

export default PhotoMap;
