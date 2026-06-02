import { Router } from 'express'
import { getMessages } from '../controllers/chatController.js'
import { protect }     from '../middleware/auth.js'

const router = Router()
router.get('/task/:taskId', protect, getMessages)
export default router
