
'use client';

import Link from "next/link";
import Image from "next/image";
import { X, Landmark, Hash, Wallet } from "lucide-react";
import AppLayout from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { submitDeposit } from "../../actions";
import { useUser } from "@/context/UserContext";
import { useSearchParams } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function DepositConfirmPage() {
    const { user } = useUser();
    const searchParams = useSearchParams();
    const amount = searchParams.get('amount');

    if (!user) {
        return (
             <AppLayout>
                <div className="flex-1 flex items-center justify-center">
                    <p>Please log in to deposit funds.</p>
                </div>
            </AppLayout>
        )
    }
    
    if (!amount) {
         return (
             <AppLayout>
                <div className="flex-1 flex items-center justify-center">
                    <p>No amount specified. Please start the deposit process again.</p>
                     <Link href="/deposit" passHref>
                        <Button variant="link">Go back</Button>
                    </Link>
                </div>
            </AppLayout>
        )
    }

    return (
        <AppLayout>
            <div className="flex-1 flex flex-col p-4 sm:p-6">
                 <header className="flex items-center justify-between mb-8">
                    <div className="text-left">
                        <h1 className="text-3xl font-bold tracking-tight font-headline">
                            Complete Deposit
                        </h1>
                        <p className="text-muted-foreground">Step 2: Scan the QR code and submit the UTR.</p>
                    </div>
                    <Link href="/dashboard" passHref>
                         <Button variant="ghost" size="icon" aria-label="Close">
                            <X className="h-6 w-6" />
                        </Button>
                    </Link>
                </header>

                <div className="flex-grow flex flex-col items-center justify-center text-center">
                    <Card className="w-full max-w-md">
                        <CardHeader>
                            <CardTitle className="font-headline">Scan & Pay</CardTitle>
                            <CardDescription>
                                You are depositing <strong className="text-primary font-bold">₹{Number(amount).toLocaleString('en-IN')}</strong>.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                             <div className="p-4 bg-white rounded-xl w-fit mx-auto mb-4 border-4 border-primary/20 shadow-lg">
                                <Image 
                                    src="https://placehold.co/256x256.png" 
                                    alt="UPI QR Code" 
                                    width={200} 
                                    height={200}
                                    data-ai-hint="qr code"
                                    className="rounded-md"
                                />
                            </div>
                            <p className="font-semibold text-center text-lg mb-8">investflow@upi</p>
                        </CardContent>
                    </Card>
                </div>
                
                <form action={submitDeposit} className="space-y-6 mt-auto w-full max-w-md mx-auto">
                    <input type="hidden" name="userEmail" value={user.email} />
                    <input type="hidden" name="amount" value={amount} />
                    
                    <Card className="bg-card">
                         <CardContent className="pt-6">
                            <div className="relative">
                               <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                                   <Hash className="h-5 w-5 text-muted-foreground" />
                                </div>
                                <Input id="utr" name="utr" type="text" placeholder="Enter 12-digit UTR number" required className="pl-12 py-6 text-lg" />
                            </div>
                            <div className="pt-4">
                                <Button type="submit" className="w-full font-bold" size="lg">
                                    Submit Deposit
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </form>
            </div>
        </AppLayout>
    );
}

