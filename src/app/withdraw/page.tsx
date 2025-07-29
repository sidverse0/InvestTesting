
"use client"

import AppLayout from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Info, Loader2 } from "lucide-react";
import { useTransition, useState } from "react";
import { submitWithdrawal } from "../actions";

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
            <div className="flex-1 space-y-4 p-4 sm:p-8 pt-6">
                <h1 className="text-3xl font-bold tracking-tight font-headline">
                    Withdraw Funds
                </h1>
                <Card className="w-full max-w-2xl mx-auto">
                    <CardHeader>
                        <CardTitle className="font-headline">Withdrawal Form</CardTitle>
                        <CardDescription>Fill in your details to request a withdrawal. Minimum withdrawal is ₹510.</CardDescription>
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
                            <Alert variant="default" className="bg-blue-50 border-blue-200">
                                <Info className="h-4 w-4 text-blue-600" />
                                <AlertDescription className="text-blue-700">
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
            </div>
        </AppLayout>
    );
}
