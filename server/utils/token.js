require('dotenv').config()

const jwt = require('jsonwebtoken')

const ACCESS_SECRET = process.env.ACCESS_SECRET
const REFRESH_SECRET = process.env.REFRESH_SECRET

function generateAccessToken(user) {
    return jwt.sign({ id: user.id, username: user.username }, ACCESS_SECRET, { expiresIn: '15m' })
}

function generateRefreshToken(user) {
    return jwt.sign({ id: user.id, username: user.username }, REFRESH_SECRET, { expiresIn: '7d' })
}

module.exports = { generateAccessToken, generateRefreshToken, ACCESS_SECRET, REFRESH_SECRET }