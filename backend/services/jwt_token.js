const jwt = require("jsonwebtoken");

// Crash at startup if JWT_SECRET is not set — never fall back to a weak default
if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET environment variable is required but not set.");
}

const secret = process.env.JWT_SECRET;

function createToken(user) {
    const payload = {
        _id: user.id,
        email: user.email,
        role: user.role,
    };

    // Token expires in 7 days — logout is now meaningful
    const token = jwt.sign(payload, secret, { expiresIn: "7d" });

    return token;
}

function verifyToken(token) {
    const payload = jwt.verify(token, secret);
    return payload;
}

module.exports = {
    createToken,
    verifyToken,
};
