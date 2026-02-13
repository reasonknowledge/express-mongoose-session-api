// app.js
const express = require('express')
const path = require('path')
const session = require('express-session')
const MongoStore = require('connect-mongo')
const cors = require('cors')

const adminRoutes = require('./routes/adminRoutes')
const studentRoutes = require('./routes/studentRoutes')

const connectDB = require('./config/db')

require('dotenv').config()

const app = express()
const PORT = process.env.PORT || 3000

connectDB()

app.use(
  cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
  })
)

app.use(express.json())

app.use(express.urlencoded({ extended: true }))

const sessionStore = MongoStore.create({
  mongoUrl: process.env.MONGODB_URI,
  collectionName: 'sessions',
  ttl: 60 * 60,
  autoRemove: 'interval',
  autoRemoveInterval: 10,
})

app.use(
  session({
    secret: process.env.SESSION_SECRET,
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: process.env.NODE_ENV === 'production',
      httpOnly: true,
      maxAge: 3600000,
      sameSite: 'Lax',
    },
    name: 'connect.sid',
  })
)

app.use(express.static(path.join(__dirname, 'public')))

app.get('/', (req, res) => {
  res.status(200).json({
    message: "Bienvenue sur l'API de gestion des admins et étudiants (sessions MongoDB)!",
  })
})

app.use('/api/admins', adminRoutes)

app.use('/api/students', studentRoutes)

app.use((err, req, res, next) => {
  console.error(err.stack)
  res.status(500).json({ message: "Quelque chose s'est mal passé !", error: err.message })
})

app.listen(PORT, () => {
  console.log(`Serveur API démarré sur le port http://localhost:${PORT}`)
})
