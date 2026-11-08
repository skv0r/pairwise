"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { createPortal } from "react-dom";
import type { GallerySpot } from "../../lib/place";
import { useAuth } from "../../providers/AuthProvider";
import styles from "./PhotoModal.module.css";

type PhotoModalProps = Readonly<{
    spot: GallerySpot;
    isFavorite: boolean;
    isPending: boolean;
    onToggleFavorite: () => void;
    onClose: () => void;
    returnFocusTo: HTMLElement | null;
}>;

const focusableSelector = [
    "a[href]",
    "button:not([disabled])",
    "input:not([disabled])",
    "select:not([disabled])",
    "textarea:not([disabled])",
    "[tabindex]:not([tabindex=\"-1\"])",
].join(",");

const PhotoModal = ({
    spot,
    isFavorite,
    isPending,
    onToggleFavorite,
    onClose,
    returnFocusTo,
}: PhotoModalProps) => {
    const { user } = useAuth();
    const dialogRef = useRef<HTMLDivElement>(null);
    const closeButtonRef = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        const previousOverflow = document.documentElement.style.overflow;
        document.documentElement.style.overflow = "hidden";
        closeButtonRef.current?.focus();

        function handleEscape(event: KeyboardEvent) {
            if (event.key === "Escape") {
                onClose();
            }
        }

        window.addEventListener("keydown", handleEscape);

        return () => {
            window.removeEventListener("keydown", handleEscape);
            document.documentElement.style.overflow = previousOverflow;
            returnFocusTo?.focus();
        };
    }, [onClose, returnFocusTo]);

    function keepFocusInside(event: ReactKeyboardEvent<HTMLDivElement>) {
        if (event.key !== "Tab") {
            return;
        }

        const focusable = Array.from(
            dialogRef.current?.querySelectorAll<HTMLElement>(focusableSelector) ?? [],
        );

        if (focusable.length === 0) {
            event.preventDefault();
            return;
        }

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
        }
    }

    return createPortal(
        <div
            className={styles.modal__overlay}
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) {
                    onClose();
                }
            }}
        >
            <div
                ref={dialogRef}
                className={styles.modal__dialog}
                role="dialog"
                aria-modal="true"
                aria-labelledby="spot-modal-title"
                onKeyDown={keepFocusInside}
            >
                <button
                    ref={closeButtonRef}
                    className={styles.modal__close}
                    type="button"
                    aria-label="Закрыть окно"
                    onClick={onClose}
                >
                    ×
                </button>
                <h2
                    id="spot-modal-title"
                    className={styles.modal__title}
                >
                    {spot.name}
                </h2>
                <div className={styles.modal__media}>
                    <Image
                        src={spot.image}
                        alt={spot.imageAlt}
                        fill
                        sizes="(max-width: 700px) calc(100vw - 3rem), 45rem"
                        className={styles.modal__image}
                    />
                </div>
                <p className={styles.modal__text}>{spot.description}</p>
                <p className={styles.modal__address}>
                    {spot.city}, {spot.adress}
                </p>
                {user ? (
                    <button
                        className={styles.modal__action}
                        type="button"
                        disabled={isPending}
                        onClick={onToggleFavorite}
                    >
                        {isFavorite ? "Убрать из избранного" : "Добавить в избранное"}
                    </button>
                ) : (
                    <Link
                        href="/auth/login"
                        className={styles.modal__action}
                    >
                        Войдите, чтобы сохранить площадку
                    </Link>
                )}
            </div>
        </div>,
        document.body,
    );
};

export default PhotoModal;
