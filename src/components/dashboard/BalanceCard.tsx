import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Wallet } from "lucide-react";
import { DUMMY_USER } from "@/lib/constants";

export default function BalanceCard() {
    const balance = DUMMY_USER.balance;

    return (
        <Card className="col-span-4 shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Current Balance</CardTitle>
                <Wallet className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="text-4xl font-bold font-headline text-primary">
                    ₹{balance.toLocaleString('en-IN')}
                </div>
                <p className="text-xs text-muted-foreground">
                    Available to invest or withdraw.
                </p>
            </CardContent>
        </Card>
    );
}
