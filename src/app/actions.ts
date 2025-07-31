
"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { sendTelegramMessage } from "@/lib/telegram";

export async function submitDeposit(formData: FormData) {
    const rawFormData = {
        amount: formData.get('amount'),
        utr: formData.get('utr'),
        userEmail: formData.get('userEmail'),
    };
    
    const amount = Number(rawFormData.amount);
    const utr = rawFormData.utr as string;
    const userEmail = rawFormData.userEmail as string;

    if (!amount || amount <= 0 || !utr || isNaN(amount) || !userEmail) {
        return redirect('/deposit?error=Invalid input');
    }

    const user = db.getUserByEmail(userEmail);
    if (!user) {
        return redirect('/?error=User not found');
    }

    try {
        const transaction = db.addTransaction({
            uid: user.uid,
            amount: amount,
            utr: utr,
            type: 'deposit',
            status: 'pending',
            date: new Date(),
            details: `Deposit via UPI`
        });
        
        const message = `
🔔 *New Deposit Request*

👤 *User:* \`${user.email}\`
💰 *Amount:* ₹${amount.toLocaleString('en-IN')}
🏦 *UTR:* \`${utr}\`
💳 *Current Balance:* ₹${user.balance.toLocaleString('en-IN')}
📅 *Date:* ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}
🆔 *Request ID:* \`${transaction.id}\`

Please approve or reject this deposit request.
        `;
        
        const keyboard = {
            inline_keyboard: [
                [
                    { text: "✅ Approve", callback_data: `approve_${transaction.id}` },
                    { text: "❌ Reject", callback_data: `reject_${transaction.id}` }
                ]
            ]
        };

        await sendTelegramMessage(message, keyboard);

    } catch (error) {
        console.error("Error submitting deposit:", error);
        return redirect('/deposit?error=Submission failed');
    }
    
    revalidatePath('/transactions');
    revalidatePath('/dashboard');
    redirect('/deposit/success');
}

export async function submitWithdrawal(userEmail: string, formData: { name: string; bankDetails: string; amount: number; }) {
    const user = db.getUserByEmail(userEmail);

    if (!user) {
        return { success: false, error: "You must be logged in to withdraw." };
    }
    
    try {
        if (user.balance < formData.amount) {
            throw new Error("Insufficient balance.");
        }

        // Deduct amount from balance immediately
        db.updateUser(user.uid, { balance: user.balance - formData.amount });

        // Create pending withdrawal transaction
        const transaction = db.addTransaction({
            uid: user.uid,
            amount: formData.amount,
            type: 'withdraw',
            status: 'pending',
            date: new Date(),
            accountHolderName: formData.name,
            bankName: formData.bankDetails.includes('@') ? undefined : formData.bankDetails,
            upiId: formData.bankDetails.includes('@') ? formData.bankDetails : undefined,
            details: `Withdrawal to: ${formData.bankDetails}`
        });

        const message = `
🔔 *New Withdrawal Request*

👤 *User:* \`${user.email}\`
💰 *Amount:* ₹${formData.amount.toLocaleString('en-IN')}
🏦 *To Account:* ${formData.name}
💳 *Bank/UPI:* \`${formData.bankDetails}\`
📈 *Balance After:* ₹${(user.balance).toLocaleString('en-IN')}
📅 *Date:* ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}
🆔 *Request ID:* \`${transaction.id}\`

Please process this withdrawal request.
        `;
        
        const keyboard = {
            inline_keyboard: [
                [
                    { text: "✅ Approve", callback_data: `approve_${transaction.id}` },
                    { text: "❌ Reject", callback_data: `reject_${transaction.id}` }
                ]
            ]
        };

        await sendTelegramMessage(message, keyboard);

        revalidatePath('/transactions');
        revalidatePath('/dashboard');
        revalidatePath('/profile');

        return { success: true, error: null };
    } catch (error: any) {
        console.error("Error submitting withdrawal:", error);
        // Refund if any error occurred after deduction
        if (user) {
            const latestUser = db.getUserById(user.uid);
            if(latestUser) db.updateUser(user.uid, { balance: latestUser.balance + formData.amount });
        }
        return { success: false, error: error.message || "Failed to submit withdrawal request." };
    }
}

