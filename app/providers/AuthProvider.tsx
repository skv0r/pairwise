"use client";

import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
    type ReactNode,
} from "react";

export type AuthUser = {
    id: string;
    name: string;
    email: string;
};

export type AuthStatus = "loading" | "authenticated" | "guest";

type RegisterInput = {
    name: string;
    email: string;
    password: string;
    confirmPassword: string;
};

type AuthContextValue = {
    user: AuthUser | null;
    status: AuthStatus;
    login: (email: string, password: string) => Promise<string | null>;
    register: (input: RegisterInput) => Promise<string | null>;
    logout: () => Promise<void>;
    refresh: () => Promise<void>;
};

export const AuthContext = createContext<AuthContextValue | null>(null);

async function readFailure(response: Response, fallback: string) {
    const body = await response.json().catch(() => null) as {
        errors?: string[];
        error?: string;
    } | null;

    return body?.errors?.[0] ?? body?.error ?? fallback;
}

const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [user, setUser] = useState<AuthUser | null>(null);
    const [status, setStatus] = useState<AuthStatus>("loading");

    const refresh = useCallback(async () => {
        const response = await fetch("/api/auth/me", {
            credentials: "same-origin",
        });

        if (!response.ok) {
            setUser(null);
            setStatus("guest");
            return;
        }

        const body = await response.json() as { user: AuthUser | null };
        setUser(body.user);
        setStatus(body.user ? "authenticated" : "guest");
    }, []);

    useEffect(() => {
        const controller = new AbortController();

        fetch("/api/auth/me", {
            credentials: "same-origin",
            signal: controller.signal,
        })
            .then(async (response) => {
                if (!response.ok) {
                    setUser(null);
                    setStatus("guest");
                    return;
                }

                const body = await response.json() as { user: AuthUser | null };
                setUser(body.user);
                setStatus(body.user ? "authenticated" : "guest");
            })
            .catch((error: unknown) => {
                if (error instanceof DOMException && error.name === "AbortError") {
                    return;
                }

                setUser(null);
                setStatus("guest");
            });

        return () => controller.abort();
    }, []);

    const login = useCallback(async (email: string, password: string) => {
        const response = await fetch("/api/auth/login", {
            method: "POST",
            credentials: "same-origin",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password }),
        });

        if (!response.ok) {
            return readFailure(response, "Не удалось войти");
        }

        const body = await response.json() as { user: AuthUser };
        setUser(body.user);
        setStatus("authenticated");
        return null;
    }, []);

    const register = useCallback(async (input: RegisterInput) => {
        const response = await fetch("/api/auth/register", {
            method: "POST",
            credentials: "same-origin",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(input),
        });

        if (!response.ok) {
            return readFailure(response, "Не удалось зарегистрироваться");
        }

        const body = await response.json() as { user: AuthUser };
        setUser(body.user);
        setStatus("authenticated");
        return null;
    }, []);

    const logout = useCallback(async () => {
        await fetch("/api/auth/logout", {
            method: "POST",
            credentials: "same-origin",
        });
        setUser(null);
        setStatus("guest");
    }, []);

    const value = useMemo(
        () => ({ user, status, login, register, logout, refresh }),
        [user, status, login, register, logout, refresh],
    );

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};

export function useAuth() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error("useAuth вызывается внутри AuthProvider");
    }

    return context;
}

export default AuthProvider;
