
"use client";

import AppLayout from "@/components/AppLayout";
import TransactionHistory from "@/components/transactions/TransactionHistory";
import { useAuth } from "@/hooks/use-auth";
import { db } from "@/lib/firebase";
import { Transaction } from "@/lib/types";
import { collection, onSnapshot, query, where, orderBy } from "firebase/firestore";
import { useEffect, useState } from "react";

export default function TransactionsPage() {
    const { user } = useAuth();
    const [transactions, setTransactions] = useState<Transaction[]>([]);

    useEffect(() => {
        if (!user) return;

        const q = query(
            collection(db, "transactions"), 
            where("uid", "==", user.uid),
            orderBy("date", "desc")
        );

        const unsubscribe = onSnapshot(q, (querySnapshot) => {
            const userTransactions: Transaction[] = [];
            querySnapshot.forEach((doc) => {
                userTransactions.push({ id: doc.id, ...doc.data() } as Transaction);
            });
            setTransactions(userTransactions);
        });

        return () => unsubscribe();
    }, [user]);

    return (
        <AppLayout>
            <div className="flex-1 space-y-8 p-4 sm:p-8 pt-6">
                 <div>
                    <h1 className="text-3xl font-bold tracking-tight font-headline">
                        Transaction History
                    </h1>
                    <p className="text-muted-foreground">
                        A complete record of all your financial activities.
                    </p>
                </div>
                <div>
                    <TransactionHistory transactions={transactions} showFilters={true} />
                </div>
            </div>
        </AppLayout>
    );
}
