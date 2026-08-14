const { verifyToken } = require("../services/jwt_token");

// checks the "token" cookie (set on user login) and puts the user on req.user
function requireAuth(req, res, next) {
    const token = req.cookies.token;

    if (!token) {
        return res.status(401).json({ success: false, message: "Please login first." });
    }

    try {
        const payload = verifyToken(token);
        req.user = payload; // { _id, email, role }
        next();
    } catch (error) {
        return res.status(403).json({ success: false, message: "Invalid or expired login." });
    }
}

// checks the "doctorToken" cookie (set on doctor login) and puts the doctor on req.doctor
function requireDoctor(req, res, next) {
    const token = req.cookies.doctorToken;

    if (!token) {
        return res.status(401).json({ success: false, message: "Please login as a doctor first." });
    }

    try {
        const payload = verifyToken(token);
        req.doctor = payload; // { _id, email, role }
        next();
    } catch (error) {
        return res.status(403).json({ success: false, message: "Invalid or expired login." });
    }
}

// checks the "adminToken" cookie (set on admin login) and puts the admin on req.admin
function requireAdmin(req, res, next) {
    const token = req.cookies.adminToken;

    if (!token) {
        return res.status(401).json({ success: false, message: "Please login as admin first." });
    }

    try {
        const payload = verifyToken(token);

        if (payload.role !== "ADMIN") {
            return res.status(403).json({ success: false, message: "Not authorized." });
        }

        req.admin = payload;
        next();
    } catch (error) {
        return res.status(403).json({ success: false, message: "Invalid or expired login." });
    }
}

module.exports = {
    requireAuth,
    requireDoctor,
    requireAdmin,
};
