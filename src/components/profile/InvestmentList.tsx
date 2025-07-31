
"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { type Transaction } from "@/lib/types";
import { db } from "@/lib/db";
import { Progress } from "../ui/progress";
import { formatDistanceToNow } from "date-fns";
import { Banknote, CheckCheck } from "lucide-react";

type InvestmentListProps = {
    investments: Transaction[];
}

export default function InvestmentList({ investments }: InvestmentListProps) {
    const allPlans = db.getPlans();
    return (
        <>
            {investments.length === 0 ? (
                <div className="flex flex-col items-center justify-center p-8 rounded-lg border-2 border-dashed h-full min-h-[150px]">
                    <p className="text-sm text-muted-foreground">No investments found.</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {investments.map(inv => {
                         const plan = allPlans.find(p => p.id === inv.planId);
                         if (!plan) return null;

                         const investmentDate = inv.date;
                         const endDate = new Date(investmentDate.getTime() + plan.duration * 24 * 60 * 60 * 1000);
                         const now = new Date();
                         const isCompleted = inv.status === 'completed' || now >= endDate;
                         const progress = isCompleted ? 100 : Math.min(
                             Math.floor(((now.getTime() - investmentDate.getTime()) / (endDate.getTime() - investmentDate.getTime())) * 100),
                             100
                         );
                         
                        return (
                            <div key={inv.id} className="p-4 rounded-lg border bg-card/50">
                                <div className="flex justify-between items-start mb-2">
                                    <div>
                                        <p className="font-semibold">{inv.planName}</p>
                                        <p className="text-xs text-muted-foreground">Invested: ₹{inv.amount}</p>
                                    </div>
                                    <div className={`flex items-center gap-2 font-bold ${isCompleted ? 'text-green-500' : 'text-primary'}`}>
                                       {isCompleted ? <CheckCheck className="h-5 w-5"/> : <Banknote className="h-5 w-5"/>}
                                        <p>₹{plan.returns}</p>
                                    </div>
                                </div>
                                {!isCompleted && (
                                    <>
                                        <Progress value={progress} className="h-2" />
                                        <div className="flex justify-between items-center mt-2 text-xs text-muted-foreground">
                                            <span>Progress: {progress}%</span>
                                            <span>
                                                {`Ends in ${formatDistanceToNow(endDate)}`}
                                            </span>
                                        </div>
                                    </>
                                )}
                            </div>
                        )
                    })}
                </div>
            )}
        </>
    );
}