export async function investInPlan(userEmail: string, planId: string, principal: number, planName: string) {
    const user = db.getUserByEmail(userEmail);
    if (!user) {
        return { success: false, error: "You must be logged in to invest." };
    }

    try {
        if (user.balance < principal) {
            throw new Error("Insufficient balance.");
        }

        db.updateUser(user.uid, { balance: user.balance - principal });
        
        db.addTransaction({
            uid: user.uid,
            amount: principal,
            type: 'investment',
            status: 'success', // Investment is instant and active
            date: new Date(),
            details: `Invested in ${planName}`,
            planId: planId,
            planName: planName,
        });

        revalidatePath('/dashboard');
        revalidatePath('/transactions');
        revalidatePath('/profile');
        
        return { success: true, error: null };
    } catch (error: any) {
        console.error("Error investing in plan:", error);
        return { success: false, error: error.message || "Failed to invest in plan." };
    }
}


export async function handleTransaction(transactionId: string, newStatus: 'success' | 'failed') {
    const transaction = db.getTransactionById(transactionId);
    if (!transaction) {
        throw new Error("Transaction not found");
    }

    const user = db.getUserById(transaction.uid);
    if (!user) {
        throw new Error("User associated with transaction not found");
    }

    // Prevent re-processing
    if (transaction.status !== 'pending') {
        throw new Error(`Transaction is already marked as ${transaction.status}`);
    }
    
    db.updateTransaction(transactionId, { status: newStatus });

    if (newStatus === 'success') {
        if (transaction.type === 'deposit') {
            db.updateUser(user.uid, { balance: user.balance + transaction.amount });
        }
        // For successful withdrawals, balance is already deducted at time of request, so no change needed.
    } else if (newStatus === 'failed') {
        // If a deposit fails, nothing happens to the balance.
        // If a withdrawal fails, refund the amount to the user's balance.
        if (transaction.type === 'withdraw') {
            db.updateUser(user.uid, { balance: user.balance + transaction.amount });
        }
    }
    
    // Revalidate all paths to ensure data is fresh across the app
    revalidatePath('/', 'layout');

    return { success: true, message: `Transaction ${transactionId} has been marked as ${newStatus}.` };
}

export async function processDailyReturns() {
    console.log("Starting daily return processing...");
    const allUsers = db.getUsers();
    
    for (const user of allUsers) {
        const investments = db.getTransactionsByUserId(user.uid).filter(
            tx => tx.type === 'investment' && tx.status === 'success'
        );

        let totalDailyReturn = 0;

        for (const investment of investments) {
            const plan = db.getPlans().find(p => p.id === investment.planId);
            if (!plan) continue;

            const investmentDate = new Date(investment.date);
            const endDate = new Date(investmentDate.getTime() + plan.duration * 24 * 60 * 60 * 1000);

            // Mark as completed if duration is over
            if (new Date() >= endDate) {
                if (investment.status !== 'completed') {
                    db.updateTransaction(investment.id, { status: 'completed' });
                }
                continue;
            }

            const today = new Date();
            today.setHours(0, 0, 0, 0);

            const lastReturn = investment.lastReturnDate ? new Date(investment.lastReturnDate) : null;
            if (lastReturn) {
                lastReturn.setHours(0, 0, 0, 0);
            }
            
            if (!lastReturn || lastReturn.getTime() < today.getTime()) {
                const dailyReturn = (plan.returns - plan.principal) / plan.duration;
                totalDailyReturn += dailyReturn;

                db.updateTransaction(investment.id, { lastReturnDate: new Date() });

                db.addTransaction({
                    uid: user.uid,
                    amount: dailyReturn,
                    type: 'return',
                    status: 'success',
                    date: new Date(),
                    details: `Daily return from ${plan.name}`,
                    planId: plan.id,
                    planName: plan.name,
                });
            }
        }

        if (totalDailyReturn > 0) {
            const currentUser = db.getUserById(user.uid); // refetch user
            if(currentUser) {
                db.updateUser(user.uid, { balance: currentUser.balance + totalDailyReturn });
                console.log(`Credited ${totalDailyReturn.toFixed(2)} to ${user.name}`);
            }
        }
    }
    
    console.log("Daily return processing finished.");
    revalidatePath('/', 'layout'); 
    return { success: true };
}
