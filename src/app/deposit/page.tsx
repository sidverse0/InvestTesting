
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
            <div className="flex-1 space-y-4 p-4 sm:p-8 pt-6">
                <h1 className="text-3xl font-bold tracking-tight font-headline">
                    Deposit Funds
                </h1>
                <Card className="w-full max-w-4xl mx-auto">
                    <CardHeader>
                        <CardTitle className="font-headline">Scan & Pay</CardTitle>
                        <CardDescription>Use any UPI app to scan the QR code and make a payment.</CardDescription>
                    </CardHeader>
                    <CardContent className="grid md:grid-cols-2 gap-8">
                        <div className="flex flex-col items-center justify-center p-4 border rounded-lg bg-gray-50">
                            <Image 
                                src="https://placehold.co/300x300.png" 
                                alt="UPI QR Code" 
                                width={300} 
                                height={300}
                                data-ai-hint="qr code"
                                className="rounded-md"
                            />
                            <p className="mt-4 font-semibold text-center">investflow@upi</p>
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold mb-4 font-headline">Enter Payment Details</h3>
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
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
