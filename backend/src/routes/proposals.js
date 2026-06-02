import { Router } from 'express'
import { getProposals, createProposal, acceptProposal } from '../controllers/proposalController.js'
import { protect } from '../middleware/auth.js'

const router = Router()
router.get('/task/:taskId',     protect, getProposals)
router.post('/task/:taskId',    protect, createProposal)
router.patch('/:id/accept',     protect, acceptProposal)
export default router
