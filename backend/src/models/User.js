import mongoose from 'mongoose'
import bcrypt   from 'bcryptjs'

const userSchema = new mongoose.Schema({
  name:     { type: String, required: true, trim: true },
  email:    { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, minlength: 6, select: false },
  role:     { type: String, enum: ['user', 'poster', 'admin'], default: 'user' },
  avatar:   { type: String, default: '' },
  bio:      { type: String, maxlength: 300, default: '' },
  rating:   { type: Number, default: 0 },
  reviewCount: { type: Number, default: 0 },
  stripeCustomerId: { type: String },
  completedTasks:   { type: Number, default: 0 },
  isOnline: { type: Boolean, default: false },
}, { timestamps: true })

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next()
  this.password = await bcrypt.hash(this.password, 12)
  next()
})
userSchema.methods.comparePassword = function (candidate) {
  return bcrypt.compare(candidate, this.password)
}

export default mongoose.model('User', userSchema)
