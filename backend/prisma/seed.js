import "dotenv/config";
import bcrypt from "bcryptjs";
import prisma from "../lib/prismaClient.js";
import { bookingTotal } from "../lib/booking.js";

const DEMO_PASSWORD = "cleanhome";

const days = (list, start, end) => {
    return list.map((day) => ({ day: day, start: start, end: end }));
}

const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri"];

const catalog = [
    {
        slug: "p-brightnest",
        ownerEmail: "hello@cedrushome.lb",
        kind: "company",
        name: "Cedrus Home Care",
        tagline: "Thoughtful home cleaning across Beirut",
        bio: "A small, family-run team looking after Beirut homes since 2016. Every cleaner is background-checked, insured and trained on our 52-point checklist. We bring our own eco-friendly supplies, so you only need to open the door.",
        city: "Achrafieh",
        distanceKm: 0.8,
        rating: 4.8,
        reviews: 126,
        avatarEmoji: "",
        avatarTone: 0,
        verified: true,
        responseTime: "Usually replies in 10 minutes",
        services: ["Regular clean", "Deep clean", "End of tenancy", "Laundry & ironing"],
        hourlyRate: 14,
        nationality: "Lebanon",
        schedule: [],
        workers: [
            {
                key: "c-sofia",
                name: "Layla Haddad",
                nationality: "Lebanon",
                bio: "Six years with Cedrus and a specialist in kitchens, bathrooms and linen changes. Layla brings her own eco products and loves a list.",
                hourlyRate: 14,
                rating: 4.9,
                reviews: 48,
                services: ["Regular clean", "Deep clean", "Laundry & ironing"],
                schedule: days(weekdays, "08:00", "16:00"),
                avatarEmoji: "👩🏻",
                avatarTone: 1
            },
            {
                key: "c-elena",
                name: "Nour Mansour",
                nationality: "Syria",
                bio: "Nour is our go-to for weekly upkeep. Fast, quiet and brilliant with hard floors and busy family kitchens.",
                hourlyRate: 12,
                rating: 4.7,
                reviews: 31,
                services: ["Regular clean", "Kitchen & bath"],
                schedule: days(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], "09:00", "17:00"),
                avatarEmoji: "👩🏽",
                avatarTone: 3
            },
            {
                key: "c-grace",
                name: "Zeina Chidiac",
                nationality: "Lebanon",
                bio: "Zeina leads our end-of-tenancy cleans and has never lost a deposit for a client. Meticulous about cupboards, appliances and skirting boards.",
                hourlyRate: 15,
                rating: 4.8,
                reviews: 57,
                services: ["Deep clean", "End of tenancy", "Move-in clean"],
                schedule: days(["Tue", "Wed", "Thu", "Fri", "Sat"], "10:00", "18:00"),
                avatarEmoji: "👩🏼",
                avatarTone: 5
            },
            {
                key: "c-marta",
                name: "Mariam Fahmy",
                nationality: "Egypt",
                bio: "Mariam covers weekend and early-week visits. She is wonderful with pets and always leaves a home smelling of fresh linen.",
                hourlyRate: 13,
                rating: 4.6,
                reviews: 22,
                services: ["Regular clean", "Move-in clean", "Eco products"],
                schedule: days(["Wed", "Thu", "Fri", "Sat", "Sun"], "08:00", "14:00"),
                avatarEmoji: "👩🏾",
                avatarTone: 0
            }
        ]
    },
    {
        slug: "p-maria",
        ownerEmail: "rana@spruce.app",
        kind: "independent",
        name: "Rana Khalil",
        tagline: "Nine years of calm, careful cleaning in Hamra",
        bio: "I've cleaned homes in Hamra for nine years and treat every flat like my own. I'm happiest in kitchens and bathrooms, and I'm happy to work around pets, kids and deliveries. Regular clients get a flexible weekly slot.",
        city: "Hamra",
        distanceKm: 2.1,
        rating: 4.9,
        reviews: 64,
        avatarEmoji: "👩🏻",
        avatarTone: 1,
        verified: true,
        responseTime: "Usually replies in 20 minutes",
        services: ["Regular clean", "Deep clean", "Eco products", "Laundry & ironing"],
        hourlyRate: 11,
        nationality: "Lebanon",
        schedule: [
            ...days(weekdays, "08:00", "17:00"),
            { day: "Sat", start: "09:00", end: "13:00" }
        ],
        workers: []
    },
    {
        slug: "p-cleanslate",
        kind: "company",
        name: "Beit & Bloom",
        tagline: "End-of-tenancy specialists in east Beirut",
        bio: "Mar Mikhael's go-to for end-of-tenancy and move-in cleans. Our cleaners are background-checked, fully insured and briefed by a supervisor before every job. Same-week bookings are usually available.",
        city: "Mar Mikhael",
        distanceKm: 3.0,
        rating: 4.5,
        reviews: 89,
        avatarEmoji: "",
        avatarTone: 2,
        verified: true,
        responseTime: "Usually replies in 40 minutes",
        services: ["End of tenancy", "Move-in clean", "Deep clean", "Kitchen & bath"],
        hourlyRate: 12,
        nationality: "Lebanon",
        schedule: [],
        workers: [
            {
                key: "c-daniel",
                name: "Karim Nassar",
                nationality: "Lebanon",
                bio: "Karim has completed more than 300 handover cleans. He works early mornings and photographs every room when he is finished.",
                hourlyRate: 12,
                rating: 4.5,
                reviews: 28,
                services: ["End of tenancy", "Move-in clean"],
                schedule: days(weekdays, "07:00", "15:00"),
                avatarEmoji: "👨🏽",
                avatarTone: 2
            },
            {
                key: "c-ioana",
                name: "Dima Saad",
                nationality: "Lebanon",
                bio: "Dima handles our evening deep cleans and is known for spotless ovens and windows. She brings a full kit and a steamer.",
                hourlyRate: 13,
                rating: 4.8,
                reviews: 36,
                services: ["Deep clean", "Kitchen & bath", "Move-in clean"],
                schedule: days(["Tue", "Wed", "Thu", "Fri", "Sat"], "11:00", "19:00"),
                avatarEmoji: "👩🏽",
                avatarTone: 6
            },
            {
                key: "c-priya",
                name: "Farah Aoun",
                nationality: "Lebanon",
                bio: "Farah looks after regular clients in Mar Mikhael and Achrafieh. She is quick, organised and great with plants and delicate surfaces.",
                hourlyRate: 14,
                rating: 4.4,
                reviews: 19,
                services: ["Regular clean", "Deep clean", "Eco products"],
                schedule: days(["Mon", "Wed", "Fri", "Sat"], "09:00", "16:00"),
                avatarEmoji: "👩🏻",
                avatarTone: 4
            }
        ]
    },
    {
        slug: "p-amina",
        kind: "independent",
        name: "Aya Saleh",
        tagline: "Deep cleans and post-party resets in Ras Beirut",
        bio: "Reliable, detail-led cleaning for busy households in Ras Beirut. I specialise in deep cleans and post-party resets, and I always use products that are safe around children and pets.",
        city: "Verdun",
        distanceKm: 4.4,
        rating: 4.7,
        reviews: 41,
        avatarEmoji: "👩🏽",
        avatarTone: 4,
        verified: false,
        responseTime: "Usually replies in 1 hour",
        services: ["Deep clean", "Regular clean", "Kitchen & bath"],
        hourlyRate: 9,
        nationality: "Palestine",
        schedule: [
            { day: "Mon", start: "09:00", end: "18:00" },
            { day: "Tue", start: "09:00", end: "18:00" },
            { day: "Wed", start: "09:00", end: "18:00" },
            { day: "Thu", start: "09:00", end: "18:00" },
            { day: "Fri", start: "09:00", end: "14:00" }
        ],
        workers: []
    },
    {
        slug: "p-lumen",
        kind: "company",
        name: "Mashreq Facilities",
        tagline: "Apartment cleaning around Dbayeh and the coast",
        bio: "Facilities-grade cleaning for apartments and offices around Dbayeh. Our team works early mornings and evenings so your space is ready before you are. Fully insured with ISO-certified processes.",
        city: "Dbayeh",
        distanceKm: 7.2,
        rating: 4.3,
        reviews: 208,
        avatarEmoji: "",
        avatarTone: 6,
        verified: true,
        responseTime: "Usually replies in 25 minutes",
        services: ["Regular clean", "Deep clean", "Kitchen & bath", "Laundry & ironing"],
        hourlyRate: 16,
        nationality: "Lebanon",
        schedule: [],
        workers: [
            {
                key: "c-lucia",
                name: "Mira Fares",
                nationality: "Lebanon",
                bio: "Mira starts at six so your flat is done before work. She is our lead for high-rise apartments and delicate stone surfaces.",
                hourlyRate: 16,
                rating: 4.2,
                reviews: 70,
                services: ["Regular clean", "Deep clean"],
                schedule: days(weekdays, "06:00", "14:00"),
                avatarEmoji: "👩🏻",
                avatarTone: 3
            },
            {
                key: "c-andre",
                name: "Serge Azar",
                nationality: "Lebanon",
                bio: "Serge covers afternoon and evening visits. He is thorough with bathrooms and always leaves the bins and recycling sorted.",
                hourlyRate: 17,
                rating: 4.5,
                reviews: 52,
                services: ["Regular clean", "Kitchen & bath", "Laundry & ironing"],
                schedule: days(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], "12:00", "20:00"),
                avatarEmoji: "👨🏻",
                avatarTone: 0
            },
            {
                key: "c-hana",
                name: "Sara Demir",
                nationality: "Turkey",
                bio: "Sara looks after long-stay apartments and serviced flats. Quiet, reliable and excellent at laundry and bed changes.",
                hourlyRate: 16,
                rating: 4.1,
                reviews: 33,
                services: ["Regular clean", "Laundry & ironing", "Deep clean"],
                schedule: days(["Thu", "Fri", "Sat", "Sun", "Mon"], "08:00", "16:00"),
                avatarEmoji: "👩🏼",
                avatarTone: 7
            }
        ]
    },
    {
        slug: "p-tomasz",
        kind: "independent",
        name: "Yara Aziz",
        tagline: "No-fuss cleaning with the details covered",
        bio: "Friendly, no-fuss cleaning across Badaro and Ras El Nabeh. I focus on the details most people miss — skirting boards, inside the microwave, the bits behind the sofa — and I'm happy to iron while I'm there.",
        city: "Badaro",
        distanceKm: 5.0,
        rating: 4.6,
        reviews: 33,
        avatarEmoji: "👩🏽",
        avatarTone: 7,
        verified: false,
        responseTime: "Usually replies in 2 hours",
        services: ["Regular clean", "Deep clean", "Laundry & ironing"],
        hourlyRate: 10,
        nationality: "Syria",
        schedule: days(["Tue", "Wed", "Thu", "Fri", "Sat"], "08:00", "16:00"),
        workers: []
    }
];

