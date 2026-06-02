import { Router } from 'express'
import { createReview, getUserReviews } from '../controllers/reviewController.js'
import { protect } from '../middleware/auth.js'

const router = Router()
router.post('/task/:taskId',     protect, createReview)
router.get('/user/:userId',      getUserReviews)
export default router
