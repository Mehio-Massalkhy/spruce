import express from "express";
import * as z from "zod";
import validate from "../middleware/validation.js";
import requireAuth from "../middleware/auth.js";
import prisma from "../lib/prismaClient.js";
import { publicUser } from "../lib/serializers.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const router = express.Router();

const passwordSchema = z.string().min(8, "Password needs to be at least 8 characters").max(80);

const registerSchema = z.strictObject({
    name: z.string().trim().min(2, "Enter your full name.").max(80, "Name is too long."),
    email: z.email("Enter a valid email address.").toLowerCase(),
    password: passwordSchema,
    role: z.enum(["customer", "provider"]),
    providerKind: z.enum(["company", "independent"]).optional(),
    providerName: z.string().trim().min(2, "Enter the name clients will see.").max(60, "Name is too long.").optional()
}).refine((data) => {
    if (data.role === "customer") {
        return data.providerKind === undefined && data.providerName === undefined;
    }
    return data.providerKind !== undefined && data.providerName !== undefined;
}, { message: "Choose whether you are an independent cleaner or a company, and enter the name clients will see." });

const loginSchema = z.strictObject({
    email: z.email("Enter a valid email address.").toLowerCase(),
    password: passwordSchema
})

const defaultSchedule = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => {
    return { day: day, start: "09:00", end: "17:00" };
})

const userSelect = {
    id: true,
    name: true,
    email: true,
    role: true,
    providerKind: true,
    provider: { select: { id: true } }
}

function signToken(user) {
    //Sign this user with a secret and generate a token with seven days lifetime
    return jwt.sign(
        { id: user.id, name: user.name, email: user.email, role: user.role },
        process.env.JWT_SECRET, { algorithm: "HS256", expiresIn: "7d" }
    )
}

router.post("/register", validate(registerSchema), async (req, res) => {
    const { name, email, password, role, providerKind, providerName } = req.body;

    const passwordHash = await bcrypt.hash(password, 10);

    try {
        const user = await prisma.user.create({
            data: {
                name: name,
                email: email,
                passwordHash: passwordHash,
                role: role,
                providerKind: providerKind ?? null,
                provider: role === "provider" ? {
                    create: {
                        kind: providerKind,
                        name: providerName,
                        tagline: "New on Spruce",
                        bio: "This listing was just created on Spruce. Add a few words about your service from the Studio tab.",
                        city: "Achrafieh, Beirut",
                        services: ["Regular clean", "Deep clean"],
                        hourlyRate: 15,
                        nationality: "Lebanon",
                        schedule: defaultSchedule,
                        avatarEmoji: "",
                        avatarTone: 4,
                        responseTime: "Usually replies within a day"
                    }
                } : undefined
            },
            select: userSelect
        })

        res.status(201).json({
            token: signToken(user),
            user: publicUser(user)
        })
    } catch (error) {
        //P2002: another user already uses this email
        if (error.code === "P2002") {
            return res.status(409).json({ error: "An account with this email already exists." });
        }
        throw error;
    }
})

router.post("/login", validate(loginSchema), async (req, res) => {
    const { email, password } = req.body;

    const user = await prisma.user.findUnique({
        where: { email: email },
        select: { ...userSelect, passwordHash: true }
    });

    if (!user) {
        return res.status(401).json({ error: "Invalid email or password." });
    }

    const matches = await bcrypt.compare(password, user.passwordHash);
    if (!matches) {
        return res.status(401).json({ error: "Invalid email or password." });
    }

    res.json({
        token: signToken(user),
        user: publicUser(user)
    })
})

router.get("/me", requireAuth, async (req, res) => {
    res.json(publicUser(req.user));
})

export default router;
