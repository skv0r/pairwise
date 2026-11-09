import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
    await prisma.user.deleteMany({ where: { email: "report-demo@example.test" } });
    await prisma.$disconnect();
    console.log("cleaned");
}

main();
