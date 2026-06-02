import 'dotenv/config'
import express   from 'express'
import cors      from 'cors'
import morgan    from 'morgan'
import mongoose  from 'mongoose'
import { createServer } from 'http'
import { Server }       from 'socket.io'

import authRoutes     from './routes/auth.js'
import taskRoutes     from './routes/tasks.js'
import proposalRoutes from './routes/proposals.js'
import reviewRoutes   from './routes/reviews.js'
import paymentRoutes  from './routes/payments.js'
import chatRoutes     from './routes/chat.js'
import { errorHandler } from './middleware/errorHandler.js'
import { initSocket }   from './socket/index.js'

const app    = express()
const server = createServer(app)
const io     = new Server(server, {
  cors: { origin: process.env.FRONTEND_URL || '*', credentials: true }
})

// Torna io acessível nos controllers via req.app.get('io')
app.set('io', io)

app.use(cors({ origin: process.env.FRONTEND_URL || '*', credentials: true }))
app.use(express.json())
app.use(morgan('dev'))

app.get('/', (_req, res) => res.json({ message: 'TaskHub API v1.0 OK' }))
app.use('/api/auth',      authRoutes)
app.use('/api/tasks',     taskRoutes)
app.use('/api/proposals', proposalRoutes)
app.use('/api/reviews',   reviewRoutes)
app.use('/api/payments',  paymentRoutes)
app.use('/api/chat',      chatRoutes)
app.use(errorHandler)

initSocket(io)

const PORT = process.env.PORT || 5000
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('MongoDB conectado')
    server.listen(PORT, () => console.log(`Servidor + Socket.io na porta ${PORT}`))
  })
  .catch(err => { console.error('Erro MongoDB:', err.message); process.exit(1) })
