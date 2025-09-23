// routes/auth.routes.js - Add /me endpoint
const express = require('express')
const { register, login, me, logout } = require('../controllers/auth.controller')
// const authenticateToken = require('../middlewares/auth.middleware')
const router = express.Router()

router.post('/register', register)
router.post('/login', login)
router.get('/me', me) // New endpoint for checking auth status
router.post('/logout', logout)

module.exports = router