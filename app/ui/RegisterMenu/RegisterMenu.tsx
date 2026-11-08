"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type SubmitEventHandler } from "react";
import { useAuth } from "../../providers/AuthProvider";
import Button from "../Button/Button";
import Input from "../Input/Input";
import styles from "./RegisterMenu.module.css";

const RegisterMenu = () => {
    const router = useRouter();
    const { register } = useAuth();
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [passwordRepeat, setPasswordRepeat] = useState("");
    const [passwordError, setPasswordError] = useState("");
    const [pending, setPending] = useState(false);

    const handleSubmit: SubmitEventHandler<HTMLFormElement> = async (event) => {
        event.preventDefault();
        if (pending) {
            return;
        }

        setPasswordError("");
        setPending(true);

        if (password !== passwordRepeat) {
            setPasswordError("Пароли не совпадают");
            setPending(false);
            return;
        }

        const name = `${firstName.trim()} ${lastName.trim()}`.trim();
        const message = await register({
            name,
            email: email.trim(),
            password,
            confirmPassword: passwordRepeat,
        });

        if (message) {
            setPasswordError(message);
            setPending(false);
            return;
        }

        router.push("/cabinet");
    };

    return (
        <div className={styles.register}>
            <h1 className={styles.register__title}>Регистрация</h1>
            <form
                className={styles.register__form}
                onSubmit={handleSubmit}
            >
                <div className={styles.register__block}>
                    <Input
                        id="register-email"
                        name="email"
                        variant="email"
                        className={styles.register__item}
                        label="Email"
                        placeholder="name@example.com"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        required
                    />
                    <Input
                        id="register-first-name"
                        name="firstName"
                        variant="text"
                        className={styles.register__item}
                        label="Имя"
                        value={firstName}
                        onChange={(event) => setFirstName(event.target.value)}
                        required
                    />
                    <Input
                        id="register-last-name"
                        name="lastName"
                        variant="text"
                        className={styles.register__item}
                        label="Фамилия"
                        value={lastName}
                        onChange={(event) => setLastName(event.target.value)}
                        required
                    />
                    <Input
                        id="register-birthday"
                        name="birthday"
                        variant="date"
                        className={styles.register__item}
                        label="Дата рождения"
                        required
                    />
                    <Input
                        id="register-password"
                        name="password"
                        variant="password"
                        className={styles.register__item}
                        label="Пароль"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        required
                    />
                    <Input
                        id="register-password-repeat"
                        name="passwordRepeat"
                        variant="password"
                        className={styles.register__item}
                        label="Повторите пароль"
                        value={passwordRepeat}
                        onChange={(event) => setPasswordRepeat(event.target.value)}
                        required
                    />
                    {passwordError && (
                        <p
                            className={styles.register__error}
                            role="alert"
                        >
                            {passwordError}
                        </p>
                    )}
                    <Input
                        id="register-consent"
                        name="consent"
                        variant="checkbox"
                        className={styles.register__item}
                        label="Даю разрешение на обработку персональных данных"
                        required
                    />
                </div>
                <div className={styles.register__submit}>
                    <Button
                        type="submit"
                        disabled={pending}
                    >
                        Зарегистрироваться
                    </Button>
                </div>
                <Link
                    href="/auth/login"
                    className={styles.register__link}
                >
                    Вход в аккаунт
                </Link>
            </form>
        </div>
    );
};

export default RegisterMenu;
