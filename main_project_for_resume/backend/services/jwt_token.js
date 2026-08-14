const jwt = require("jsonwebtoken");
const secret = process.env.JWT_SECRET || "pokemon";

function createToken(user){
    const payload = {
        _id : user.id ,
        email : user.email ,
        role : user.role ,
    }

    const token  = jwt.sign(payload,secret);

    return token ;
}

function verifyToken(token){
    const payload = jwt.verify(token,secret);
    return payload ;
}

module.exports = {
    createToken,
    verifyToken,
}
