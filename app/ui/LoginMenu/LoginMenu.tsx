"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type SubmitEventHandler } from "react";
import { useAuth } from "../../providers/AuthProvider";
import Button from "../Button/Button";
import Input from "../Input/Input";
import styles from "./LoginMenu.module.css";

const LoginMenu = () => {
    const router = useRouter();
    const { login } = useAuth();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [pending, setPending] = useState(false);

    const handleSubmit: SubmitEventHandler<HTMLFormElement> = async (event) => {
        event.preventDefault();
        if (pending) {
            return;
        }

        setError("");
        setPending(true);
        const message = await login(email.trim(), password);

        if (message) {
            setError(message);
            setPending(false);
            return;
        }

        router.push("/cabinet");
    };

    return (
        <div className={styles.login}>
            <h1 className={styles.login__title}>Вход</h1>
            <form
                className={styles.login__form}
                onSubmit={handleSubmit}
            >
                <div className={styles.login__block}>
                    <Input
                        id="login-email"
                        name="email"
                        variant="email"
                        className={styles.login__item}
                        label="Email"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        required
                    />
                    <Input
                        id="login-password"
                        name="password"
                        variant="password"
                        className={styles.login__item}
                        label="Пароль"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        required
                    />
                    {error ? (
                        <p
                            className={styles.login__error}
                            role="alert"
                        >
                            {error}
                        </p>
                    ) : null}
                    <Input
                        id="login-remember"
                        name="remember"
                        variant="checkbox"
                        className={styles.login__item}
                        label="Запомнить логин и пароль"
                    />
                </div>
                <div className={styles.login__submit}>
                    <Button
                        type="submit"
                        disabled={pending}
                    >
                        Войти в аккаунт
                    </Button>
                </div>
                <Link
                    href="/auth/register"
                    className={styles.login__link}
                >
                    Регистрация
                </Link>
            </form>
        </div>
    );
};

export default LoginMenu;
