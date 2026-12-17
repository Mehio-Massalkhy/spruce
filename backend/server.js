import "dotenv/config";

import express from "express";
import auth from "./routes/auth.js";
import providers from "./routes/providers.js";
import workers from "./routes/workers.js";
import bookings from "./routes/bookings.js";

import errorHandler from "./middleware/errorHandler.js";
import requireAuth from "./middleware/auth.js";

const app = express();

const port = Number(process.env.PORT) || 4000;

//Configure express
app.use(express.json({ limit: "2mb" }));

//Allow the Expo web app to call the API from another port
app.use((req, res, next) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, PATCH, DELETE, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");

    if (req.method === "OPTIONS") {
        return res.status(204).end();
    }

    next();
})

//register the route
app.use("/auth", auth);
app.use("/providers/:providerId/workers", workers);
app.use("/providers", providers);
app.use("/bookings", requireAuth, bookings);

app.get("/", (req, res) => {
    res.status(200).json({
        message: "Spruce API is running!"
    })
})

app.use(errorHandler);

app.listen(port, () => {
    console.log("Server is Running on port ", port)
})
