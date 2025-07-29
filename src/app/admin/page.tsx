
"use client";

import AppLayout from "@/components/AppLayout";
import TransactionHistory from "@/components/transactions/TransactionHistory";
import { useAuth } from "@/hooks/use-auth";
import { db } from "@/lib/firebase";
import { Transaction } from "@/lib/types";
import { collection, onSnapshot, query, where, orderBy } from "firebase/firestore";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

export default function AdminPage() {
    const { user, loading, appUser } = useAuth();
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const router = useRouter();

    const isAdmin = user?.email === process.env.NEXT_PUBLIC_ADMIN_EMAIL;

    useEffect(() => {
        if (loading) {
            return;
        }
        // Redirect if not loading and not an admin
        if (!isAdmin) {
            router.push('/dashboard');
            return;
        }

        // If admin, subscribe to pending transactions
        const q = query(
            collection(db, "transactions"), 
            where("status", "==", "pending"),
            orderBy("date", "asc")
        );

        const unsubscribe = onSnapshot(q, (querySnapshot) => {
            const pendingTransactions: Transaction[] = [];
            querySnapshot.forEach((doc) => {
                pendingTransactions.push({ id: doc.id, ...doc.data() } as Transaction);
            });
            setTransactions(pendingTransactions);
        });

        return () => unsubscribe();
    }, [user, loading, isAdmin, router]);

    // Show loader while checking auth state or if the user is not yet determined to be an admin
    if (loading || !isAdmin) {
        return (
            <AppLayout>
                 <div className="flex-1 h-full flex items-center justify-center">
                    <Loader2 className="h-8 w-8 animate-spin" />
                 </div>
            </AppLayout>
        );
    }

    // Render admin content
    return (
        <AppLayout>
            <div className="flex-1 space-y-4 p-4 sm:p-8 pt-6">
                <h1 className="text-3xl font-bold tracking-tight font-headline">
                    Admin Panel
                </h1>
                <p className="text-muted-foreground">
                    Manage pending user transactions.
                </p>
                <TransactionHistory transactions={transactions} isAdminView={true} />
            </div>
        </AppLayout>
    );
}
