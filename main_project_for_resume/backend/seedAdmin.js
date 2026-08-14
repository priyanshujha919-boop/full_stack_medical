// Run this once to create your admin login: node seedAdmin.js
// Change the email/password below (or pass them as args) before running.

require("dotenv").config();
const connect = require("./connection");
const Admin = require("./models/admin");

const email = process.argv[2] || "admin@appointify.com";
const password = process.argv[3] || "admin123";

async function seed() {
    await connect(process.env.MONGO_URI);

    const existing = await Admin.findOne({ email });

    if (existing) {
        console.log("Admin already exists with this email:", email);
        process.exit(0);
    }

    await Admin.create({ email, password });

    console.log("Admin created!");
    console.log("Email:", email);
    console.log("Password:", password);
    process.exit(0);
}

seed().catch((err) => {
    console.log("Seed error:", err.message);
    process.exit(1);
});
