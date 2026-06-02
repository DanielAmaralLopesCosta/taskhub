import Message from '../models/Message.js'
import Task    from '../models/Task.js'

export async function getMessages(req, res, next) {
  try {
    const task = await Task.findById(req.params.taskId)
    if (!task) return res.status(404).json({ error: 'Task não encontrada.' })
    const isParticipant = [task.poster?.toString(), task.acceptor?.toString()]
      .includes(req.user._id.toString())
    if (!isParticipant) return res.status(403).json({ error: 'Sem permissão.' })
    const messages = await Message.find({ task: req.params.taskId })
      .populate('sender', 'name avatar').sort({ createdAt: 1 }).limit(100)
    // Marca como lidas
    await Message.updateMany({ task: req.params.taskId, sender: { $ne: req.user._id }, read: false }, { read: true })
    res.json({ messages })
  } catch (err) { next(err) }
}
