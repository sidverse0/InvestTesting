
"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { type Transaction } from "@/lib/types";
import { DUMMY_PLANS } from "@/lib/constants";
import { Progress } from "../ui/progress";
import { formatDistanceToNow } from "date-fns";

type InvestmentListProps = {
    title: string;
    investments: Transaction[];
}

export default function InvestmentList({ title, investments }: InvestmentListProps) {
    return (
        <Card>
            <CardHeader>
                <CardTitle className="font-headline">{title}</CardTitle>
                <CardDescription>Your current and past investment plans.</CardDescription>
            </CardHeader>
            <CardContent>
                {investments.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No {title.toLowerCase()} found.</p>
                ) : (
                    <div className="space-y-4">
                        {investments.map(inv => {
                             const plan = DUMMY_PLANS.find(p => p.id === inv.planId);
                             if (!plan) return null;

                             const investmentDate = inv.date.toDate();
                             const endDate = new Date(investmentDate.getTime() + plan.duration * 24 * 60 * 60 * 1000);
                             const now = new Date();
                             const progress = Math.min(
                                 Math.floor(((now.getTime() - investmentDate.getTime()) / (endDate.getTime() - investmentDate.getTime())) * 100),
                                 100
                             );
                             
                            return (
                                <div key={inv.id} className="p-3 rounded-lg border">
                                    <div className="flex justify-between items-center mb-2">
                                        <p className="font-semibold">{inv.planName}</p>
                                        <p className="text-sm font-bold text-primary">₹{plan.returns}</p>
                                    </div>
                                    <Progress value={progress} className="h-2" />
                                    <div className="flex justify-between items-center mt-2 text-xs text-muted-foreground">
                                        <span>Invested: ₹{inv.amount}</span>
                                        <span>
                                            {progress >= 100 ? "Completed" : `Ends in ${formatDistanceToNow(endDate)}`}
                                        </span>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
