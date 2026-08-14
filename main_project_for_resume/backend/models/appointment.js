const mongoose = require("mongoose");

const appointmentSchema = new mongoose.Schema({
    doctorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Doctor",
        required: true
    },

    patientId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    // stored as YYYY-MM-DD so it's easy to group appointments by day
    appointmentDate: {
        type: String,
        required: true
    },

    startTime: {
        type: String,
        required: true
    },

    endTime: {
        type: String,
        required: true
    },

    reason: {
        type: String,
        default: ""
    },

    consultationType: {
        type: String,
        enum: ["In-Person", "Online"],
        default: "In-Person"
    },

    // position of this patient in the doctor's FIFO queue for that date
    queuePosition: {
        type: Number,
        required: true
    },

    status: {
        type: String,
        enum: ["PENDING", "ACCEPTED", "REJECTED", "COMPLETED", "CANCELLED"],
        default: "PENDING"
    }

}, { timestamps: true });

module.exports = mongoose.model("Appointment", appointmentSchema);
