
"use client"

import AppLayout from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Info, Loader2, X, Wallet } from "lucide-react";
import { useTransition, useState } from "react";
import { submitWithdrawal } from "../actions";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";

const UserIconColored = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6 text-blue-500">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
    </svg>
);

const LandmarkIconColored = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6 text-purple-500">
        <line x1="3" y1="22" x2="21" y2="22" />
        <line x1="6" y1="18" x2="6" y2="11" />
        <line x1="10" y1="18" x2="10" y2="11" />
        <line x1="14" y1="18" x2="14" y2="11" />
        <line x1="18" y1="18" x2="18" y2="11" />
        <polygon points="12 2 20 7 4 7" />
    </svg>
);

const WalletIconColored = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6 text-green-500">
        <path d="M21 12V7H5a2 2 0 0 1 0-4h14v4" />
        <path d="M3 5v14a2 2 0 0 0 2 2h16v-5" />
        <path d="M18 12a2 2 0 0 0 0 4h4v-4Z" />
    </svg>
);


export default function WithdrawPage() {
    const { toast } = useToast();
    const router = useRouter();
    const [isPending, startTransition] = useTransition();
    const [name, setName] = useState("");
    const [bankDetails, setBankDetails] = useState("");
    const [amount, setAmount] = useState("");
    const { user, appUser } = useAuth();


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
        if (Number(amount) < 510) {
            toast({
                title: "Invalid Amount",
                description: "Minimum withdrawal amount is ₹510.",
                variant: "destructive",
            });
            return;
        }

        if (appUser && appUser.balance < Number(amount)) {
            toast({
                title: "Insufficient Balance",
                description: "You cannot withdraw more than your available balance.",
                variant: "destructive",
            });
            return;
        }

        startTransition(async () => {
            const result = await submitWithdrawal(user, { name, bankDetails, amount: Number(amount) });
            if (result.success) {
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
                                 ₹{appUser?.balance.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) ?? '0.00'}
                            </p>
                        </div>
                        <Wallet className="h-8 w-8 text-primary/70"/>
                    </CardContent>
                </Card>

                <form onSubmit={handleWithdraw} className="space-y-6 flex-grow flex flex-col">
                    <div className="relative">
                        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                           <UserIconColored />
                        </div>
                        <Input id="name" type="text" placeholder="Account Holder Name" required value={name} onChange={e => setName(e.target.value)} className="pl-12 py-6 text-lg"/>
                    </div>
                    <div className="relative">
                         <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                           <LandmarkIconColored />
                        </div>
                        <Input id="bank-details" placeholder="Bank Name / UPI ID" required value={bankDetails} onChange={e => setBankDetails(e.target.value)} className="pl-12 py-6 text-lg" />
                    </div>
                    <div className="relative">
                        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                           <WalletIconColored />
                        </div>
                        <Input id="amount" type="number" placeholder="Amount (₹) - Min ₹510" required min="510" value={amount} onChange={e => setAmount(e.target.value)} className="pl-12 py-6 text-lg"/>
                    </div>

                    <div className="!mt-auto space-y-4 pt-4">
                         <Alert variant="default" className="bg-accent/20 border-accent/30">
                            <Info className="h-4 w-4 text-accent-foreground" />
                            <AlertTitle className="text-accent-foreground font-semibold">Processing Time</AlertTitle>
                            <AlertDescription className="text-accent-foreground/80">
                                Withdrawals are processed within 24 hours.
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
