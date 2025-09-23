// middlewares/auth.middleware.js - Updated for httpOnly cookies
const jwt = require('jsonwebtoken')
const pool = require('../db')
const { generateAccessToken } = require('../utils/token')

async function authenticateToken(req, res, next) {
    try {
        let accessToken = req.cookies.accessToken
        
        // If no access token, try to refresh
        if (!accessToken) {
            const refreshed = await tryRefreshToken(req, res)
            if (!refreshed) {
                return res.status(401).json({ message: 'Authentication required' })
            }
            accessToken = req.cookies.accessToken
        }
        
        jwt.verify(accessToken, process.env.ACCESS_SECRET, async (err, decoded) => {
            if (err) {
                // Access token expired, try refresh
                const refreshed = await tryRefreshToken(req, res)
                if (!refreshed) {
                    return res.status(401).json({ message: 'Token expired' })
                }
                
                // Verify the new token
                const newToken = req.cookies.accessToken
                jwt.verify(newToken, process.env.ACCESS_SECRET, (newErr, newDecoded) => {
                    if (newErr) {
                        return res.status(401).json({ message: 'Authentication failed' })
                    }
                    req.user = newDecoded
                    next()
                })
            } else {
                req.user = decoded
                next()
            }
        })
        
    } catch (error) {
        console.error('Auth middleware error:', error)
        res.status(500).json({ message: 'Authentication error' })
    }
}

async function tryRefreshToken(req, res) {
    try {
        const refreshToken = req.cookies.refreshToken
        if (!refreshToken) return false
        
        // Check if refresh token exists in database
        const result = await pool.query(
            "SELECT token FROM refresh_tokens WHERE token = $1", 
            [refreshToken]
        )
        
        if (result.rows.length === 0) return false
        
        return new Promise((resolve) => {
            jwt.verify(refreshToken, process.env.REFRESH_SECRET, async (err, decoded) => {
                if (err) {
                    // Remove expired token
                    await pool.query('DELETE FROM refresh_tokens WHERE token = $1', [refreshToken])
                    resolve(false)
                    return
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
                
                resolve(true)
            })
        })
        
    } catch (error) {
        console.error('Token refresh error:', error)
        return false
    }
}

module.exports = authenticateToken