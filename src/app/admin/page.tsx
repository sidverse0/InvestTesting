
"use client";

import AppLayout from "@/components/AppLayout";
import TransactionHistory from "@/components/transactions/TransactionHistory";
import { useAuth } from "@/hooks/use-auth";
import { db } from "@/lib/firebase";
import { Transaction } from "@/lib/types";
import { collection, onSnapshot, query, where, orderBy } from "firebase/firestore";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function AdminPage() {
    const { user, loading } = useAuth();
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const router = useRouter();

    const isAdmin = user?.email === process.env.NEXT_PUBLIC_ADMIN_EMAIL;

    useEffect(() => {
        if (loading) return;
        if (!user || !isAdmin) {
            router.push('/dashboard');
            return;
        }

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

    if (loading || !isAdmin) {
        return (
            <AppLayout>
                 <div className="flex-1 space-y-4 p-4 sm:p-8 pt-6">
                    <p>Loading or redirecting...</p>
                 </div>
            </AppLayout>
        );
    }

    return (
        <AppLayout>
            <div className="flex-1 space-y-4 p-4 sm:p-8 pt-6">
                <h1 className="text-3xl font-bold tracking-tight font-headline">
                    Admin Panel
                </h1>
                <p className="text-muted-foreground">
                    Manage user transactions and platform settings.
                </p>
                <TransactionHistory transactions={transactions} isAdminView={true} />
            </div>
        </AppLayout>
    );
}

