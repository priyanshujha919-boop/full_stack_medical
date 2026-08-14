const express = require("express");
const appointmentRouter = express.Router();
const mongoose = require("mongoose");
const Appointment = require("../models/appointment");
const QueueCounter = require("../models/queueCounter");
const Doctor = require("../models/doctors");
const { requireAuth, requireDoctor } = require("../middleware/auth");

// active appointments are the ones that still occupy a slot / a queue spot
const ACTIVE_STATUSES = ["PENDING", "ACCEPTED"];

///////////////////////////////////////////////////////////
// helper: checks the doctor's saved availability to see if the
// requested day/time is actually something the doctor offers

function isWithinAvailability(availability, appointmentDate, startTime, endTime) {
    const dayName = new Date(appointmentDate + "T00:00:00").toLocaleDateString("en-US", { weekday: "long" });

    const slotForDay = availability.find((slot) => slot.day === dayName);

    if (!slotForDay) return false;

    return startTime >= slotForDay.startTime && endTime <= slotForDay.endTime;
}

///////////////////////////////////////////////////////////
// public: which start times are already taken for a doctor on a date,
// so the frontend can grey them out before booking

appointmentRouter.get("/booked-slots", async (req, res) => {
    try {
        const { doctorId, date } = req.query;

        if (!doctorId || !date) {
            return res.status(400).json({ success: false, message: "doctorId and date are required" });
        }

        const booked = await Appointment.find({
            doctorId,
            appointmentDate: date,
            status: { $in: ACTIVE_STATUSES }
        }).select("startTime -_id");

        return res.status(200).json({
            success: true,
            bookedTimes: booked.map((a) => a.startTime)
        });

    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
});

///////////////////////////////////////////////////////////
// book an appointment - the patient is always taken from the logged in
// user (req.user), never trusted from the request body

appointmentRouter.post("/", requireAuth, async (req, res) => {
    try {
        const { doctorId, appointmentDate, startTime, endTime, reason, consultationType } = req.body;

        if (!doctorId || !appointmentDate || !startTime || !endTime) {
            return res.status(400).json({ success: false, message: "Missing required fields." });
        }

        if (!mongoose.Types.ObjectId.isValid(doctorId)) {
            return res.status(400).json({ success: false, message: "Invalid doctor id." });
        }

        const doctor = await Doctor.findById(doctorId);

        if (!doctor) {
            return res.status(404).json({ success: false, message: "Doctor not found." });
        }

        if (!isWithinAvailability(doctor.availability, appointmentDate, startTime, endTime)) {
            return res.status(400).json({ success: false, message: "Doctor is not available at this day/time." });
        }

        // this slot is exclusive - only one active appointment can hold it
        const clashingAppointment = await Appointment.findOne({
            doctorId,
            appointmentDate,
            startTime,
            status: { $in: ACTIVE_STATUSES }
        });

        if (clashingAppointment) {
            return res.status(409).json({ success: false, message: "This slot is already booked. Please pick another time." });
        }

        // atomically grab the next queue position for this doctor + date,
        // so two patients booking at the same time never collide
        const counter = await QueueCounter.findOneAndUpdate(
            { doctorId, date: appointmentDate },
            { $inc: { lastPosition: 1 } },
            { new: true, upsert: true }
        );

        const appointment = await Appointment.create({
            doctorId,
            patientId: req.user._id,
            appointmentDate,
            startTime,
            endTime,
            reason,
            consultationType,
            queuePosition: counter.lastPosition,
            status: "PENDING"
        });

        return res.status(201).json({
            success: true,
            message: "Appointment booked successfully",
            appointment
        });

    } catch (error) {
        console.error(error.message);
        return res.status(500).json({ success: false, message: error.message });
    }
});

///////////////////////////////////////////////////////////
// logged in patient's own appointments, newest first, with doctor
// details attached so the frontend doesn't need a second fetch per row

appointmentRouter.get("/my", requireAuth, async (req, res) => {
    try {
        const appointments = await Appointment.find({ patientId: req.user._id })
            .populate("doctorId", "firstName specialization hospitalName qualification experience address")
            .sort({ appointmentDate: -1, queuePosition: 1 });

        return res.status(200).json({ success: true, appointments });

    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
});

///////////////////////////////////////////////////////////
// logged in doctor's appointments

appointmentRouter.get("/doctor", requireDoctor, async (req, res) => {
    try {
        const appointments = await Appointment.find({ doctorId: req.doctor._id })
            .populate("patientId", "firstName email")
            .sort({ appointmentDate: 1, queuePosition: 1 });

        return res.status(200).json({ success: true, appointments });

    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
});

///////////////////////////////////////////////////////////

appointmentRouter.get("/:id", requireAuth, async (req, res) => {
    try {
        const appointment = await Appointment.findById(req.params.id)
            .populate("doctorId", "firstName specialization hospitalName")
            .populate("patientId", "firstName email");

        if (!appointment) {
            return res.status(404).json({ success: false, message: "Appointment not found" });
        }

        return res.status(200).json({ success: true, appointment });

    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
});

///////////////////////////////////////////////////////////
// after an appointment leaves the active queue (cancelled/rejected),
// shift everyone behind it up by one so the queue stays gap-free

async function closeQueueGap(doctorId, appointmentDate, removedPosition) {
    await Appointment.updateMany(
        {
            doctorId,
            appointmentDate,
            status: { $in: ACTIVE_STATUSES },
            queuePosition: { $gt: removedPosition }
        },
        { $inc: { queuePosition: -1 } }
    );
}

///////////////////////////////////////////////////////////
// doctor accepts a pending request

appointmentRouter.patch("/:id/accept", requireDoctor, async (req, res) => {
    try {
        const appointment = await Appointment.findOne({ _id: req.params.id, doctorId: req.doctor._id });

        if (!appointment) {
            return res.status(404).json({ success: false, message: "Appointment not found" });
        }

        if (appointment.status !== "PENDING") {
            return res.status(400).json({ success: false, message: "Only pending appointments can be accepted." });
        }

        appointment.status = "ACCEPTED";
        await appointment.save();

        return res.status(200).json({ success: true, message: "Appointment accepted", appointment });

    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
});

///////////////////////////////////////////////////////////
// doctor rejects a pending request

appointmentRouter.patch("/:id/reject", requireDoctor, async (req, res) => {
    try {
        const appointment = await Appointment.findOne({ _id: req.params.id, doctorId: req.doctor._id });

        if (!appointment) {
            return res.status(404).json({ success: false, message: "Appointment not found" });
        }

        if (!ACTIVE_STATUSES.includes(appointment.status)) {
            return res.status(400).json({ success: false, message: "This appointment can't be rejected anymore." });
        }

        appointment.status = "REJECTED";
        await appointment.save();
        await closeQueueGap(appointment.doctorId, appointment.appointmentDate, appointment.queuePosition);

        return res.status(200).json({ success: true, message: "Appointment rejected", appointment });

    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
});

///////////////////////////////////////////////////////////
// doctor marks an accepted appointment as completed

appointmentRouter.patch("/:id/complete", requireDoctor, async (req, res) => {
    try {
        const appointment = await Appointment.findOne({ _id: req.params.id, doctorId: req.doctor._id });

        if (!appointment) {
            return res.status(404).json({ success: false, message: "Appointment not found" });
        }

        if (appointment.status !== "ACCEPTED") {
            return res.status(400).json({ success: false, message: "Only accepted appointments can be completed." });
        }

        appointment.status = "COMPLETED";
        await appointment.save();
        await closeQueueGap(appointment.doctorId, appointment.appointmentDate, appointment.queuePosition);

        return res.status(200).json({ success: true, message: "Appointment marked as completed", appointment });

    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
});

///////////////////////////////////////////////////////////
// patient cancels their own appointment before it happens

appointmentRouter.patch("/:id/cancel", requireAuth, async (req, res) => {
    try {
        const appointment = await Appointment.findOne({ _id: req.params.id, patientId: req.user._id });

        if (!appointment) {
            return res.status(404).json({ success: false, message: "Appointment not found" });
        }

        if (!ACTIVE_STATUSES.includes(appointment.status)) {
            return res.status(400).json({ success: false, message: "This appointment can't be cancelled anymore." });
        }

        appointment.status = "CANCELLED";
        await appointment.save();
        await closeQueueGap(appointment.doctorId, appointment.appointmentDate, appointment.queuePosition);

        return res.status(200).json({ success: true, message: "Appointment cancelled", appointment });

    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = appointmentRouter;
