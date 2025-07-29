
"use client"

import AppLayout from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Info, Loader2, WalletCards, User, Landmark } from "lucide-react";
import { useTransition, useState } from "react";
import { submitWithdrawal } from "../actions";
import { motion } from "framer-motion";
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

    const containerVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } }
    };
    
    return (
        <AppLayout>
            <div className="flex-1 space-y-8 p-4 sm:p-8 pt-6">
                <motion.div variants={containerVariants} initial="hidden" animate="visible">
                    <h1 className="text-3xl font-bold tracking-tight font-headline">
                        Withdraw Funds
                    </h1>
                     <p className="text-muted-foreground">Move funds to your bank account or UPI.</p>
                </motion.div>

                <motion.div variants={containerVariants} initial="hidden" animate="visible" className="w-full max-w-2xl mx-auto">
                    <Card>
                        <CardHeader>
                            <CardTitle className="font-headline text-2xl">Withdrawal Form</CardTitle>
                            <CardDescription>Minimum withdrawal is ₹510. Funds will be processed by our team.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleWithdraw} className="space-y-6">
                                 <div className="relative">
                                    <User className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                                    <Input id="name" type="text" placeholder="Account Holder Name" required value={name} onChange={e => setName(e.target.value)} className="pl-10"/>
                                </div>
                                <div className="relative">
                                     <Landmark className="absolute left-3 top-5 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                                    <Textarea id="bank-details" placeholder="e.g., State Bank of India - XXXXXX1234 OR yourname@upi" required value={bankDetails} onChange={e => setBankDetails(e.target.value)} className="pl-10 pt-4" />
                                </div>
                                <div className="relative">
                                     <WalletCards className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                                    <Input id="amount" type="number" placeholder="Amount (₹)" required min="510" value={amount} onChange={e => setAmount(e.target.value)} className="pl-10"/>
                                </div>

                                <Alert variant="default" className="bg-accent/20 border-accent/30">
                                    <Info className="h-4 w-4 text-accent-foreground" />
                                    <AlertTitle className="text-accent-foreground font-semibold">Processing Time</AlertTitle>
                                    <AlertDescription className="text-accent-foreground/80">
                                        Withdrawals are typically processed within 24 hours. Your balance will be updated immediately.
                                    </AlertDescription>
                                </Alert>
                                <Button type="submit" className="w-full font-bold" size="lg" disabled={isPending}>
                                    {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                    Request Withdrawal
                                </Button>
                            </form>
                        </CardContent>
                    </Card>
                </motion.div>
            </div>
        </AppLayout>
    );
}
