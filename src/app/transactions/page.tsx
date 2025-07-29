import AppLayout from "@/components/AppLayout";
import TransactionHistory from "@/components/transactions/TransactionHistory";
import { DUMMY_TRANSACTIONS } from "@/lib/constants";

export default function TransactionsPage() {
    return (
        <AppLayout>
            <div className="flex-1 space-y-4 p-4 sm:p-8 pt-6">
                <h1 className="text-3xl font-bold tracking-tight font-headline">
                    Transaction History
                </h1>
                <p className="text-muted-foreground">
                    A complete record of all your financial activities.
                </p>
                <TransactionHistory transactions={DUMMY_TRANSACTIONS} showFilters={true} />
            </div>
        </AppLayout>
    );
}
