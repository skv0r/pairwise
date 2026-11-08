// Подписывает, проверяет, устанавливает и удаляет учебную cookie-сессию.

import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

const COOKIE_NAME = "study_session";
const SESSION_MAX_AGE = 60 * 60 * 24 * 7;

function getSecret(): Uint8Array {
    const value = process.env.AUTH_SECRET;

    if (!value) {
        throw new Error("AUTH_SECRET is not configured");
    }

    return new TextEncoder().encode(value);
}

export type SessionPayload = {
    userId: string;
    name: string;
};

async function signSession(payload: SessionPayload): Promise<string> {
    return new SignJWT(payload)
        .setProtectedHeader({ alg: "HS256" })
        .setIssuedAt()
        .setExpirationTime("7d")
        .sign(getSecret());
}

export async function createSession(payload: SessionPayload): Promise<void> {
    const token = await signSession(payload);
    const store = await cookies();

    store.set(COOKIE_NAME, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: SESSION_MAX_AGE,
    });
}

export async function readSession(): Promise<SessionPayload | null> {
    const token = (await cookies()).get(COOKIE_NAME)?.value;

    if (!token) {
        return null;
    }

    try {
        const { payload } = await jwtVerify(token, getSecret(), {
            algorithms: ["HS256"],
        });

        if (typeof payload.userId !== "string" || typeof payload.name !== "string") {
            return null;
        }

        return { userId: payload.userId, name: payload.name };
    } catch {
        return null;
    }
}

export async function deleteSession(): Promise<void> {
    (await cookies()).delete(COOKIE_NAME);
}
