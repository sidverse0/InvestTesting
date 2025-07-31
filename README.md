# InvestFlow Application

This is a Next.js investment application managed via a Telegram bot.

## How the Admin Bot Works

The application sends deposit and withdrawal requests to a Telegram bot for admin approval. To approve or reject these requests, the admin can reply to the message sent by the bot.

**This requires you to create your own Telegram bot logic.** The bot needs to be programmed to do two things:

1.  **Parse Replies**: Understand when a reply to a specific request message means "approve" or "reject".
2.  **Call the Webhook**: Send a secure `POST` request to this application's webhook to execute the action.

### Webhook Details

-   **URL**: `[YOUR_APP_URL]/api/handle-transaction`
-   **Method**: `POST`
-   **Headers**: `Content-Type: application/json`
-   **Body (JSON)**:
    ```json
    {
      "transactionId": "string",
      "status": "success" or "failed",
      "secret": "your-super-secret-password-change-me"
    }
    ```

### Important Security Note

The `ADMIN_API_SECRET` in your `.env` file is a password that protects this webhook. **Do not share it publicly.** Your bot is the only thing that should know this secret. You should change the default value to something unique.

---

To get started with the app, run `npm run dev` and take a look at `src/app/page.tsx`.
