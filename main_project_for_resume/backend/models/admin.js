const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const { createToken } = require("../services/jwt_token");

const adminSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },

    password: {
        type: String,
        required: true
    },

    role: {
        type: String,
        default: "ADMIN"
    }

}, { timestamps: true });

adminSchema.pre("save", async function () {
    const admin = this;

    if (!admin.isModified("password")) return;

    const salt = await bcrypt.genSalt(10);
    admin.password = await bcrypt.hash(admin.password, salt);
});

adminSchema.statics.verifyAdminAndCreateToken = async function (email, password) {
    const admin = await this.findOne({ email });

    if (!admin) {
        throw new Error("Admin not found");
    }

    const isMatch = await bcrypt.compare(password, admin.password);

    if (!isMatch) {
        throw new Error("Incorrect Password");
    }

    return createToken(admin);
};

module.exports = mongoose.model("Admin", adminSchema);
