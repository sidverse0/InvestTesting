
export async function sendTelegramMessage(text: string, reply_markup?: any) {
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!botToken || !chatId) {
    console.error("Telegram bot token or chat ID is not configured.");
    // In a real app, you might want to throw an error or handle this more gracefully
    return;
  }

  const url = `https://api.telegram.org/bot${botToken}/sendMessage`;

  const body: { [key: string]: any } = {
      chat_id: chatId,
      text: text,
      parse_mode: "Markdown",
  };

  if (reply_markup) {
      body.reply_markup = JSON.stringify(reply_markup);
  }

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    const result = await response.json();

    if (!result.ok) {
      console.error("Failed to send Telegram message:", result.description);
    }
  } catch (error) {
    console.error("Error sending Telegram message:", error);
  }
}
