const mongoose = require("mongoose");

// one document per doctor + date, keeps track of the last queue position
// given out. we $inc this atomically so two patients booking at the same
// time can't get the same queue position.
const queueCounterSchema = new mongoose.Schema({
    doctorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Doctor",
        required: true
    },

    date: {
        type: String,
        required: true
    },

    lastPosition: {
        type: Number,
        default: 0
    }
});

queueCounterSchema.index({ doctorId: 1, date: 1 }, { unique: true });

module.exports = mongoose.model("QueueCounter", queueCounterSchema);
