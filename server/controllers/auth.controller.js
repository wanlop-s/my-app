const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const pool = require('../db')
const { generateAccessToken, generateRefreshToken } = require('../utils/token')

// Register
async function register(req, res) {
    try {
        const { username, password } = req.body

        // Check if user already exists
        const existingUser = await pool.query('SELECT username FROM users WHERE username = $1', [username])
        if (existingUser.rows.length > 0) {
            return res.status(400).json({ message: 'User already exists' })
        }

        const hashedPassword = await bcrypt.hash(password, 10)
        await pool.query(
            'INSERT INTO users (username, password) VALUES ($1, $2)',
            [username, hashedPassword]
        )

        res.status(201).json({ message: 'User registered successfully' })
    } catch (err) {
        console.log(err)
        res.status(500).json({ message: 'Server error' })
    }
}

// Login
async function login(req, res) {
    try {
        const { username, password } = req.body

        const result = await pool.query(
            'SELECT id, username, password FROM users WHERE username = $1', [username]
        )
        const user = result.rows[0]

        if (!user) return res.status(401).json({ message: 'Invalid credentials' })

        const isMatch = await bcrypt.compare(password, user.password)
        if (!isMatch || !user) return res.status(401).json({ message: 'Invalid credentials' })

        const accessToken = generateAccessToken(user)
        const refreshToken = generateRefreshToken(user)

        // Refresh token could be stored in DB
        await pool.query(
            'INSERT INTO refresh_tokens (user_id, token) VALUES ($1, $2)', [user.id, refreshToken]
        )

        res.json({ accessToken, refreshToken })

    } catch (err) {
        console.error(err)
        res.status(500).json({ message: 'Server error' })
    }
}

// Refresh Token
async function refresh(req, res) {
    try {
        const { token } = req.body
        if (!token) return res.status(401).json({ message: 'No token provided' })

        const result = await pool.query("SELECT token FROM refresh_tokens WHERE token = $1", [token])
        const storedToken = result.rows[0]

        if (!storedToken) return res.status(403).json({ message: 'Invalid token' })

        jwt.verify(token, process.env.REFRESH_SECRET, async (err, user) => {
            // if (err) return res.status(403).json({ message: 'Token expired' })
            if (err) {
                // If token is expired, remove it from DB
                await pool.query('DELETE FROM refresh_tokens WHERE token = $1', [token])
                return res.status(403).json({ message: 'Token expired' })
            }

            const accessToken = generateAccessToken({ id: user.id, username: user.username })
            res.json({ accessToken })
        })

    } catch (err) {
        console.error(err)
        res.status(500).json({ message: 'Server error' })
    }
}

// Logout
async function logout(req, res) {
    try {
        const { token } = req.body
        await pool.query("DELETE FROM refresh_tokens WHERE token = $1", [token])
        res.json({ message: 'Logged out successfully' })
    } catch (err) {
        console.error(err)
        res.status(500).json({ message: "Server error" })
    }
}

module.exports = { register, login, refresh, logout }