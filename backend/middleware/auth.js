import jwt from "jsonwebtoken";
import prisma from "../lib/prismaClient.js";


const auth = async (req, res, next) => {
    const header = req.get("Authorization") || "";
    const parts = header.split(" ");

    if (parts.length != 2 || parts[0] !== "Bearer") {
        return res.status(401).json({ error: "A bearer token is required" });
    }

    let payload;
    try {
        payload = jwt.verify(parts[1], process.env.JWT_SECRET, { algorithms: ["HS256"] })
    } catch {
        return res.status(401).json({ error: "Invalid or expired token." });
    }

    const user = await prisma.user.findUnique({
        where: { id: payload.id },
        select: {
            id: true,
            name: true,
            email: true,
            role: true,
            providerKind: true,
            provider: { select: { id: true } }
        }
    });

    if (!user) {
        return res.status(401).json({ error: "User not found" });
    }

    req.user = {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        providerKind: user.providerKind,
        providerId: user.provider?.id ?? null
    };

    next();
}

export default auth;
