import Proposal from '../models/Proposal.js'
import Task     from '../models/Task.js'
import User     from '../models/User.js'

export async function getProposals(req, res, next) {
  try {
    const task = await Task.findById(req.params.taskId)
    if (!task) return res.status(404).json({ error: 'Task não encontrada.' })
    if (task.poster.toString() !== req.user._id.toString())
      return res.status(403).json({ error: 'Sem permissão.' })
    const proposals = await Proposal.find({ task: req.params.taskId })
      .populate('applicant', 'name rating reviewCount completedTasks bio')
    res.json({ proposals })
  } catch (err) { next(err) }
}

export async function createProposal(req, res, next) {
  try {
    const task = await Task.findById(req.params.taskId)
    if (!task || task.status !== 'open')
      return res.status(400).json({ error: 'Task não disponível.' })
    if (task.poster.toString() === req.user._id.toString())
      return res.status(400).json({ error: 'Não pode propor na própria task.' })
    const proposal = await Proposal.create({
      task: req.params.taskId, applicant: req.user._id, ...req.body
    })
    // Notifica poster em tempo real
    req.app.get('io').notifyUser(task.poster.toString(), 'new_proposal', {
      taskId: task._id, taskTitle: task.title,
      applicant: req.user.name, proposalId: proposal._id
    })
    res.status(201).json({ proposal })
  } catch (err) { next(err) }
}

export async function acceptProposal(req, res, next) {
  try {
    const proposal = await Proposal.findById(req.params.id).populate('task')
    if (!proposal) return res.status(404).json({ error: 'Proposta não encontrada.' })
    if (proposal.task.poster.toString() !== req.user._id.toString())
      return res.status(403).json({ error: 'Sem permissão.' })

    // Aceita esta e rejeita as outras
    await Proposal.updateMany({ task: proposal.task._id }, { status: 'rejected' })
    proposal.status = 'accepted'; await proposal.save()
    await Task.findByIdAndUpdate(proposal.task._id, {
      status: 'in_progress', acceptor: proposal.applicant
    })

    // Notifica applicant
    req.app.get('io').notifyUser(proposal.applicant.toString(), 'proposal_accepted', {
      taskId: proposal.task._id, taskTitle: proposal.task.title
    })
    res.json({ proposal })
  } catch (err) { next(err) }
}
