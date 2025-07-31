
"use client";

import AppLayout from "@/components/AppLayout";
import TransactionHistory from "@/components/transactions/TransactionHistory";
import { useUser } from "@/context/UserContext";
import { db } from "@/lib/db";
import { Transaction } from "@/lib/types";
import { useEffect, useState } from "react";

export default function TransactionsPage() {
    const { user } = useUser();
    const [transactions, setTransactions] = useState<Transaction[]>([]);

    useEffect(() => {
        if (user) {
            const userTransactions = db.getTransactionsByUserId(user.uid);
            setTransactions(userTransactions);
        }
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
