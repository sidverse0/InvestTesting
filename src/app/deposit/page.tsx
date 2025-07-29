
import Image from "next/image";
import { motion } from "framer-motion";
import { QrCode } from "lucide-react";

import AppLayout from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { submitDeposit } from "../actions";

// This is now a Server Component
export default function DepositPage() {

    return (
        <AppLayout>
            <div className="flex-1 space-y-8 p-4 sm:p-8 pt-6">
                <div className="text-center">
                    <h1 className="text-3xl font-bold tracking-tight font-headline">
                        Deposit Funds
                    </h1>
                    <p className="text-muted-foreground">Scan the QR, enter the amount and UTR, and submit.</p>
                </div>
                
                <div className="w-full max-w-md mx-auto">
                    <Card className="overflow-hidden">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 font-headline justify-center"><QrCode className="h-6 w-6"/> Scan & Pay</CardTitle>
                            <CardDescription className="text-center">Pay using any UPI app, then submit the details below.</CardDescription>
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
                            
                            {/* Simple form that uses a Server Action */}
                            <form action={submitDeposit} className="space-y-6">
                                <div className="space-y-2 text-left">
                                    <Label htmlFor="amount">Amount (₹)</Label>
                                    <Input id="amount" name="amount" type="number" placeholder="e.g., 500" required />
                                </div>
                                <div className="space-y-2 text-left">
                                    <Label htmlFor="utr">UTR Number</Label>
                                    <Input id="utr" name="utr" type="text" placeholder="Enter 12-digit UTR number" required />
                                    <p className="text-xs text-muted-foreground">You can find this in your payment app's history.</p>
                                </div>
                                <Button type="submit" className="w-full font-bold" size="lg">
                                    Submit Deposit
                                </Button>
                            </form>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AppLayout>
    );
}

    