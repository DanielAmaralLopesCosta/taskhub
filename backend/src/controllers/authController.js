import User        from '../models/User.js'
import { signToken } from '../utils/jwt.js'

export async function register(req, res, next) {
  try {
    const { name, email, password, role } = req.body
    const safeRole = ['user','poster'].includes(role) ? role : 'user'
    const user  = await User.create({ name, email, password, role: safeRole })
    const token = signToken(user._id)
    res.status(201).json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role } })
  } catch (err) { next(err) }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body
    const user = await User.findOne({ email }).select('+password')
    if (!user || !(await user.comparePassword(password)))
      return res.status(401).json({ error: 'Credenciais inválidas.' })
    const token = signToken(user._id)
    res.json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role } })
  } catch (err) { next(err) }
}

export async function getMe(req, res) {
  const u = req.user
  res.json({ user: { id: u._id, name: u.name, email: u.email, role: u.role, rating: u.rating, reviewCount: u.reviewCount, completedTasks: u.completedTasks, bio: u.bio } })
}
