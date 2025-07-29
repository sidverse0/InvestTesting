
"use client"

import AppLayout from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Info, Loader2, WalletCards, User, Landmark } from "lucide-react";
import { useTransition, useState } from "react";
import { submitWithdrawal } from "../actions";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";

export default function WithdrawPage() {
    const { toast } = useToast();
    const router = useRouter();
    const [isPending, startTransition] = useTransition();
    const [name, setName] = useState("");
    const [bankDetails, setBankDetails] = useState("");
    const [amount, setAmount] = useState("");
    const { user } = useAuth();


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
            <div className="flex-1 flex flex-col p-4 sm:p-6 pb-24">
                <div className="text-left mb-8">
                    <h1 className="text-3xl font-bold tracking-tight font-headline">
                        Withdraw Funds
                    </h1>
                     <p className="text-muted-foreground">Move funds to your bank account or UPI.</p>
                </div>

                <form onSubmit={handleWithdraw} className="space-y-6 flex-grow">
                    <div className="relative">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                        <Input id="name" type="text" placeholder="Account Holder Name" required value={name} onChange={e => setName(e.target.value)} className="pl-10 text-base"/>
                    </div>
                    <div className="relative">
                         <Landmark className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                        <Input id="bank-details" placeholder="Bank Name / UPI ID" required value={bankDetails} onChange={e => setBankDetails(e.target.value)} className="pl-10 text-base" />
                    </div>
                    <div className="relative">
                         <WalletCards className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                        <Input id="amount" type="number" placeholder="Amount (₹) - Min ₹510" required min="510" value={amount} onChange={e => setAmount(e.target.value)} className="pl-10 text-base"/>
                    </div>

                    <Alert variant="default" className="bg-accent/20 border-accent/30">
                        <Info className="h-4 w-4 text-accent-foreground" />
                        <AlertTitle className="text-accent-foreground font-semibold">Processing Time</AlertTitle>
                        <AlertDescription className="text-accent-foreground/80">
                            Withdrawals are processed within 24 hours.
                        </AlertDescription>
                    </Alert>

                    <div className="sticky-footer-button">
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
