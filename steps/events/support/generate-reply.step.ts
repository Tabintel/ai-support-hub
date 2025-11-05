import { EventConfig, Handlers } from 'motia'
import { z } from 'zod'
import { generateReply } from '../../../src/services/openai'
import { prisma } from '../../../src/services/prisma'

export const config: EventConfig = {
  type: 'event',
  name: 'SupportGenerateReply',
  description: 'Generate AI response using Groq LLM based on ticket and customer context',
  flows: ['support-hub'],
  subscribes: ['support.customer.ready'],
  emits: ['support.reply.ready'],
  input: z.object({
    ticketId: z.string(),
    customerId: z.string(),
    email: z.string().email(),
    name: z.string().nullable(),
    message: z.string(),
  }),
}

export const handler: Handlers['SupportGenerateReply'] = async (input, { emit, logger }) => {
  try {
    // Ensure customerId is a non-null string
    const customerId = input.customerId || 'unknown-customer';
    
    logger.info('🔄 [1/3] Starting to generate AI reply', { 
      ticketId: input.ticketId,
      customerId,
      email: input.email
    })

    // Step 1: Generate reply with OpenAI
    logger.info('🤖 [2/3] Calling Groq LLM to generate reply...')
    const { content, model } = await generateReply({
      customerName: input.name,
      customerEmail: input.email,
      message: input.message,
      context: {},
    })
    
    logger.info('✅ Groq LLM response received', { model, contentLength: content?.length })

    // Step 2: Save to database
    logger.info('💾 [3/3] Saving response to database...')
    const response = await prisma.ticketResponse.create({
      data: {
        ticketId: input.ticketId,
        model,
        content,
      },
    })
    
    logger.info('✅ Response saved to database', { 
      responseId: response.id,
      ticketId: response.ticketId 
    })

    // Step 3: Emit event for next step
    logger.info('🚀 Emitting support.reply.ready event')
    await emit({
      topic: 'support.reply.ready',
      data: {
        ticketId: input.ticketId,
        email: input.email,
        name: input.name,
        reply: content,
      },
    })
    
    logger.info('✅ Event emitted successfully')
    
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    const stack = error instanceof Error ? error.stack : undefined;
    
    logger.error('❌ Error in SupportGenerateReply:', {
      error: errorMessage,
      stack,
      input: JSON.stringify(input, null, 2)
    })
    
    // Re-throw to ensure the error is logged by Motia
    throw error instanceof Error ? error : new Error(errorMessage);
  }
}
