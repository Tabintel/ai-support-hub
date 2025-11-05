import { ApiRouteConfig, Handlers } from 'motia'
import { z } from 'zod'

export const config: ApiRouteConfig = {
  type: 'api',
  name: 'SupportTicketsCreate',
  description: 'Receive a support ticket and emit processing event',
  flows: ['support-hub'],
  method: 'POST',
  path: '/tickets',
  bodySchema: z.object({
    email: z.string().email(),
    name: z.string().optional(),
    message: z.string().min(1),
  }),
  responseSchema: {
    202: z.object({ accepted: z.boolean(), traceId: z.string() }),
  },
  emits: ['support.ticket.received'],
}

export const handler: Handlers['SupportTicketsCreate'] = async (req, { emit, traceId, logger }) => {
  logger.info('Received support ticket', { body: req.body })
  const { email, name, message } = req.body

  await emit({
    topic: 'support.ticket.received',
    data: { email, name, message },
  })

  return { status: 202, body: { accepted: true, traceId } }
}
