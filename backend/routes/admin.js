const express = require("express");
const adminRouter = express.Router();
const Admin = require("../models/admin");
const User = require("../models/user");
const Doctor = require("../models/doctors");
const Appointment = require("../models/appointment");
const ContactMessage = require("../models/contactMessage");
const { requireAdmin } = require("../middleware/auth");

///////////////////////////////////////////////////////////

adminRouter.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        const token = await Admin.verifyAdminAndCreateToken(email, password);

        return res
            .cookie("adminToken", token, {
                httpOnly: true,
                secure: true,
                sameSite: "none",
            })
            .json({ success: true, message: "Entry Successfull" });

    } catch (error) {
        return res.json({ success: false, message: "Incorrect Email or Password" });
    }
});

///////////////////////////////////////////////////////////

adminRouter.get("/dashboard", requireAdmin, async (req, res) => {
    try {
        const totalUsers = await User.countDocuments();
        const totalDoctors = await Doctor.countDocuments();
        const totalAppointments = await Appointment.countDocuments();
        const pendingDoctorApprovals = await Doctor.countDocuments({ status: "PENDING" });

        return res.status(200).json({
            success: true,
            stats: { totalUsers, totalDoctors, totalAppointments, pendingDoctorApprovals }
        });

    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
});

///////////////////////////////////////////////////////////

adminRouter.get("/users", requireAdmin, async (req, res) => {
    try {
        const users = await User.find().select("-password");
        return res.status(200).json({ success: true, users });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
});

///////////////////////////////////////////////////////////

adminRouter.get("/doctors", requireAdmin, async (req, res) => {
    try {
        const doctors = await Doctor.find().select("-password");
        return res.status(200).json({ success: true, doctors });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
});

///////////////////////////////////////////////////////////

adminRouter.patch("/doctors/:id/verify", requireAdmin, async (req, res) => {
    try {
        const doctor = await Doctor.findByIdAndUpdate(
            req.params.id,
            { status: "VERIFIED" },
            { new: true }
        ).select("-password");

        if (!doctor) {
            return res.status(404).json({ success: false, message: "Doctor not found" });
        }

        return res.status(200).json({ success: true, message: "Doctor verified", doctor });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
});

///////////////////////////////////////////////////////////

adminRouter.patch("/doctors/:id/reject", requireAdmin, async (req, res) => {
    try {
        const doctor = await Doctor.findByIdAndUpdate(
            req.params.id,
            { status: "REJECTED" },
            { new: true }
        ).select("-password");

        if (!doctor) {
            return res.status(404).json({ success: false, message: "Doctor not found" });
        }

        return res.status(200).json({ success: true, message: "Doctor rejected", doctor });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
});

///////////////////////////////////////////////////////////

adminRouter.get("/appointments", requireAdmin, async (req, res) => {
    try {
        const appointments = await Appointment.find()
            .populate("doctorId", "firstName specialization")
            .populate("patientId", "firstName email")
            .sort({ createdAt: -1 });

        return res.status(200).json({ success: true, appointments });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
});

///////////////////////////////////////////////////////////

adminRouter.get("/contact-messages", requireAdmin, async (req, res) => {
    try {
        const messages = await ContactMessage.find().sort({ createdAt: -1 });
        return res.status(200).json({ success: true, messages });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = adminRouter;
