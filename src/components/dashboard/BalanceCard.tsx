
"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/hooks/use-auth";
import { Wallet } from "lucide-react";

export default function BalanceCard() {
    const { appUser } = useAuth();
    const balance = appUser?.balance ?? 0;

    return (
        <Card className="col-span-4 shadow-lg bg-gradient-to-br from-primary/80 to-primary text-primary-foreground">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-primary-foreground/80">Current Balance</CardTitle>
                <Wallet className="h-5 w-5 text-primary-foreground/80" />
            </CardHeader>
            <CardContent>
                <div className="text-4xl font-bold font-headline">
                    ₹{balance.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
                <p className="text-xs text-primary-foreground/70">
                    Available to invest or withdraw.
                </p>
            </CardContent>
        </Card>
    );
}
