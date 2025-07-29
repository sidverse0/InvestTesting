
"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { motion } from "framer-motion";
import { Loader2, QrCode } from "lucide-react";

import AppLayout from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { submitDeposit } from "../actions";

export default function DepositPage() {
    const { user, loading } = useAuth();
    const router = useRouter();
    const { toast } = useToast();
    const [isPending, startTransition] = useTransition();
    const [utr, setUtr] = useState("");
    const [amount, setAmount] = useState("");

    const handleDeposit = (e: React.FormEvent) => {
        e.preventDefault();
        const numericAmount = Number(amount);

        if (!numericAmount || numericAmount <= 0) {
            toast({
                title: "Invalid Amount",
                description: "Please enter a valid deposit amount.",
                variant: "destructive",
            });
            return;
        }

        if (!utr) {
            toast({
                title: "UTR number is missing",
                description: "Please enter the UTR number from your payment app.",
                variant: "destructive",
            });
            return;
        }

        if (!user) {
             toast({
                title: "Not Authenticated",
                description: "You must be logged in to make a deposit.",
                variant: "destructive",
            });
            return;
        }

        startTransition(async () => {
            const result = await submitDeposit(user, { amount: numericAmount, utr });
            if (result.success) {
                toast({
                    title: "Deposit Submitted!",
                    description: "Your request is pending admin approval.",
                });
                router.push('/transactions');
            } else {
                toast({
                    title: "Deposit Failed",
                    description: result.error,
                    variant: "destructive",
                });
            }
        });
    };
    
    if (loading) {
        return (
             <AppLayout>
                <div className="flex-1 flex items-center justify-center p-4">
                    <Loader2 className="h-8 w-8 animate-spin" />
                </div>
            </AppLayout>
        );
    }

    if (!user) {
        return (
            <AppLayout>
                <div className="flex-1 flex items-center justify-center p-4">
                   <Card>
                       <CardContent className="p-8">
                           <CardTitle>Authentication Required</CardTitle>
                           <CardDescription>Please log in to deposit funds.</CardDescription>
                            <Button onClick={() => router.push('/')} className="mt-4">Go to Login</Button>
                       </CardContent>
                   </Card>
                </div>
            </AppLayout>
        );
    }

    return (
        <AppLayout>
            <div className="flex-1 space-y-8 p-4 sm:p-8 pt-6">
                <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
                    <h1 className="text-3xl font-bold tracking-tight font-headline">
                        Deposit Funds
                    </h1>
                    <p className="text-muted-foreground">Scan the QR, enter the amount and UTR, and submit.</p>
                </motion.div>
                
                <motion.div 
                    initial={{ opacity: 0, y: 20 }} 
                    animate={{ opacity: 1, y: 0 }} 
                    transition={{ duration: 0.5, delay: 0.1 }} 
                    className="w-full max-w-md mx-auto"
                >
                    <Card className="overflow-hidden">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 font-headline"><QrCode className="h-6 w-6"/> Scan & Pay</CardTitle>
                            <CardDescription>Pay using any UPI app, then submit the details below.</CardDescription>
                        </CardHeader>
                        <CardContent className="p-6 pt-0">
                            <div className="p-4 bg-card rounded-lg w-fit mx-auto mb-4 border relative">
                                <Image 
                                    src="https://placehold.co/300x300.png" 
                                    alt="UPI QR Code" 
                                    width={200} 
                                    height={200}
                                    data-ai-hint="qr code"
                                    className="rounded-md"
                                />
                            </div>
                            <p className="font-semibold text-center text-lg mb-6">investflow@upi</p>
                            
                            <form onSubmit={handleDeposit} className="space-y-6">
                                <div className="space-y-2 text-left">
                                    <Label htmlFor="amount">Amount (₹)</Label>
                                    <Input id="amount" type="number" placeholder="e.g., 500" required value={amount} onChange={e => setAmount(e.target.value)} />
                                </div>
                                <div className="space-y-2 text-left">
                                    <Label htmlFor="utr">UTR Number</Label>
                                    <Input id="utr" type="text" placeholder="Enter 12-digit UTR number" required value={utr} onChange={e => setUtr(e.target.value)} />
                                    <p className="text-xs text-muted-foreground">You can find this in your payment app's history.</p>
                                </div>
                                <Button type="submit" className="w-full font-bold" size="lg" disabled={isPending}>
                                    {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                    Submit Deposit
                                </Button>
                            </form>
                        </CardContent>
                    </Card>
                </motion.div>
            </div>
        </AppLayout>
    );
}
