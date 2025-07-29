import AppLayout from "@/components/AppLayout";
import ProfileInfo from "@/components/profile/ProfileInfo";
import TransactionHistory from "@/components/transactions/TransactionHistory";
import { DUMMY_TRANSACTIONS, DUMMY_USER } from "@/lib/constants";

export default function ProfilePage() {
    return (
        <AppLayout>
            <div className="flex-1 space-y-4 p-4 sm:p-8 pt-6">
                <h1 className="text-3xl font-bold tracking-tight font-headline">
                    My Profile
                </h1>
                <div className="grid gap-8">
                   <ProfileInfo user={DUMMY_USER} />
                   <TransactionHistory transactions={DUMMY_TRANSACTIONS} />
                </div>
            </div>
        </AppLayout>
    );
}
