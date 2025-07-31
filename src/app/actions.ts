
"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { sendTelegramMessage } from "@/lib/telegram";

export async function submitDeposit(formData: FormData, userEmail: string) {
    const rawFormData = {
        amount: formData.get('amount'),
        utr: formData.get('utr'),
    };
    
    const amount = Number(rawFormData.amount);
    const utr = rawFormData.utr as string;

    if (!amount || amount <= 0 || !utr || isNaN(amount)) {
        return redirect('/deposit?error=Invalid input');
    }

    const user = db.getUserByEmail(userEmail);
    if (!user) {
        return redirect('/?error=User not found');
    }

    try {
        db.addTransaction({
            uid: user.uid,
            amount: amount,
            utr: utr,
            type: 'deposit',
            status: 'pending',
            date: new Date(),
            details: `Deposit via UPI`
        });

        const message = `
        *New Deposit Request*
        -------------------------
        *User:* ${user.name} (${user.email})
        *Amount:* ₹${amount.toLocaleString('en-IN')}
        *UTR:* \`${utr}\`
        -------------------------
        An admin needs to verify and approve this request.
        `;

        await sendTelegramMessage(message);

    } catch (error) {
        console.error("Error submitting deposit:", error);
        return redirect('/deposit?error=Submission failed');
    }
    
    revalidatePath('/transactions');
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
        db.addTransaction({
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
        *New Withdrawal Request*
        -------------------------
        *User:* ${user.name} (${user.email})
        *Amount:* ₹${formData.amount.toLocaleString('en-IN')}
        *To Account:* ${formData.name}
        *Bank/UPI:* ${formData.bankDetails}
        *Current Balance:* ₹${(user.balance - formData.amount).toLocaleString('en-IN')}
        -------------------------
        An admin needs to process this withdrawal.
        `;

        await sendTelegramMessage(message);

        revalidatePath('/transactions');
        revalidatePath('/dashboard');

        return { success: true, error: null };
    } catch (error: any) {
        console.error("Error submitting withdrawal:", error);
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
