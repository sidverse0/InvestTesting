
"use client"
import AppLayout from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import Image from "next/image";
import { useTransition, useState } from "react";
import { submitDeposit } from "../actions";
import { Loader2 } from "lucide-react";
import { motion } from "framer-motion";

export default function DepositPage() {
    const { toast } = useToast();
    const [isPending, startTransition] = useTransition();
    const [amount, setAmount] = useState("");
    const [utr, setUtr] = useState("");

    const handleDeposit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!amount || !utr) {
            toast({
                title: "Missing fields",
                description: "Please fill in all fields.",
                variant: "destructive",
            });
            return;
        }

        startTransition(async () => {
            const result = await submitDeposit({ amount: Number(amount), utr });
            if (result.success) {
                toast({
                    title: "Deposit Request Submitted",
                    description: "Your deposit is pending approval from the admin.",
                });
                setAmount("");
                setUtr("");
            } else {
                toast({
                    title: "Deposit Failed",
                    description: result.error,
                    variant: "destructive",
                });
            }
        });
    };

    return (
        <AppLayout>
            <div className="flex-1 space-y-8 p-4 sm:p-8 pt-6">
                 <motion.div initial={{y: -20, opacity: 0}} animate={{y: 0, opacity: 1}} transition={{duration: 0.5}}>
                    <h1 className="text-3xl font-bold tracking-tight font-headline">
                        Deposit Funds
                    </h1>
                    <p className="text-muted-foreground">Add money to your account to start investing.</p>
                </motion.div>

                <motion.div initial={{scale: 0.95, opacity: 0}} animate={{scale: 1, opacity: 1}} transition={{duration: 0.5, delay: 0.2}}>
                    <Card className="w-full max-w-4xl mx-auto overflow-hidden">
                        <div className="grid md:grid-cols-2">
                            <div className="flex flex-col items-center justify-center p-8 bg-muted/50">
                                <h3 className="text-lg font-semibold mb-4 font-headline">1. Scan & Pay</h3>
                                <div className="p-4 bg-white rounded-lg shadow-md">
                                    <Image 
                                        src="https://placehold.co/300x300.png" 
                                        alt="UPI QR Code" 
                                        width={250} 
                                        height={250}
                                        data-ai-hint="qr code"
                                        className="rounded-md"
                                    />
                                </div>
                                <p className="mt-4 font-semibold text-center text-lg">investflow@upi</p>
                                <p className="text-sm text-muted-foreground">Use any UPI app</p>
                            </div>
                             <div className="p-8 border-t md:border-l md:border-t-0">
                                <h3 className="font-headline text-xl mb-2">2. Enter Payment Details</h3>
                                <p className="text-muted-foreground mb-6">After paying, submit the transaction details here.</p>
                                <form onSubmit={handleDeposit} className="space-y-6">
                                    <div className="space-y-2">
                                        <Label htmlFor="amount">Amount (₹)</Label>
                                        <Input id="amount" type="number" placeholder="Enter amount" required min="100" value={amount} onChange={e => setAmount(e.target.value)} />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="utr">UTR Number</Label>
                                        <Input id="utr" type="text" placeholder="Enter 12-digit UTR number" required value={utr} onChange={e => setUtr(e.target.value)} />
                                        <p className="text-xs text-muted-foreground">You can find this in your payment app's history.</p>
                                    </div>
                                    <Button type="submit" className="w-full font-bold" size="lg" disabled={isPending}>
                                        {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                        Submit Deposit
                                    </Button>
                                </form>
                            </div>
                        </div>
                    </Card>
                </motion.div>
            </div>
        </AppLayout>
    );
}
