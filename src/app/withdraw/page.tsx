
"use client"

import AppLayout from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Info, Loader2, X, Wallet, User as UserIcon, Landmark } from "lucide-react";
import { useTransition, useState, useEffect } from "react";
import { submitWithdrawal } from "../actions";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { useUser } from "@/context/UserContext";

export default function WithdrawPage() {
    const { toast } = useToast();
    const router = useRouter();
    const [isPending, startTransition] = useTransition();
    const [name, setName] = useState("");
    const [bankDetails, setBankDetails] = useState("");
    const [amount, setAmount] = useState("");
    const { user, updateUser } = useUser();

     useEffect(() => {
        if(user) {
            setName(user.name);
        }
    }, [user]);

    if (!user) {
         return (
             <AppLayout>
                <div className="flex-1 flex items-center justify-center">
                    <p>Please log in to withdraw funds.</p>
                </div>
            </AppLayout>
        )
    }

    const handleWithdraw = (e: React.FormEvent) => {
        e.preventDefault();
         if (!name || !bankDetails || !amount) {
            toast({
                title: "Missing fields",
                description: "Please fill in all fields.",
                variant: "destructive",
            });
            return;
        }
        if (Number(amount) < 10) {
            toast({
                title: "Invalid Amount",
                description: "Minimum withdrawal amount is ₹10.",
                variant: "destructive",
            });
            return;
        }

        if (user.balance < Number(amount)) {
            toast({
                title: "Insufficient Balance",
                description: "You cannot withdraw more than your available balance.",
                variant: "destructive",
            });
            return;
        }

        startTransition(async () => {
            const result = await submitWithdrawal(user.email, { name, bankDetails, amount: Number(amount) });
            if (result.success) {
                // Manually update user context after withdrawal request
                updateUser({ balance: user.balance - Number(amount) });
                router.push("/withdraw/success");
            } else {
                 toast({
                    title: "Withdrawal Failed",
                    description: result.error,
                    variant: "destructive",
                });
            }
        })
    };
    
    return (
        <AppLayout>
            <div className="flex-1 flex flex-col p-4 sm:p-6">
                <header className="flex items-center justify-between mb-4">
                    <div className="text-left">
                        <h1 className="text-3xl font-bold tracking-tight font-headline">
                            Withdraw Funds
                        </h1>
                        <p className="text-muted-foreground">Move funds to your bank account or UPI.</p>
                    </div>
                     <Link href="/dashboard" passHref>
                        <Button variant="ghost" size="icon" aria-label="Close">
                            <X className="h-6 w-6" />
                        </Button>
                    </Link>
                </header>

                <Card className="mb-6 bg-primary/10 border-primary/20">
                    <CardContent className="p-4 flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-primary">Available Balance</p>
                            <p className="text-2xl font-bold font-headline text-primary">
                                 ₹{user.balance.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </p>
                        </div>
                        <Wallet className="h-8 w-8 text-primary/70"/>
                    </CardContent>
                </Card>

                <form onSubmit={handleWithdraw} className="space-y-6 flex-grow flex flex-col">
                    <div className="relative">
                        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                           <UserIcon className="h-5 w-5 text-muted-foreground" />
                        </div>
                        <Input id="name" type="text" placeholder="Account Holder Name" required value={name} onChange={e => setName(e.target.value)} className="pl-12 py-6 text-lg"/>
                    </div>
                    <div className="relative">
                         <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                           <Landmark className="h-5 w-5 text-muted-foreground" />
                        </div>
                        <Input id="bank-details" placeholder="Bank Name / UPI ID" required value={bankDetails} onChange={e => setBankDetails(e.target.value)} className="pl-12 py-6 text-lg" />
                    </div>
                    <div className="relative">
                        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                           <Wallet className="h-5 w-5 text-muted-foreground" />
                        </div>
                        <Input id="amount" type="number" placeholder="Amount (₹) - Min ₹10" required min="10" value={amount} onChange={e => setAmount(e.target.value)} className="pl-12 py-6 text-lg"/>
                    </div>

                    <div className="!mt-auto space-y-4 pt-4">
                         <Alert variant="default" className="bg-accent/20 border-accent/30">
                            <Info className="h-4 w-4 text-accent-foreground" />
                            <AlertTitle className="text-accent-foreground font-semibold">Processing Time</AlertTitle>
                            <AlertDescription className="text-accent-foreground/80">
                                Withdrawals are processed by admin via Telegram. Your balance is updated immediately.
                            </AlertDescription>
                        </Alert>
                        <Button type="submit" className="w-full font-bold" size="lg" disabled={isPending}>
                            {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Request Withdrawal
                        </Button>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
