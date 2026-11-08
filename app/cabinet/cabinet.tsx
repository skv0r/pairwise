"use client";

import Link from "next/link";
import { useAuth } from "../providers/AuthProvider";
import styles from "./cabinet.module.css";

const CabinetView = () => {
    const { user, status, logout } = useAuth();

    if (status === "loading") {
        return (
            <main className={`${styles.cabinet} container`}>
                <h1 className={styles.cabinet__title}>Личный кабинет</h1>
                <p className={styles.cabinet__text}>Загрузка…</p>
            </main>
        );
    }

    if (!user) {
        return (
            <main className={`${styles.cabinet} container`}>
                <h1 className={styles.cabinet__title}>Личный кабинет</h1>
                <p className={styles.cabinet__text}>
                    Войдите или зарегистрируйтесь, чтобы открыть кабинет.
                </p>
                <div className={styles.cabinet__actions}>
                    <Link
                        href="/auth/login"
                        className={styles.cabinet__link}
                    >
                        Вход
                    </Link>
                    <Link
                        href="/auth/register"
                        className={styles.cabinet__link}
                    >
                        Регистрация
                    </Link>
                </div>
            </main>
        );
    }

    return (
        <main className={`${styles.cabinet} container`}>
            <h1 className={styles.cabinet__title}>Личный кабинет</h1>
            <p className={styles.cabinet__text}>
                Здравствуйте, {user.name}
            </p>
            <p className={styles.cabinet__email}>{user.email}</p>
            <button
                type="button"
                className={styles.cabinet__logout}
                onClick={logout}
            >
                Выйти
            </button>
        </main>
    );
};

export default CabinetView;
