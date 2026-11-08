"use client";

import Link from "next/link";
import { useAuth } from "../../providers/AuthProvider";
import styles from "./Header.module.css";

const AccountLink = () => {
    const { user, status } = useAuth();

    if (status === "loading") {
        return <span className={styles.header__button}>…</span>;
    }

    if (user) {
        return (
            <Link
                href="/cabinet"
                className={styles.header__button}
            >
                {user.name}
            </Link>
        );
    }

    return (
        <Link
            href="/auth/login"
            className={styles.header__button}
        >
            Вход
        </Link>
    );
};

export default AccountLink;
