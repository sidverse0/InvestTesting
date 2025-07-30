
"use server";

import { db } from "@/lib/firebase-admin"; // Use admin db for server actions
import { Transaction } from "@/lib/types";
import { collection, addDoc, Timestamp, doc, updateDoc, writeBatch, runTransaction, getDoc } from "firebase/firestore";
import { revalidatePath } from "next/cache";
import { User } from "firebase/auth";
import { redirect } from "next/navigation";


export async function submitDeposit(formData: FormData) {
    const { auth } = await import("@/lib/firebase-admin");
    const { cookies } = await import('next/headers');
    const sessionCookie = cookies().get("session")?.value || "";
    let decodedClaims;
    try {
        decodedClaims = await auth.verifySessionCookie(sessionCookie, true);
    } catch (error) {
         // This case should ideally not be hit if UI properly protects route
         redirect('/');
         return;
    }

    const user = { uid: decodedClaims.uid, email: decodedClaims.email };

    const rawFormData = {
        amount: formData.get('amount'),
        utr: formData.get('utr'),
    };
    
    const amount = Number(rawFormData.amount);
    const utr = rawFormData.utr as string;

    // Basic validation
     if (!amount || amount <= 0 || !utr || isNaN(amount)) {
        // Handle error case, maybe redirect back with an error message
        return redirect('/deposit?error=Invalid input');
    }

    try {
        await addDoc(collection(db, 'transactions'), {
            uid: user.uid,
            amount: amount,
            utr: utr,
            type: 'deposit',
            status: 'pending',
            date: Timestamp.now(),
            details: `Deposit via UPI`
        });

    } catch (error) {
        console.error("Error submitting deposit:", error);
        // Handle submission error
        return redirect('/deposit?error=Submission failed');
    }
    
    revalidatePath('/transactions');
    revalidatePath('/admin');
    redirect('/deposit/success');
}

export async function submitWithdrawal(user: User | null, formData: { name: string; bankDetails: string; amount: number; }) {
    if (!user) {
        // This should be handled client-side, but as a fallback:
        return { success: false, error: "You must be logged in to withdraw." };
    }
    
    try {
       await runTransaction(db, async (transaction) => {
            const userRef = doc(db, "users", user.uid);
            const userDoc = await transaction.get(userRef);

            if (!userDoc.exists()) {
                throw new Error("User not found!");
            }

            const currentBalance = userDoc.data().balance;
            if (currentBalance < formData.amount) {
                throw new Error("Insufficient balance.");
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

        return { success: true, error: null };
    } catch (error: any) {
        console.error("Error submitting withdrawal:", error);
        return { success: false, error: error.message || "Failed to submit withdrawal request." };
    }
}

export async function updateTransactionStatus(user: User | null, transactionId: string, newStatus: 'success' | 'failed') {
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

            // On successful DEPOSIT, add to balance.
            if (newStatus === 'success' && txData.type === 'deposit') {
                const userDoc = await firestoreTransaction.get(userRef);
                if (!userDoc.exists()) throw new Error("User not found!");
                const currentBalance = userDoc.data().balance || 0;
                const newBalance = currentBalance + txData.amount;
                firestoreTransaction.update(userRef, { balance: newBalance });
            }
            
            // If a WITHDRAWAL fails, refund the amount back to the user's balance.
            // The amount was already deducted when they made the request.
            if (newStatus === 'failed' && txData.type === 'withdraw') {
                const userDoc = await firestoreTransaction.get(userRef);
                if (!userDoc.exists()) throw new Error("User not found!");
                const currentBalance = userDoc.data().balance || 0;
                firestoreTransaction.update(userRef, { balance: currentBalance + txData.amount });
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

export async function investInPlan(user: User | null, planId: string, principal: number, planName: string) {
    if (!user) {
        return { success: false, error: "You must be logged in to invest." };
    }

    try {
        await runTransaction(db, async (transaction) => {
            const userRef = doc(db, "users", user.uid);
            const userDoc = await transaction.get(userRef);

            if (!userDoc.exists()) {
                throw new Error("User not found!");
            }

            const currentBalance = userDoc.data().balance;
            if (currentBalance < principal) {
                throw new Error("Insufficient balance.");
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
        
        return { success: true, error: null };
    } catch (error: any) {
        console.error("Error investing in plan:", error);
        return { success: false, error: error.message || "Failed to invest in plan." };
    }
}
