
"use client"

import AppLayout from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Info, Loader2 } from "lucide-react";
import { useTransition, useState } from "react";
import { submitWithdrawal } from "../actions";
import { motion } from "framer-motion";

export default function WithdrawPage() {
    const { toast } = useToast();
    const [isPending, startTransition] = useTransition();
    const [name, setName] = useState("");
    const [bankDetails, setBankDetails] = useState("");
    const [amount, setAmount] = useState("");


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

        startTransition(async () => {
            const result = await submitWithdrawal({ name, bankDetails, amount: Number(amount) });
            if (result.success) {
                toast({
                    title: "Withdrawal Request Submitted",
                    description: "Your withdrawal is pending approval and will be processed soon.",
                });
                setName("");
                setBankDetails("");
                setAmount("");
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
            <div className="flex-1 space-y-8 p-4 sm:p-8 pt-6">
                <motion.div initial={{y: -20, opacity: 0}} animate={{y: 0, opacity: 1}} transition={{duration: 0.5}}>
                    <h1 className="text-3xl font-bold tracking-tight font-headline">
                        Withdraw Funds
                    </h1>
                     <p className="text-muted-foreground">Request to move funds to your bank account.</p>
                </motion.div>
                <motion.div initial={{scale: 0.95, opacity: 0}} animate={{scale: 1, opacity: 1}} transition={{duration: 0.5, delay: 0.2}}>
                    <Card className="w-full max-w-2xl mx-auto">
                        <CardHeader>
                            <CardTitle className="font-headline text-2xl">Withdrawal Form</CardTitle>
                            <CardDescription>Minimum withdrawal is ₹510.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleWithdraw} className="space-y-6">
                                <div className="space-y-2">
                                    <Label htmlFor="name">Account Holder Name</Label>
                                    <Input id="name" type="text" placeholder="Enter your full name" required value={name} onChange={e => setName(e.target.value)} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="bank-details">Bank Name / UPI ID</Label>
                                    <Textarea id="bank-details" placeholder="e.g., State Bank of India - XXXXXX1234 OR yourname@upi" required value={bankDetails} onChange={e => setBankDetails(e.target.value)} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="amount">Amount (₹)</Label>
                                    <Input id="amount" type="number" placeholder="Enter amount to withdraw" required min="510" value={amount} onChange={e => setAmount(e.target.value)} />
                                </div>
                                <Alert variant="default" className="bg-accent/20 border-accent/30">
                                    <Info className="h-4 w-4 text-accent-foreground" />
                                    <AlertTitle className="text-accent-foreground font-semibold">Processing Time</AlertTitle>
                                    <AlertDescription className="text-accent-foreground/80">
                                        Withdrawals are typically processed within 24 hours.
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
