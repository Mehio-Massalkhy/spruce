import express from "express";
import * as z from "zod";
import validate from "../middleware/validation.js";
import requireAuth from "../middleware/auth.js";
import prisma from "../lib/prismaClient.js";
import { toCleaner } from "../lib/serializers.js";

const router = express.Router({ mergeParams: true });

const timeSchema = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use 24-hour time, like 09:00");

const scheduleBlockSchema = z.strictObject({
    day: z.enum(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]),
    start: timeSchema,
    end: timeSchema
}).refine((block) => {
    return block.start < block.end;
}, { message: "Finish time must be after the start time" });

const workerFields = {
    name: z.string().trim().min(2, "Enter a name.").max(48, "Name is too long."),
    nationality: z.string().trim().min(1, "Select a nationality.").max(40),
    hourlyRate: z.number().min(5, "Enter a rate between $5 and $50").max(50, "Enter a rate between $5 and $50"),
    bio: z.string().trim().min(20, "Write at least 20 characters so clients know what you offer.").max(240, "Keep the bio under 240 characters."),
    services: z.array(z.string().trim().min(1)).min(1, "Choose at least one service."),
    schedule: z.array(scheduleBlockSchema).min(1, "Add at least one working day"),
    active: z.boolean(),
    avatarEmoji: z.string().max(16),
    avatarTone: z.number().int().min(0).max(7),
    avatarUri: z.string().max(600000).nullable().optional()
}

const createSchema = z.strictObject({
    ...workerFields,
    active: workerFields.active.default(true)
})

const updateSchema = z.strictObject({
    name: workerFields.name.optional(),
    nationality: workerFields.nationality.optional(),
    hourlyRate: workerFields.hourlyRate.optional(),
    bio: workerFields.bio.optional(),
    services: workerFields.services.optional(),
    schedule: workerFields.schedule.optional(),
    active: workerFields.active.optional(),
    avatarEmoji: workerFields.avatarEmoji.optional(),
    avatarTone: workerFields.avatarTone.optional(),
    avatarUri: workerFields.avatarUri
}).refine((data) => {
    return Object.keys(data).length > 0;
}, { message: "Send at least one field to update" });

function parseIds(req, res) {
    const providerId = Number(req.params.providerId);
    const workerId = Number(req.params.id);

    if (!Number.isInteger(providerId) || providerId < 1) {
        res.status(400).json({ error: "Invalid provider ID." });
        return null;
    }
    if (!Number.isInteger(workerId) || workerId < 1) {
        res.status(400).json({ error: "Invalid team member ID." });
        return null;
    }
    return { providerId: providerId, workerId: workerId };
}

async function loadOwnedCompany(req, res) {
    const providerId = Number(req.params.providerId);
    if (!Number.isInteger(providerId) || providerId < 1) {
        res.status(400).json({ error: "Invalid provider ID." });
        return null;
    }

    const provider = await prisma.provider.findUnique({
        where: { id: providerId }
    });

    if (!provider) {
        res.status(404).json({ error: "Provider not found." });
        return null;
    }

    if (provider.ownerId !== req.user.id) {
        res.status(403).json({ error: "You can only manage your own team." });
        return null;
    }

    return provider;
}

router.get("/", async (req, res) => {
    const providerId = Number(req.params.providerId);
    if (!Number.isInteger(providerId) || providerId < 1) {
        return res.status(400).json({ error: "Invalid provider ID." });
    }

    const provider = await prisma.provider.findUnique({
        where: { id: providerId },
        select: { id: true }
    });

    if (!provider) {
        return res.status(404).json({ error: "Provider not found." });
    }

    const workers = await prisma.cleaner.findMany({
        where: { providerId: providerId },
        orderBy: { id: "asc" }
    });

    res.json(workers.map(toCleaner));
})

router.get("/:id", async (req, res) => {
    const ids = parseIds(req, res);
    if (!ids) return;

    const worker = await prisma.cleaner.findFirst({
        where: { id: ids.workerId, providerId: ids.providerId }
    });

    if (!worker) {
        return res.status(404).json({ error: "Team member not found." });
    }

    res.json(toCleaner(worker));
})

router.post("/", requireAuth, validate(createSchema), async (req, res) => {
    const provider = await loadOwnedCompany(req, res);
    if (!provider) return;

    if (provider.kind !== "company") {
        return res.status(403).json({
            error: "Only company listings can add team members."
        });
    }

    const { avatarUri, ...fields } = req.body;

    const worker = await prisma.cleaner.create({
        data: {
            ...fields,
            providerId: provider.id,
            avatarUri: avatarUri ?? null
        }
    });

    res.status(201).json(toCleaner(worker));
})

router.patch("/:id", requireAuth, validate(updateSchema), async (req, res) => {
    const provider = await loadOwnedCompany(req, res);
    if (!provider) return;

    const ids = parseIds(req, res);
    if (!ids) return;

    const existing = await prisma.cleaner.findFirst({
        where: { id: ids.workerId, providerId: provider.id }
    });

    if (!existing) {
        return res.status(404).json({ error: "Team member not found." });
    }

    const { avatarUri, ...fields } = req.body;

    const worker = await prisma.cleaner.update({
        where: { id: existing.id },
        data: {
            ...fields,
            ...(avatarUri !== undefined ? { avatarUri: avatarUri } : {})
        }
    });

    res.json(toCleaner(worker));
})

router.delete("/:id", requireAuth, async (req, res) => {
    const provider = await loadOwnedCompany(req, res);
    if (!provider) return;

    const ids = parseIds(req, res);
    if (!ids) return;

    try {
        await prisma.cleaner.delete({
            where: { id: ids.workerId, providerId: provider.id }
        });

        res.status(204).end();
    } catch (error) {
        //P2025: Prisma found no team member with this ID
        if (error.code === "P2025") {
            return res.status(404).json({
                error: "Team member not found."
            });
        }
        throw error;
    }
})

export default router;
