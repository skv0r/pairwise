// Идемпотентно заполняет локальную базу площадками PairWise.

import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { hash } from "bcrypt";

const prisma = new PrismaClient();

const places = [
    {
        slug: "tochka-kipeniya",
        title: "Точка Кипения",
        summary: "Площадка для питчей, воркшопов и встреч команд.",
        address: "Санкт-Петербург, Большая Морская, д. 67, лит. А",
        image: "/images/spots/tochka-kipeniya.jpg",
        imageAlt: "Зал с паркетом и рядами стульев, люди с ноутбуками слушают спикера у сцены",
        latitude: "59.931800",
        longitude: "30.288400",
    },
    {
        slug: "growup-ligovsky",
        title: "GrowUp Ligovsky",
        summary: "Коворкинг у Лиговского: длинные столы, переговорки и вечерние митапы.",
        address: "Санкт-Петербург, Лиговский проспект, д. 50, корп. 12",
        image: "/images/spots/growup-ligovsky.jpg",
        imageAlt: "Длинные столы коворкинга у окон, за мониторами сидят несколько человек",
        latitude: "59.927400",
        longitude: "30.361200",
    },
    {
        slug: "bench-petrogradka",
        title: "Bench на Петроградке",
        summary: "Тихий этаж для парной работы над задачами.",
        address: "Санкт-Петербург, Каменноостровский проспект, д. 10",
        image: "/images/spots/bench-petrogradka.jpg",
        imageAlt: "Двое за ноутбуком у книжных полок, на дальнем диване ещё один человек",
        latitude: "59.960100",
        longitude: "30.314800",
    },
    {
        slug: "sevkabel",
        title: "Севкабель Порт, коворкинг",
        summary: "Открытое пространство у воды для разбора трендов и демо.",
        address: "Санкт-Петербург, Кожевенная линия, д. 40",
        image: "/images/spots/sevkabel.jpg",
        imageAlt: "Фасад Севкабель Порта с муралом, лестницей и столиками на площади",
        latitude: "59.924600",
        longitude: "30.241900",
    },
    {
        slug: "itmo-cowork",
        title: "ITMO Cowork",
        summary: "Кампусная зона возле ИТМО: студенты и вечерние разборы пет-проектов.",
        address: "Санкт-Петербург, Кронверкский проспект, д. 49",
        image: "/images/spots/itmo-cowork.jpg",
        imageAlt: "Кампусный зал с деревянными столами, ноутбуками и доской у стены",
        latitude: "59.957100",
        longitude: "30.310100",
    },
    {
        slug: "praktik-vo",
        title: "Практик на Васильевском",
        summary: "Небольшой коворкинг с переговоркой на двоих.",
        address: "Санкт-Петербург, Средний проспект В.О., д. 36/40",
        image: "/images/spots/praktik-vo.jpg",
        imageAlt: "Переговорная на двоих: стол, ноутбук и стеклянная стена в общий зал",
        latitude: "59.942300",
        longitude: "30.277600",
    },
];

async function main() {
    const passwordHash = await hash("StudyPass_2026!", 12);

    const user = await prisma.user.upsert({
        where: { email: "student@example.test" },
        update: {
            name: "Демонстрационный студент",
            passwordHash,
        },
        create: {
            name: "Демонстрационный студент",
            email: "student@example.test",
            passwordHash,
        },
    });

    for (const place of places) {
        await prisma.studyPlace.upsert({
            where: { slug: place.slug },
            update: place,
            create: place,
        });
    }

    const home = await prisma.studyPlace.findUniqueOrThrow({
        where: { slug: "tochka-kipeniya" },
    });

    await prisma.favoritePlace.upsert({
        where: {
            userId_placeId: {
                userId: user.id,
                placeId: home.id,
            },
        },
        update: {},
        create: {
            userId: user.id,
            placeId: home.id,
        },
    });

    console.log("Seed complete: 1 user, 6 places, 1 favorite");
}

main()
    .catch((error: unknown) => {
        console.error("Seed failed");
        console.error(error instanceof Error ? error.name : "error");
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
