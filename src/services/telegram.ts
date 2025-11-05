// Using process.env directly since we're already loading .env with dotenv
const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const CHAT_ID = process.env.TELEGRAM_BOT_CHAT_ID;

if (!BOT_TOKEN || !CHAT_ID) {
  throw new Error('Missing required Telegram environment variables: TELEGRAM_BOT_TOKEN and TELEGRAM_BOT_CHAT_ID must be set');
}

interface TelegramResponse {
  ok: boolean
  result?: {
    message_id: number
    from: { id: number; is_bot: boolean; first_name: string; username: string }
    chat: { id: number; first_name: string; type: string }
    date: number
    text: string
  }
  description?: string
  error_code?: number
}

export async function sendTelegramMessage(text: string): Promise<TelegramResponse> {
  const url = `https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`
  const chatId = CHAT_ID
  
  console.log(`📤 Sending Telegram message to chat ID: ${chatId}`)
  console.log(`Message preview: ${text.substring(0, 50)}...`)
  
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: 'Markdown',
      }),
    })

    const data: TelegramResponse = await response.json()
    
    if (!data.ok) {
      console.error('❌ Telegram API error:', {
        status: response.status,
        statusText: response.statusText,
        error: data.description,
        errorCode: data.error_code,
        chatId,
        textLength: text.length
      })
      
      throw new Error(`Telegram API error (${data.error_code}): ${data.description}`)
    }
    
    console.log('✅ Telegram message sent successfully:', {
      messageId: data.result?.message_id,
      chatId: data.result?.chat.id,
      date: data.result?.date ? new Date(data.result.date * 1000).toISOString() : 'unknown'
    })
    
    return data
    
  } catch (error) {
    console.error('❌ Failed to send Telegram message:', error)
    throw error
  }
}
