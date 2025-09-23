// controllers/auth.controller.js - Updated for security
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const pool = require('../db')
const { generateAccessToken, generateRefreshToken } = require('../utils/token')

// Register - Create new user account
async function register(req, res) {
    try {
        const { username, password } = req.body

        // Validate input
        if (!username || !password) {
            return res.status(400).json({ message: 'Username and password are required' })
        }

        if (password.length < 6) {
            return res.status(400).json({ message: 'Password must be at least 6 characters long' })
        }

        // Check if user already exists
        const existingUser = await pool.query(
            'SELECT username FROM users WHERE username = $1', 
            [username]
        )
        
        if (existingUser.rows.length > 0) {
            return res.status(400).json({ message: 'User already exists' })
        }

        // Hash password and create user
        const hashedPassword = await bcrypt.hash(password, 10)
        await pool.query(
            'INSERT INTO users (username, password) VALUES ($1, $2)',
            [username, hashedPassword]
        )

        res.status(201).json({ message: 'User registered successfully' })
        
    } catch (err) {
        console.error('Registration error:', err)
        res.status(500).json({ message: 'Server error' })
    }
}

// Login - No access token sent to client
async function login(req, res) {
    try {
        const { username, password } = req.body

        const result = await pool.query(
            'SELECT id, username, password FROM users WHERE username = $1', [username]
        )
        const user = result.rows[0]

        if (!user) return res.status(401).json({ message: 'Invalid credentials' })

        const isMatch = await bcrypt.compare(password, user.password)
        if (!isMatch) return res.status(401).json({ message: 'Invalid credentials' })

        const accessToken = generateAccessToken(user)
        const refreshToken = generateRefreshToken(user)

        // Store refresh token in DB
        await pool.query(
            'INSERT INTO refresh_tokens (user_id, token) VALUES ($1, $2)', 
            [user.id, refreshToken]
        )

        // Set BOTH tokens as httpOnly cookies
        res.cookie('refreshToken', refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        })
        
        res.cookie('accessToken', accessToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 15 * 60 * 1000, // 15 minutes
        })

        // Return user data only, NO tokens
        res.json({ 
            user: { 
                id: user.id, 
                username: user.username 
            } 
        })

    } catch (err) {
        console.error(err)
        res.status(500).json({ message: 'Server error' })
    }
}

// New endpoint to check auth status
async function me(req, res) {
    try {
        const accessToken = req.cookies.accessToken
        
        if (!accessToken) {
            // Try to refresh token
            return await autoRefresh(req, res)
        }
        
        jwt.verify(accessToken, process.env.ACCESS_SECRET, async (err, decoded) => {
            if (err) {
                // Token expired, try refresh
                return await autoRefresh(req, res)
            }
            
            // Token valid, return user data
            res.json({ 
                user: { 
                    id: decoded.id, 
                    username: decoded.username 
                } 
            })
        })
        
    } catch (err) {
        console.error(err)
        res.status(401).json({ message: 'Unauthorized' })
    }
}

// Auto refresh helper
async function autoRefresh(req, res) {
    try {
        const refreshToken = req.cookies.refreshToken
        if (!refreshToken) {
            return res.status(401).json({ message: 'No refresh token' })
        }

        const result = await pool.query(
            "SELECT token FROM refresh_tokens WHERE token = $1", 
            [refreshToken]
        )
        
        if (result.rows.length === 0) {
            return res.status(401).json({ message: 'Invalid refresh token' })
        }

        jwt.verify(refreshToken, process.env.REFRESH_SECRET, async (err, decoded) => {
            if (err) {
                // Remove expired token
                await pool.query('DELETE FROM refresh_tokens WHERE token = $1', [refreshToken])
                return res.status(401).json({ message: 'Refresh token expired' })
            }

            // Generate new access token
            const newAccessToken = generateAccessToken({
                id: decoded.id,
                username: decoded.username
            })
            
            // Set new access token cookie
            res.cookie('accessToken', newAccessToken, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'strict',
                maxAge: 15 * 60 * 1000, // 15 minutes
            })

            res.json({ 
                user: { 
                    id: decoded.id, 
                    username: decoded.username 
                } 
            })
        })

    } catch (err) {
        console.error(err)
        res.status(500).json({ message: 'Server error' })
    }
}

// Updated logout
async function logout(req, res) {
    try {
        const refreshToken = req.cookies.refreshToken
        if (refreshToken) {
            await pool.query("DELETE FROM refresh_tokens WHERE token = $1", [refreshToken])
        }

        // Clear both cookies
        res.clearCookie('refreshToken', {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
        })
        
        res.clearCookie('accessToken', {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
        })
        
        res.json({ message: 'Logged out successfully' })
    } catch (err) {
        console.error(err)
        res.status(500).json({ message: "Server error" })
    }
}

module.exports = { register, login, me, logout }