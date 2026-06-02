import Review from '../models/Review.js'
import User   from '../models/User.js'
import Task   from '../models/Task.js'

export async function createReview(req, res, next) {
  try {
    const task = await Task.findById(req.params.taskId)
    if (!task || task.status !== 'completed')
      return res.status(400).json({ error: 'Task não concluída.' })

    const isParticipant = [task.poster?.toString(), task.acceptor?.toString()].includes(req.user._id.toString())
    if (!isParticipant) return res.status(403).json({ error: 'Sem permissão.' })

    const reviewed = req.user._id.toString() === task.poster.toString()
      ? task.acceptor : task.poster

    const review = await Review.create({
      task: task._id, reviewer: req.user._id, reviewed, ...req.body
    })

    // Recalcula rating do avaliado
    const allReviews = await Review.find({ reviewed })
    const avg = allReviews.reduce((s, r) => s + r.rating, 0) / allReviews.length
    await User.findByIdAndUpdate(reviewed, {
      rating: Math.round(avg * 10) / 10,
      reviewCount: allReviews.length,
      $inc: { completedTasks: 1 }
    })

    res.status(201).json({ review })
  } catch (err) { next(err) }
}

export async function getUserReviews(req, res, next) {
  try {
    const reviews = await Review.find({ reviewed: req.params.userId })
      .populate('reviewer', 'name').populate('task', 'title').sort({ createdAt: -1 })
    res.json({ reviews })
  } catch (err) { next(err) }
}