function toISODate(date) {
    const year = date.getFullYear();
    const month = `${date.getMonth() + 1}`.padStart(2, "0");
    const day = `${date.getDate()}`.padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function isAvailableOn(schedule, date) {
    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const day = dayNames[date.getDay()];
    return Array.isArray(schedule) && schedule.some((block) => block.day === day);
}

function workingDate(schedule, direction, from) {
    for (let offset = from; offset <= from + 13; offset += 1) {
        const date = new Date();
        date.setHours(12, 0, 0, 0);
        date.setDate(date.getDate() + offset * direction);
        if (isAvailableOn(schedule, date)) return toISODate(date);
    }
    return toISODate(new Date());
}

async function seedBookings(userId, providers) {
    const cedrus = providers["p-brightnest"];
    const layla = cedrus.workers.find((worker) => worker.name === "Layla Haddad");
    const rana = providers["p-maria"];

    const bookings = [];

    if (layla) {
        bookings.push({
            userId: userId,
            providerId: cedrus.id,
            providerName: cedrus.name,
            cleanerId: layla.id,
            cleanerRef: `c-${layla.id}`,
            cleanerName: layla.name,
            date: workingDate(layla.schedule, 1, 3),
            startTime: "10:00",
            hours: 3,
            hourlyRate: layla.hourlyRate,
            total: bookingTotal(layla.hourlyRate, 3),
            address: "Sassine Building, Gouraud Street, Achrafieh, Beirut",
            notes: "Please focus on the kitchen and bathroom. The key is with the concierge.",
            status: "upcoming"
        });
    }

    if (rana) {
        bookings.push({
            userId: userId,
            providerId: rana.id,
            providerName: rana.name,
            cleanerId: null,
            cleanerRef: `p-${rana.id}`,
            cleanerName: rana.name,
            date: workingDate(rana.schedule, -1, 6),
            startTime: "09:00",
            hours: 2,
            hourlyRate: rana.hourlyRate,
            total: bookingTotal(rana.hourlyRate, 2),
            address: "Sassine Building, Gouraud Street, Achrafieh, Beirut",
            notes: "Eco products only, please.",
            status: "upcoming"
        });
    }

    for (const booking of bookings) {
        await prisma.booking.create({ data: booking });
    }
}

async function main() {
    const existing = await prisma.provider.count();
    if (existing > 0) {
        console.log("The database already has listings. Seed skipped.");
        return;
    }

    const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

    const rami = await prisma.user.create({
        data: { name: "Rami Fares", email: "rami@spruce.app", passwordHash: passwordHash, role: "customer" }
    });
    const rana = await prisma.user.create({
        data: { name: "Rana Khalil", email: "rana@spruce.app", passwordHash: passwordHash, role: "provider", providerKind: "independent" }
    });
    const cedrus = await prisma.user.create({
        data: { name: "Cedrus Home Care", email: "hello@cedrushome.lb", passwordHash: passwordHash, role: "provider", providerKind: "company" }
    });

    const owners = {
        "p-brightnest": cedrus.id,
        "p-maria": rana.id
    };

    const providers = {};

    for (const item of catalog) {
        const { slug, ownerEmail, workers, ...fields } = item;

        const provider = await prisma.provider.create({
            data: {
                ...fields,
                ownerId: owners[slug] ?? null,
                workers: {
                    create: workers.map((worker) => {
                        const { key, ...workerFields } = worker;
                        return workerFields;
                    })
                }
            },
            include: { workers: { orderBy: { id: "asc" } } }
        });

        providers[slug] = provider;
    }

    await seedBookings(rami.id, providers);

    console.log("Seed complete.");
    console.log("Demo accounts (password cleanhome):");
    console.log("  Customer:    rami@spruce.app");
    console.log("  Independent: rana@spruce.app");
    console.log("  Company:     hello@cedrushome.lb");
}

main()
    .catch((error) => {
        console.error(error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
