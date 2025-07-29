# **App Name**: InvestFlow

## Core Features:

- User Authentication: User authentication via email and password, managed by Firebase Auth.
- Investment Dashboard: Investment dashboard displaying current balance, investment plans with fixed returns and durations, and a visually appealing UI.
- Deposit Initiation: Deposit interface with a static QR code for UPI payments. Users enter the amount and UTR number to initiate a deposit request, which will trigger the process of the information arriving in Telegram.
- Transaction History: Transaction history display with realtime updates, categorized by type (deposit, withdrawal, return, bonus) and status (pending, success), using icons and color codes for clarity.
- Withdrawal Request: Withdrawal form for users to submit withdrawal requests with their name, bank name/UPI ID, amount, and selected plan. Minimum withdrawal amount is ₹510.
- User Profile: User profile page displaying profile information, balance, login streak, active/completed investments, transaction history with filters, and achievements/badges.
- AI investment advisor: Generative AI powered tool which evaluates user behavior (investment frequency, amount, portfolio diversification) and recommend investment plan
- Login Bonus: Give new users a bonus of 50rs
- Admin Telegram Bot Control: Realtime admin control with a Telegram bot.
- Daily Return System: System which adds daily returns based on investment plans.

## Style Guidelines:

- Primary color: A vibrant green (#50FA7B) to symbolize growth and financial prosperity.
- Background color: A desaturated light green (#E2FCE9) to provide a calming and clean backdrop.
- Accent color: A contrasting purple (#BD93F9) for interactive elements and highlights to draw attention.
- Font pairing: 'Space Grotesk' (sans-serif) for headlines and 'Inter' (sans-serif) for body text, offering a modern and readable aesthetic.
- Use a set of simple, consistent icons to represent transaction types and investment plans. Ensure they are easily recognizable and visually appealing.
- Maintain a clean and mobile-friendly layout using TailwindCSS. Utilize a grid system to organize content and ensure a consistent visual hierarchy.
- Implement subtle animations using Framer Motion for actions like depositing, receiving rewards, and updating the dashboard to enhance user engagement.