
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import AppLayout from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Landmark, X } from "lucide-react";
import Link from "next/link";
import { useUser } from '@/context/UserContext';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function DepositAmountPage() {
    const { user } = useUser();
    const router = useRouter();
    const [amount, setAmount] = useState('');
    const { toast } = useToast();

    if (!user) {
        return (
             <AppLayout>
                <div className="flex-1 flex items-center justify-center">
                    <p>Please log in to deposit funds.</p>
                </div>
            </AppLayout>
        )
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const depositAmount = Number(amount);
        if (!depositAmount || depositAmount <= 0) {
            toast({
                title: "Invalid Amount",
                description: "Please enter a valid amount to deposit.",
                variant: "destructive",
            });
            return;
        }
        router.push(`/deposit/confirm?amount=${depositAmount}`);
    };

    return (
        <AppLayout>
            <div className="flex-1 flex flex-col p-4 sm:p-6">
                 <header className="flex items-center justify-between mb-8">
                    <div className="text-left">
                        <h1 className="text-3xl font-bold tracking-tight font-headline">
                            Deposit Funds
                        </h1>
                        <p className="text-muted-foreground">Step 1: Enter the amount you wish to deposit.</p>
                    </div>
                    <Link href="/dashboard" passHref>
                         <Button variant="ghost" size="icon" aria-label="Close">
                            <X className="h-6 w-6" />
                        </Button>
                    </Link>
                </header>

                <div className="flex-grow flex flex-col items-center justify-center">
                    <Card className="w-full max-w-md">
                        <CardHeader>
                            <CardTitle className="font-headline">Enter Amount</CardTitle>
                            <CardDescription>How much would you like to deposit today?</CardDescription>
                        </CardHeader>
                        <CardContent>
                             <form onSubmit={handleSubmit} className="space-y-6">
                                <div className="relative">
                                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                                       <Landmark className="h-5 w-5 text-muted-foreground" />
                                    </div>
                                    <Input 
                                        id="amount" 
                                        name="amount" 
                                        type="number" 
                                        placeholder="Enter Amount (₹)" 
                                        required 
                                        className="pl-12 py-6 text-lg"
                                        value={amount}
                                        onChange={(e) => setAmount(e.target.value)}
                                        min="1"
                                    />
                                </div>
                                <div className="pt-4">
                                    <Button type="submit" className="w-full font-bold" size="lg">
                                        Proceed to Payment
                                    </Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AppLayout>
    );
}
