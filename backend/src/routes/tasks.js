import { Router } from 'express'
import { getTasks, getTask, createTask, updateTask, deleteTask, completeTask } from '../controllers/taskController.js'
import { protect } from '../middleware/auth.js'

const router = Router()
router.get('/',              getTasks)
router.get('/:id',           getTask)
router.post('/',    protect, createTask)
router.put('/:id',  protect, updateTask)
router.delete('/:id', protect, deleteTask)
router.patch('/:id/complete', protect, completeTask)
export default router
