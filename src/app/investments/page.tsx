
"use client";

import AppLayout from "@/components/AppLayout";
import InvestmentList from "@/components/profile/InvestmentList";
import { useUser } from "@/context/UserContext";
import { db } from "@/lib/db";
import { Transaction } from "@/lib/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useMemo } from "react";

export default function InvestmentsPage() {
    const { user } = useUser();
    
    const investments = useMemo(() => {
        if (!user) return [];
        return db.getTransactionsByUserId(user.uid).filter(tx => tx.type === 'investment');
    }, [user]);

    if (!user) {
        return (
             <AppLayout>
                <div className="flex-1 flex items-center justify-center">
                    <p>Please log in to view your investments.</p>
                </div>
            </AppLayout>
        )
    }

    const activeInvestments = investments.filter(inv => inv.status === 'success' || inv.status === 'pending');
    const completedInvestments = investments.filter(inv => inv.status === 'completed');

    return (
        <AppLayout>
            <div className="flex-1 space-y-8 p-4 sm:p-8 pt-6">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight font-headline">
                        My Investments
                    </h1>
                    <p className="text-muted-foreground">
                        An overview of your investment portfolio.
                    </p>
                </div>

                <div 
                    className="grid gap-8 md:grid-cols-2"
                >
                    <div>
                        <Card className="h-full">
                             <CardHeader>
                                <CardTitle className="font-headline">Active Investments</CardTitle>
                                <CardDescription>Your ongoing investment plans.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <InvestmentList investments={activeInvestments} />
                            </CardContent>
                        </Card>
                    </div>
                     <div>
                        <Card className="h-full">
                            <CardHeader>
                                <CardTitle className="font-headline">Completed Investments</CardTitle>
                                <CardDescription>Your successfully completed plans.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <InvestmentList investments={completedInvestments} />
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
