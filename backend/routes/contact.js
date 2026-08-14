const express = require("express");
const contactRouter = express.Router();
const ContactMessage = require("../models/contactMessage");

contactRouter.post("/", async (req, res) => {
    try {
        const { name, email, subject, message } = req.body;

        if (!name || !email || !subject || !message) {
            return res.status(400).json({ success: false, message: "Please fill in all fields." });
        }

        await ContactMessage.create({ name, email, subject, message });

        return res.status(201).json({
            success: true,
            message: "Thanks for reaching out, we'll get back to you soon."
        });

    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = contactRouter;
