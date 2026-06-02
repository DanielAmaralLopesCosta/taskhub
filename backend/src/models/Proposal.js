import mongoose from 'mongoose'

const proposalSchema = new mongoose.Schema({
  task:      { type: mongoose.Schema.Types.ObjectId, ref: 'Task', required: true },
  applicant: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  message:   { type: String, required: true, maxlength: 500 },
  price:     { type: Number, required: true, min: 1 },
  status:    { type: String, enum: ['pending','accepted','rejected'], default: 'pending' },
}, { timestamps: true })

proposalSchema.index({ task: 1, applicant: 1 }, { unique: true })

export default mongoose.model('Proposal', proposalSchema)
