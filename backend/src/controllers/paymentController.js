import Stripe from 'stripe'
import Task   from '../models/Task.js'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)

// Cria PaymentIntent para a task
export async function createPaymentIntent(req, res, next) {
  try {
    const task = await Task.findById(req.params.taskId)
    if (!task) return res.status(404).json({ error: 'Task não encontrada.' })
    if (task.poster.toString() !== req.user._id.toString())
      return res.status(403).json({ error: 'Sem permissão.' })

    const intent = await stripe.paymentIntents.create({
      amount:   Math.round(task.budget * 100), // centavos
      currency: 'brl',
      metadata: { taskId: task._id.toString(), userId: req.user._id.toString() },
    })

    await Task.findByIdAndUpdate(task._id, { paymentIntentId: intent.id })
    res.json({ clientSecret: intent.client_secret })
  } catch (err) { next(err) }
}

// Webhook do Stripe (confirma pagamento)
export async function stripeWebhook(req, res) {
  const sig = req.headers['stripe-signature']
  let event
  try {
    event = stripe.webhooks.constructEvent(req.rawBody, sig, process.env.STRIPE_WEBHOOK_SECRET)
  } catch { return res.status(400).json({ error: 'Webhook inválido.' }) }

  if (event.type === 'payment_intent.succeeded') {
    const { taskId } = event.data.object.metadata
    await Task.findByIdAndUpdate(taskId, { isPaid: true })
  }
  res.json({ received: true })
}
