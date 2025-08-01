# InvestFlow Application

This is a Next.js investment application that requires a separate Telegram bot to handle admin approvals for deposits and withdrawals.

## How the Admin Bot Works

The web application sends deposit and withdrawal requests to your Telegram bot for admin approval. To make the "Approve" and "Reject" buttons work, you must create and run a separate Telegram bot program.

**I cannot create this bot for you, but here is exactly what the bot needs to do.**

### Step 1: Create Your Bot's Code

You will need to create a new, separate project for your bot (for example, on a free service like [Replit](https://replit.com/)). This is **not** part of the web application. You can use any programming language, but here is a simple example using Node.js, which is very popular for this.

1.  **Create a folder** for your bot (e.g., `my-investflow-bot`).
2.  Inside that folder, create a file named `bot.js` (or `index.js` on Replit).
3.  **Install the necessary packages**: Open a terminal or shell in that folder and run `npm install node-telegram-bot-api node-fetch`.
4.  **Copy and paste the code below** into your `bot.js` file.

### Step 2: Add This Code to `bot.js`

```javascript
// This is the complete code for your bot.
// Run this file with `node bot.js`

const TelegramBot = require('node-telegram-bot-api');

// --- IMPORTANT: REPLACE THESE VALUES ---
const BOT_TOKEN = '8132143590:AAEsSWC3gr7zXW8o26oev07TV8OnAAKSvIM'; // Your Telegram Bot Token

// ---
// --- VERY IMPORTANT: You MUST change this URL to your LIVE application's URL. ---
// --- If you do not change this, the buttons will NOT work. ---
// --- Example: 'https://your-app-name.apphosting.dev' ---
// ---
const WEB_APP_URL = 'http://localhost:9002'; // <--- CHANGE THIS!!!

const ADMIN_API_SECRET = 'your-super-secret-password-change-me'; // The secret from your .env file
// -----------------------------------------

const bot = new TelegramBot(BOT_TOKEN, { polling: true });

console.log('Bot started and is listening for button clicks...');

// This function runs every time an admin clicks a button in the bot.
bot.on('callback_query', async (callbackQuery) => {
  const message = callbackQuery.message;
  const data = callbackQuery.data; // This will be like 'approve_tx-12345'

  console.log(`Button clicked! Data: ${data}`);

  const [action, transactionId] = data.split('_'); // Splits into ['approve', 'tx-12345']
  const status = (action === 'approve') ? 'success' : 'failed';

  try {
    // This is the crucial part: The bot calls your web app's API
    // We dynamically import node-fetch here to fix the require() error.
    const fetch = (await import('node-fetch')).default;
    
    const response = await fetch(`${WEB_APP_URL}/api/handle-transaction`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        transactionId: transactionId,
        status: status,
        secret: ADMIN_API_SECRET
      })
    });
    
    // Check if the response is OK before trying to parse JSON
    if (!response.ok) {
        // Log the response text to see what the server returned (e.g., a 404 HTML page)
        const errorText = await response.text();
        throw new Error(`API call failed with status ${response.status}: ${errorText}`);
    }
    
    const result = await response.json();

    // Notify the admin in Telegram that it worked
    bot.answerCallbackQuery(callbackQuery.id, { text: `Request has been marked as ${status}.` });

    // Edit the original message to show the action was taken, so you don't click it again
    bot.editMessageText(`${message.text}\n\n*✅ Action Taken: ${status.toUpperCase()}*`, {
      chat_id: message.chat.id,
      message_id: message.message_id,
      parse_mode: 'Markdown',
      reply_markup: {} // Remove the buttons after an action is taken
    });

  } catch (error) {
    console.error('Failed to call webhook:', error);
    bot.answerCallbackQuery(callbackQuery.id, { text: 'Error processing request.' });
  }
});
```

### Step 3: Run Your Bot

1.  Open a terminal in your bot's folder (`my-investflow-bot`).
2.  Run the command: `node bot.js`
3.  Your bot is now running. Keep this terminal window open.

Now, go back to your web application, make a deposit or withdrawal, and the buttons that appear in Telegram will work perfectly.
