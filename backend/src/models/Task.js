import mongoose from 'mongoose'

const CATEGORIES = ['tecnologia','design','redação','marketing','entrega','limpeza','montagem','aulas','outro']
const STATUS     = ['open','in_progress','completed','cancelled']

const taskSchema = new mongoose.Schema({
  poster:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  acceptor:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  title:       { type: String, required: true, trim: true, maxlength: 100 },
  description: { type: String, required: true, maxlength: 1000 },
  category:    { type: String, required: true, enum: CATEGORIES },
  budget:      { type: Number, required: true, min: 5 },
  location:    { type: String, trim: true, default: 'Remoto' },
  deadline:    { type: Date },
  status:      { type: String, enum: STATUS, default: 'open' },
  tags:        [String],
  paymentIntentId: { type: String },
  isPaid:      { type: Boolean, default: false },
}, { timestamps: true })

taskSchema.index({ status: 1, category: 1 })
taskSchema.index({ poster: 1 })

export default mongoose.model('Task', taskSchema)
