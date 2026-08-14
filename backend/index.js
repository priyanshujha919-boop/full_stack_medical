require("dotenv").config();

const express = require("express");
const app = express();
const connect = require("./connection");
const path = require("path");
const PORT = process.env.PORT || 8000;
const cors = require("cors");
const cookieParser = require("cookie-parser");

// ── Middleware ────────────────────────────────────────────────────────────────

app.use(cookieParser());

// CORS origin comes from env so it works in both dev and production.
// Dev:  ALLOWED_ORIGIN=http://localhost:5173  (already in .env)
// Prod: set ALLOWED_ORIGIN to your deployed frontend URL
app.use(cors({
    origin: process.env.ALLOWED_ORIGIN || "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    credentials: true,
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// EJS still wired for the legacy /home route — harmless to keep
app.set("view engine", "ejs");
app.set("views", path.resolve("./views"));

// ── Routes ────────────────────────────────────────────────────────────────────

const userRouter        = require("./routes/user");
const doctorRouter      = require("./routes/doctor_router");
const appointmentRouter = require("./routes/appointments");
const contactRouter     = require("./routes/contact");
const adminRouter       = require("./routes/admin");

app.use("/user",         userRouter);
app.use("/doctor",       doctorRouter);
app.use("/appointments", appointmentRouter);
app.use("/contact",      contactRouter);
app.use("/admin",        adminRouter);

app.get("/home", (req, res) => { res.render("home.ejs"); });

// ── Global error handler ──────────────────────────────────────────────────────
// Catches anything passed to next(err) — logs real error internally,
// sends a safe generic message to the client
app.use((err, req, res, next) => {
    console.error("SERVER ERROR:", err.message);
    res.status(500).json({ success: false, message: "Something went wrong. Please try again." });
});

// ── Start — only listen AFTER MongoDB confirms connection ─────────────────────
connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB connected");
        app.listen(PORT, () => {
            console.log(`Server started on port ${PORT}`);
        });
    })
    .catch((err) => {
        console.error("MongoDB connection failed:", err.message);
        process.exit(1); // refuse to start without a DB
    });
