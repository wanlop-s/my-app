const express = require('express')
const cors = require('cors')
const authRoutes = require('./routes/auth.routes')
const authenticateToken = require('./middlewares/auth.middleware')

const app = express()
app.use(cors())
app.use(express.json())

app.use('/api/auth', authRoutes)

app.get('/protected', authenticateToken, (req, res) => {
    res.json({ message: 'This is a protected route', user: req.user })
})

const PORT = process.env.PORT || 5100
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`))
