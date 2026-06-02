import { Router } from 'express'
import { body }   from 'express-validator'
import { register, login, getMe } from '../controllers/authController.js'
import { protect } from '../middleware/auth.js'

const v = (rules) => [...rules, async (req, res, next) => {
  const { validationResult } = await import('express-validator')
  const err = validationResult(req)
  if (!err.isEmpty()) return res.status(400).json({ error: err.array()[0].msg })
  next()
}]

const router = Router()
router.post('/register', v([
  body('name').notEmpty().withMessage('Nome obrigatório'),
  body('email').isEmail().withMessage('E-mail inválido').normalizeEmail(),
  body('password').isLength({ min: 6 }).withMessage('Senha: mínimo 6 chars'),
]), register)
router.post('/login', v([
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty(),
]), login)
router.get('/me', protect, getMe)
export default router
