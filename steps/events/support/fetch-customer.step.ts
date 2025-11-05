import { EventConfig, Handlers } from 'motia'
import { z } from 'zod'
import { prisma } from '../../../src/services/prisma'

export const config: EventConfig = {
  type: 'event',
  name: 'SupportFetchCustomer',
  description: 'Upsert customer, create ticket, and emit context for reply generation',
  flows: ['support-hub'],
  subscribes: ['support.ticket.received'],
  emits: ['support.customer.ready'],
  input: z.object({
    email: z.string().email(),
    name: z.string().optional(),
    message: z.string(),
  }),
}

export const handler: Handlers['SupportFetchCustomer'] = async (input, { emit, logger }) => {
  logger.info('Fetching customer and creating ticket', { input })

  const customer = await prisma.customer.upsert({
    where: { email: input.email },
    update: { name: input.name ?? undefined },
    create: { email: input.email, name: input.name },
  })

  const ticket = await prisma.ticket.create({
    data: { customerId: customer.id, message: input.message },
  })

  await emit({
    topic: 'support.customer.ready',
    data: {
      ticketId: ticket.id,
      customerId: customer.id,
      email: customer.email,
      name: customer.name ?? null,
      message: input.message,
    },
  })
}
