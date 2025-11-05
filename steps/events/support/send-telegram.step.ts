import { EventConfig, Handlers } from 'motia'
import { z } from 'zod'
import { sendTelegramMessage } from '../../../src/services/telegram'

export const config: EventConfig = {
  type: 'event',
  name: 'SupportSendTelegram',
  description: 'Send the generated reply to the support team via Telegram',
  flows: ['support-hub'],
  subscribes: ['support.reply.ready'],
  emits: [],
  input: z.object({
    ticketId: z.string(),
    email: z.string().email(),
    name: z.string().nullable(),
    reply: z.string(),
  }),
}

export const handler: Handlers['SupportSendTelegram'] = async (input, { logger }) => {
  try {
    logger.info(' [1/2] Preparing Telegram message', { 
      ticketId: input.ticketId,
      email: input.email
    })

    const message = ` *New Support Ticket*\n\n` +
      `*From:* ${input.name || 'N/A'} (${input.email})\n` +
      `*Ticket ID:* ${input.ticketId}\n\n` +
      `*AI Response:*\n${input.reply}`

    logger.info(' [2/2] Sending message to Telegram...')
    await sendTelegramMessage(message)
    
    logger.info(' Telegram message sent successfully')
    
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    const stack = error instanceof Error ? error.stack : undefined;
    
    logger.error(' Failed to send Telegram message:', {
      error: errorMessage,
      stack,
      input: {
        ticketId: input.ticketId,
        email: input.email,
        replyLength: input.reply.length
      }
    })
    
    // Don't re-throw to prevent the entire flow from failing
    // Just log the error and continue
  }
}
