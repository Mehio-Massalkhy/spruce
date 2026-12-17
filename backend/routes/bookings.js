import express from "express";
import * as z from "zod";
import validate from "../middleware/validation.js";
import prisma from "../lib/prismaClient.js";
import { bookingTotal, fitsSchedule, hasConflict } from "../lib/booking.js";
import { toBooking } from "../lib/serializers.js";

const router = express.Router();

const bookingFields = {
    date: z.iso.date("Choose a day for your clean"),
    startTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Choose a start time"),
    hours: z.number().int("Choose whole hours")
        .min(2, "The minimum booking is 2 hours")
        .max(8, "The maximum booking is 8 hours"),
    address: z.string().trim()
        .min(6, "Enter the full address, including the building or street")
        .max(140, "Keep the address under 140 characters"),
    notes: z.string().trim().max(240, "Keep notes under 240 characters")
}

const createSchema = z.strictObject({
    cleanerId: z.string().regex(/^[cp]-\d+$/, "Choose a cleaner to book."),
    date: bookingFields.date,
    startTime: bookingFields.startTime,
    hours: bookingFields.hours,
    address: bookingFields.address,
    notes: bookingFields.notes.default("")
})

const updateSchema = z.strictObject({
    date: bookingFields.date.optional(),
    startTime: bookingFields.startTime.optional(),
    hours: bookingFields.hours.optional(),
    address: bookingFields.address.optional(),
    notes: bookingFields.notes.optional()
}).refine((data) => {
    return Object.keys(data).length > 0;
}, { message: "Send at least one field to update" });

//A cleaner reference is either "p-<id>" for an independent cleaner
//or "c-<id>" for a team member of a company.
async function resolveCleaner(cleanerRef) {
    const id = Number(cleanerRef.slice(2));

    if (cleanerRef.startsWith("p-")) {
        const provider = await prisma.provider.findUnique({
            where: { id: id }
        });

        if (!provider || provider.kind !== "independent") {
            return null;
        }

        return {
            provider: provider,
            cleaner: {
                id: null,
                name: provider.name,
                hourlyRate: provider.hourlyRate,
                schedule: provider.schedule,
                active: true
            }
        };
    }

    const worker = await prisma.cleaner.findUnique({
        where: { id: id },
        include: { provider: true }
    });

    if (!worker || !worker.active) {
        return null;
    }

    return { provider: worker.provider, cleaner: worker };
}

async function loadOwnBooking(req, res) {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
        res.status(400).json({
            error: "Invalid booking ID."
        });
        return null;
    }

    const booking = await prisma.booking.findFirst({
        where: { id: id, userId: req.user.id }
    });

    if (!booking) {
        res.status(404).json({
            error: "Booking not found."
        });
        return null;
    }

    return booking;
}

router.get("/", async (req, res) => {
    const bookings = await prisma.booking.findMany({
        where: { userId: req.user.id },
        orderBy: { createdAt: "desc" }
    });
    res.json(bookings.map(toBooking));
})

router.get("/:id", async (req, res) => {
    const booking = await loadOwnBooking(req, res);
    if (!booking) return;

    res.json(toBooking(booking));
})

router.post("/", validate(createSchema), async (req, res) => {
    const { cleanerId, date, startTime, hours, address, notes } = req.body;

    const found = await resolveCleaner(cleanerId);
    if (!found) {
        return res.status(404).json({
            error: "This cleaner is no longer available."
        });
    }

    const { provider, cleaner } = found;

    if (!fitsSchedule(cleaner.schedule, date, startTime, hours)) {
        return res.status(400).json({
            error: "That start time is outside this cleaner's working hours."
        });
    }

    const sameCleaner = await prisma.booking.findMany({
        where: cleaner.id
            ? { cleanerId: cleaner.id, date: date }
            : { providerId: provider.id, cleanerId: null, date: date }
    });

    if (hasConflict(sameCleaner, date, startTime, hours)) {
        return res.status(409).json({
            error: "That time overlaps a booking with this cleaner."
        });
    }

    const booking = await prisma.booking.create({
        data: {
            userId: req.user.id,
            providerId: provider.id,
            providerName: provider.name,
            cleanerId: cleaner.id,
            cleanerRef: cleanerId,
            cleanerName: cleaner.name,
            date: date,
            startTime: startTime,
            hours: hours,
            hourlyRate: cleaner.hourlyRate,
            total: bookingTotal(cleaner.hourlyRate, hours),
            address: address,
            notes: notes,
            status: "upcoming"
        }
    });

    res.status(201).json(toBooking(booking));
})

router.patch("/:id", validate(updateSchema), async (req, res) => {
    const existing = await loadOwnBooking(req, res);
    if (!existing) return;

    const next = {
        date: req.body.date ?? existing.date,
        startTime: req.body.startTime ?? existing.startTime,
        hours: req.body.hours ?? existing.hours,
        address: req.body.address ?? existing.address,
        notes: req.body.notes ?? existing.notes
    };

    const found = await resolveCleaner(existing.cleanerRef);
    if (!found || !found.cleaner.active) {
        return res.status(409).json({
            error: "This cleaner is no longer listed, so this booking can't be rescheduled."
        });
    }

    if (!fitsSchedule(found.cleaner.schedule, next.date, next.startTime, next.hours)) {
        return res.status(400).json({
            error: "That start time is outside this cleaner's working hours."
        });
    }

    const otherBookings = await prisma.booking.findMany({
        where: found.cleaner.id
            ? { cleanerId: found.cleaner.id, date: next.date, id: { not: existing.id } }
            : { providerId: existing.providerId, cleanerId: null, date: next.date, id: { not: existing.id } }
    });

    if (hasConflict(otherBookings, next.date, next.startTime, next.hours)) {
        return res.status(409).json({
            error: "That time overlaps another booking with this cleaner."
        });
    }

    const booking = await prisma.booking.update({
        where: { id: existing.id },
        data: {
            ...next,
            total: bookingTotal(existing.hourlyRate, next.hours)
        }
    });

    res.json(toBooking(booking));
})

router.delete("/:id", async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({
            error: "Invalid booking ID."
        });
    }

    try {
        await prisma.booking.delete({
            where: { id: id, userId: req.user.id }
        });

        res.status(204).end();
    } catch (error) {
        //P2025: Prisma found no booking with this ID for this user
        if (error.code === "P2025") {
            return res.status(404).json({
                error: "Booking not found."
            });
        }
        throw error;
    }
})

export default router;
