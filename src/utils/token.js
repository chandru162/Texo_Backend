const jwt = require('jsonwebtoken')
const env = require('../utils/config');


const generateAccessToken = (id)=>{
    return jwt.sign({id},env.JWT_ACCESS_KEY,{expiresIn:env.ACCESS_TOKEN_EXPIRES_IN})
}

const generateRefreshToken = (id)=>{
    return jwt.sign({id},env.JWT_REFRESH_KEY,{expiresIn:env.REFRESH_TOKEN_EXPIRES_IN})
}

const verifyAccessToken = (token)=>{
    return jwt.verify(token,env.JWT_ACCESS_KEY)
}

const verifyRefreshToken = (token)=>{
    return jwt.verify(token,env.JWT_REFRESH_KEY)
}

module.exports = {
    generateAccessToken,
    generateRefreshToken,
    verifyAccessToken,
    verifyRefreshToken
}
