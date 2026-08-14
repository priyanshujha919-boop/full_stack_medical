const { verifyToken } = require("../services/jwt_token");

// ── Patient middleware ────────────────────────────────────────────────────────
// Reads the "token" cookie, verifies it, and enforces role === "USER"
function requireAuth(req, res, next) {
    const token = req.cookies.token;

    if (!token) {
        return res.status(401).json({ success: false, message: "Please login first." });
    }

    try {
        const payload = verifyToken(token);

        if (payload.role !== "USER") {
            return res.status(403).json({ success: false, message: "Access denied. Patient account required." });
        }

        req.user = payload; // { _id, email, role }
        next();
    } catch (error) {
        return res.status(403).json({ success: false, message: "Invalid or expired login. Please login again." });
    }
}

// ── Doctor middleware ─────────────────────────────────────────────────────────
// Reads the "doctorToken" cookie, verifies it, and enforces role === "DOCTOR"
function requireDoctor(req, res, next) {
    const token = req.cookies.doctorToken;

    if (!token) {
        return res.status(401).json({ success: false, message: "Please login as a doctor first." });
    }

    try {
        const payload = verifyToken(token);

        if (payload.role !== "DOCTOR") {
            return res.status(403).json({ success: false, message: "Access denied. Doctor account required." });
        }

        req.doctor = payload; // { _id, email, role }
        next();
    } catch (error) {
        return res.status(403).json({ success: false, message: "Invalid or expired login. Please login again." });
    }
}

// ── Admin middleware ──────────────────────────────────────────────────────────
// Reads the "adminToken" cookie, verifies it, and enforces role === "ADMIN"
function requireAdmin(req, res, next) {
    const token = req.cookies.adminToken;

    if (!token) {
        return res.status(401).json({ success: false, message: "Please login as admin first." });
    }

    try {
        const payload = verifyToken(token);

        if (payload.role !== "ADMIN") {
            return res.status(403).json({ success: false, message: "Access denied. Admin account required." });
        }

        req.admin = payload;
        next();
    } catch (error) {
        return res.status(403).json({ success: false, message: "Invalid or expired login. Please login again." });
    }
}

module.exports = {
    requireAuth,
    requireDoctor,
    requireAdmin,
};
