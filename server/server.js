const express = require('express')
const helmet = require('helmet')
const cors = require('cors')
const authRoutes = require('./routes/auth.routes')
const authenticateToken = require('./middlewares/auth.middleware')

const app = express()
const cookieParser = require('cookie-parser')
const CLIENT_URL = process.env.CLIENT_URL

app.use(cors({
    origin: CLIENT_URL, // Allow requests from this origin
    credentials: true   // Allow cookies to be sent
}))
app.use(express.json())
app.use(helmet())
app.use(cookieParser())
app.use('/api/auth', authRoutes)


const PORT = process.env.PORT
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`))
