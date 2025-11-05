import Groq from 'groq-sdk';

// Validate that the API key is set
if (!process.env.GROQ_API_KEY) {
  throw new Error('GROQ_API_KEY environment variable is not set. Please add it to your .env file.');
}

// Initialize Groq client with API key from environment variables
const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

export interface GenerateReplyOptions {
  customerName: string | null;
  customerEmail: string;
  message: string;
  context: Record<string, unknown>;
}

export async function generateReply({ 
  customerName, 
  customerEmail, 
  message, 
  context 
}: GenerateReplyOptions) {
  try {
    const response = await groq.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: `You are a helpful customer support agent. Respond to the customer's inquiry in a friendly and professional manner.`,
        },
        {
          role: 'user',
          content: `Customer: ${customerName || 'Anonymous'} (${customerEmail})\n          \nMessage: ${message}\n\nContext: ${JSON.stringify(context, null, 2)}`,
        },
      ],
      model: 'llama-3.3-70b-versatile', // Using a reliable Groq model
      temperature: 0.7,
      max_tokens: 1024,
    });

    return {
      content: response.choices[0]?.message?.content || 'I apologize, but I am unable to generate a response at this time.',
      model: response.model,
    };
  } catch (error) {
    console.error('Groq API Error:', error);
    throw new Error(`Groq API error: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}
