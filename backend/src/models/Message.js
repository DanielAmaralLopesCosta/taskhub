import mongoose from 'mongoose'

const messageSchema = new mongoose.Schema({
  task:    { type: mongoose.Schema.Types.ObjectId, ref: 'Task', required: true },
  sender:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  content: { type: String, required: true, maxlength: 1000 },
  read:    { type: Boolean, default: false },
}, { timestamps: true })

messageSchema.index({ task: 1, createdAt: 1 })

export default mongoose.model('Message', messageSchema)
