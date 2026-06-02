import Task from '../models/Task.js'

const PAGE = 10

export async function getTasks(req, res, next) {
  try {
    const { category, status = 'open', page = 1, q } = req.query
    const filter = { status }
    if (category) filter.category = category
    if (q) filter.$or = [
      { title:       { $regex: q, $options: 'i' } },
      { description: { $regex: q, $options: 'i' } },
    ]
    const total = await Task.countDocuments(filter)
    const tasks = await Task.find(filter)
      .populate('poster', 'name rating reviewCount isOnline')
      .sort({ createdAt: -1 })
      .skip((page - 1) * PAGE).limit(PAGE)
    res.json({ tasks, pagination: { total, page: +page, pages: Math.ceil(total / PAGE) } })
  } catch (err) { next(err) }
}

export async function getTask(req, res, next) {
  try {
    const task = await Task.findById(req.params.id)
      .populate('poster',   'name rating reviewCount bio isOnline')
      .populate('acceptor', 'name rating reviewCount bio isOnline')
    if (!task) return res.status(404).json({ error: 'Task não encontrada.' })
    res.json({ task })
  } catch (err) { next(err) }
}

export async function createTask(req, res, next) {
  try {
    const task = await Task.create({ ...req.body, poster: req.user._id })
    res.status(201).json({ task })
  } catch (err) { next(err) }
}

export async function updateTask(req, res, next) {
  try {
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, poster: req.user._id },
      req.body, { new: true, runValidators: true }
    )
    if (!task) return res.status(404).json({ error: 'Task não encontrada ou sem permissão.' })
    res.json({ task })
  } catch (err) { next(err) }
}

export async function deleteTask(req, res, next) {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, poster: req.user._id, status: 'open' })
    if (!task) return res.status(404).json({ error: 'Não foi possível remover.' })
    res.json({ message: 'Task removida.' })
  } catch (err) { next(err) }
}

export async function completeTask(req, res, next) {
  try {
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, poster: req.user._id, status: 'in_progress' },
      { status: 'completed' }, { new: true }
    )
    if (!task) return res.status(404).json({ error: 'Task não encontrada.' })
    // Notifica acceptor via Socket.io
    req.app.get('io').notifyUser(task.acceptor.toString(), 'task_completed', {
      taskId: task._id, title: task.title
    })
    res.json({ task })
  } catch (err) { next(err) }
}
