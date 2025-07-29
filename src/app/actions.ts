
"use server";

import { getInvestmentPlanRecommendation, type InvestmentPlanRecommendationInput } from "@/ai/flows/investment-plan-recommendation";
import { auth, db } from "@/lib/firebase";
import { Transaction } from "@/lib/types";
import { collection, addDoc, Timestamp, doc, updateDoc, writeBatch, runTransaction, getDoc } from "firebase/firestore";
import { revalidatePath } from "next/cache";

export async function getRecommendationAction(input: InvestmentPlanRecommendationInput) {
  try {
    const result = await getInvestmentPlanRecommendation(input);
    return { success: true, data: result };
  } catch (error) {
    console.error(error);
    return { success: false, error: "Failed to get recommendation." };
  }
}


export async function submitDeposit(formData: { amount: number; utr: string }) {
    const user = auth.currentUser;
    if (!user) {
        return { success: false, error: "You must be logged in to deposit." };
    }

    try {
        await addDoc(collection(db, 'transactions'), {
            uid: user.uid,
            amount: formData.amount,
            utr: formData.utr,
            type: 'deposit',
            status: 'pending',
            date: Timestamp.now(),
            details: `Deposit via UPI - UTR: ${formData.utr}`
        });

        revalidatePath('/transactions');
        revalidatePath('/admin');
        
        const userDoc = await getDoc(doc(db, "users", user.uid));
        const username = userDoc.data()?.name || user.email;

        const message = `
🔔 *New Deposit Request*
👤 *User:* ${username} (${user.email})
💸 *Amount:* ₹${formData.amount}
🔗 *UTR:* ${formData.utr}
⏰ *Time:* ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}
        `;
        await sendTelegramNotification(message);

        return { success: true };
    } catch (error) {
        console.error("Error submitting deposit:", error);
        return { success: false, error: "Failed to submit deposit request." };
    }
}

export async function submitWithdrawal(formData: { name: string; bankDetails: string; amount: number; }) {
    const user = auth.currentUser;
    if (!user) {
        return { success: false, error: "You must be logged in to withdraw." };
    }
    
    try {
       await runTransaction(db, async (transaction) => {
            const userRef = doc(db, "users", user.uid);
            const userDoc = await transaction.get(userRef);

            if (!userDoc.exists()) {
                throw "User not found!";
            }

            const currentBalance = userDoc.data().balance;
            if (currentBalance < formData.amount) {
                throw "Insufficient balance.";
            }

            // Deduct amount from balance immediately
            transaction.update(userRef, { balance: currentBalance - formData.amount });

            // Create pending withdrawal transaction
            const transactionRef = doc(collection(db, "transactions"));
            transaction.set(transactionRef, {
                uid: user.uid,
                amount: formData.amount,
                type: 'withdraw',
                status: 'pending',
                date: Timestamp.now(),
                accountHolderName: formData.name,
                bankName: formData.bankDetails.includes('@') ? undefined : formData.bankDetails,
                upiId: formData.bankDetails.includes('@') ? formData.bankDetails : undefined,
                details: `Withdrawal to: ${formData.bankDetails}`
            });
       });

        revalidatePath('/transactions');
        revalidatePath('/admin');
        revalidatePath('/dashboard'); // for balance update

        const userDoc = await getDoc(doc(db, "users", user.uid));
        const username = userDoc.data()?.name || user.email;

        const message = `
🔔 *New Withdrawal Request*
👤 *User:* ${username} (${user.email})
💸 *Amount:* ₹${formData.amount}
🏦 *Details:* ${formData.bankDetails}
⏰ *Time:* ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}
        `;
        await sendTelegramNotification(message);

        return { success: true };
    } catch (error: any) {
        console.error("Error submitting withdrawal:", error);
        return { success: false, error: typeof error === 'string' ? error : "Failed to submit withdrawal request." };
    }
}

async function sendTelegramNotification(message: string) {
    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;

    if (!botToken || !chatId) {
        console.warn("Telegram bot token or chat ID not set. Skipping notification.");
        return;
    }

    const url = `https://api.telegram.org/bot${botToken}/sendMessage`;
    try {
        await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                chat_id: chatId, 
                text: message,
                parse_mode: 'Markdown' 
            }),
        });
    } catch (error) {
        console.error("Error sending Telegram notification:", error);
    }
}

export async function updateTransactionStatus(transactionId: string, newStatus: 'success' | 'failed') {
    const user = auth.currentUser;
    // Explicitly check if the current user is the admin
    if (!user || user.email !== process.env.NEXT_PUBLIC_ADMIN_EMAIL) {
        return { success: false, error: "Unauthorized: You are not an admin." };
    }

    try {
        await runTransaction(db, async (firestoreTransaction) => {
            const transactionRef = doc(db, 'transactions', transactionId);
            const transactionDoc = await firestoreTransaction.get(transactionRef);

            if (!transactionDoc.exists() || transactionDoc.data().status !== 'pending') {
                throw new Error("Transaction not found or not in a pending state.");
            }

            const txData = transactionDoc.data() as Transaction;
            const userRef = doc(db, 'users', txData.uid);
            
            // Update transaction status
            firestoreTransaction.update(transactionRef, { status: newStatus });

            if (newStatus === 'success') {
                const userDoc = await firestoreTransaction.get(userRef);
                 if (!userDoc.exists()) throw new Error("User not found!");
                const currentBalance = userDoc.data().balance;
                let newBalance = currentBalance;

                if (txData.type === 'deposit') {
                    newBalance += txData.amount;
                }
                // For 'withdraw', balance is already debited. No change on success.
                firestoreTransaction.update(userRef, { balance: newBalance });

            } else if (newStatus === 'failed') {
                 const userDoc = await firestoreTransaction.get(userRef);
                 if (!userDoc.exists()) throw new Error("User not found!");
                const currentBalance = userDoc.data().balance;
                
                // If a withdrawal fails, refund the amount.
                if (txData.type === 'withdraw') {
                    firestoreTransaction.update(userRef, { balance: currentBalance + txData.amount });
                }
            }
        });

        revalidatePath('/admin');
        revalidatePath('/transactions');
        revalidatePath('/dashboard');
        revalidatePath('/profile');
        
        return { success: true };
    } catch (error: any) {
        console.error("Error updating transaction:", error);
        return { success: false, error: error.message || "Failed to update transaction." };
    }
}

export async function investInPlan(planId: string, principal: number, planName: string) {
    const user = auth.currentUser;
    if (!user) {
        return { success: false, error: "You must be logged in to invest." };
    }

    try {
        await runTransaction(db, async (transaction) => {
            const userRef = doc(db, "users", user.uid);
            const userDoc = await transaction.get(userRef);

            if (!userDoc.exists()) {
                throw "User not found!";
            }

            const currentBalance = userDoc.data().balance;
            if (currentBalance < principal) {
                throw "Insufficient balance.";
            }

            // Deduct principal from balance
            transaction.update(userRef, { balance: currentBalance - principal });

            // Create investment transaction
            const transactionRef = doc(collection(db, "transactions"));
            transaction.set(transactionRef, {
                uid: user.uid,
                amount: principal,
                type: 'investment',
                status: 'success', // Investment is instant and active
                date: Timestamp.now(),
                details: `Invested in ${planName}`,
                planId: planId,
                planName: planName,
            });
        });

        revalidatePath('/dashboard');
        revalidatePath('/transactions');
        revalidatePath('/profile');
        
        return { success: true };
    } catch (error: any) {
        console.error("Error investing in plan:", error);
        return { success: false, error: typeof error === 'string' ? error : "Failed to invest in plan." };
    }
}

    