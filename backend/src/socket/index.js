import Message from '../models/Message.js'
import User    from '../models/User.js'
import jwt     from 'jsonwebtoken'

export function initSocket(io) {
  // Autenticação via token no handshake
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token
      if (!token) return next(new Error('Token ausente'))
      const decoded = jwt.verify(token, process.env.JWT_SECRET)
      socket.userId = decoded.id
      next()
    } catch { next(new Error('Token inválido')) }
  })

  io.on('connection', async (socket) => {
    const userId = socket.userId
    await User.findByIdAndUpdate(userId, { isOnline: true })
    console.log(`Socket conectado: ${userId}`)

    // Entra na sala da task (chat privado entre poster e acceptor)
    socket.on('join_task', (taskId) => {
      socket.join(`task:${taskId}`)
    })

    // Nova mensagem no chat
    socket.on('send_message', async ({ taskId, content }) => {
      try {
        const msg = await Message.create({ task: taskId, sender: userId, content })
        const populated = await msg.populate('sender', 'name avatar')
        io.to(`task:${taskId}`).emit('new_message', populated)
      } catch (e) { socket.emit('error', { message: e.message }) }
    })

    // Notificação em tempo real (nova proposta, tarefa aceita, etc.)
    socket.on('join_user', () => {
      socket.join(`user:${userId}`)
    })

    socket.on('disconnect', async () => {
      await User.findByIdAndUpdate(userId, { isOnline: false })
      console.log(`Socket desconectado: ${userId}`)
    })
  })

  // Helper global para emitir notificação para um usuário específico
  io.notifyUser = (userId, event, data) => {
    io.to(`user:${userId}`).emit(event, data)
  }
}
