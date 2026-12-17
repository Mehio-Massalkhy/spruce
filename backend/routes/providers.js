import express from "express";
import * as z from "zod";
import validate from "../middleware/validation.js";
import requireAuth from "../middleware/auth.js";
import prisma from "../lib/prismaClient.js";
import { toProvider } from "../lib/serializers.js";

const router = express.Router();

const timeSchema = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use 24-hour time, like 09:00");

const scheduleBlockSchema = z.strictObject({
    day: z.enum(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]),
    start: timeSchema,
    end: timeSchema
}).refine((block) => {
    return block.start < block.end;
}, { message: "Finish time must be after the start time" });

const rateSchema = z.number()
    .min(5, "Enter a rate between $5 and $50")
    .max(50, "Enter a rate between $5 and $50");

const profileFields = {
    name: z.string().trim().min(2, "Enter a name.").max(48, "Name is too long."),
    tagline: z.string().trim().min(6, "Add a short tagline, at least 6 characters.").max(70, "Keep the tagline under 70 characters."),
    city: z.string().trim().min(2, "Enter the area you cover.").max(60, "Keep the area name under 60 characters."),
    nationality: z.string().trim().min(1, "Select a nationality.").max(40),
    hourlyRate: rateSchema,
    bio: z.string().trim().min(30, "Write at least 30 characters about your service.").max(400, "Keep the bio under 400 characters."),
    services: z.array(z.string().trim().min(1)).min(1, "Choose at least one service."),
    schedule: z.array(scheduleBlockSchema),
    avatarEmoji: z.string().max(16),
    avatarTone: z.number().int().min(0).max(7),
    avatarUri: z.string().max(600000).nullable().optional()
}

const createSchema = z.strictObject({
    kind: z.enum(["company", "independent"]),
    ...profileFields
})

const updateSchema = z.strictObject({
    name: profileFields.name.optional(),
    tagline: profileFields.tagline.optional(),
    city: profileFields.city.optional(),
    nationality: profileFields.nationality.optional(),
    hourlyRate: profileFields.hourlyRate.optional(),
    bio: profileFields.bio.optional(),
    services: profileFields.services.optional(),
    schedule: profileFields.schedule.optional(),
    avatarEmoji: profileFields.avatarEmoji.optional(),
    avatarTone: profileFields.avatarTone.optional(),
    avatarUri: profileFields.avatarUri
}).refine((data) => {
    return Object.keys(data).length > 0;
}, { message: "Send at least one field to update" });

const withWorkers = {
    workers: { orderBy: { id: "asc" } }
}

router.get("/", async (req, res) => {
    const providers = await prisma.provider.findMany({
        include: withWorkers,
        orderBy: { id: "asc" }
    });
    res.json(providers.map(toProvider));
})

router.get("/:id", async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({
            error: "Invalid provider ID."
        });
    }

    const provider = await prisma.provider.findUnique({
        where: { id: id },
        include: withWorkers
    });

    if (!provider) {
        return res.status(404).json({
            error: "Provider not found."
        });
    }

    res.json(toProvider(provider));
})

router.post("/", requireAuth, validate(createSchema), async (req, res) => {
    if (req.user.role !== "provider") {
        return res.status(403).json({
            error: "Only provider accounts can create a listing."
        });
    }

    if (req.user.providerId) {
        return res.status(409).json({
            error: "You already have a listing."
        });
    }

    const { kind, avatarUri, ...fields } = req.body;

    const provider = await prisma.provider.create({
        data: {
            ...fields,
            kind: kind,
            avatarUri: avatarUri ?? null,
            ownerId: req.user.id
        },
        include: withWorkers
    });

    res.status(201).json(toProvider(provider));
})

router.patch("/:id", requireAuth, validate(updateSchema), async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({
            error: "Invalid provider ID."
        });
    }

    const existing = await prisma.provider.findUnique({
        where: { id: id }
    });

    if (!existing) {
        return res.status(404).json({
            error: "Provider not found."
        });
    }

    if (existing.ownerId !== req.user.id) {
        return res.status(403).json({
            error: "You can only edit your own listing."
        });
    }

    const { avatarUri, ...fields } = req.body;

    const provider = await prisma.provider.update({
        where: { id: id },
        data: {
            ...fields,
            ...(avatarUri !== undefined ? { avatarUri: avatarUri } : {})
        },
        include: withWorkers
    });

    res.json(toProvider(provider));
})

router.delete("/:id", requireAuth, async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({
            error: "Invalid provider ID."
        });
    }

    const existing = await prisma.provider.findUnique({
        where: { id: id }
    });

    if (!existing) {
        return res.status(404).json({
            error: "Provider not found."
        });
    }

    if (existing.ownerId !== req.user.id) {
        return res.status(403).json({
            error: "You can only delete your own listing."
        });
    }

    const bookingCount = await prisma.booking.count({
        where: { providerId: id }
    });

    if (bookingCount > 0) {
        return res.status(409).json({
            error: "This listing has bookings and cannot be deleted."
        });
    }

    await prisma.provider.delete({
        where: { id: id }
    });

    res.status(204).end();
})

export default router;
