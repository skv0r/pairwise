// Проверяет соединение Prisma с PostgreSQL без создания предметных таблиц.

import "dotenv/config";
import { prisma } from "../app/lib/prisma";

type ConnectionInfo = {
    database: string;
    role: string;
    port: number;
};

async function main() {
    const rows = await prisma.$queryRaw<ConnectionInfo[]>`
        SELECT
            current_database() AS database,
            current_user AS role,
            inet_server_port() AS port
    `;

    console.log("Prisma connected:", rows[0]);
}

main()
    .catch((error: unknown) => {
        const message = error instanceof Error ? error.message : "connection failed";
        console.error("Prisma connection failed:", message);
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
