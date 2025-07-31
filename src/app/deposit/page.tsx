
'use client';

import Link from "next/link";
import Image from "next/image";
import { X, Landmark, Hash } from "lucide-react";
import AppLayout from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { submitDeposit } from "../actions";
import { useUser } from "@/context/UserContext";

export default function DepositPage() {
    const { user } = useUser();

    if (!user) {
        return (
             <AppLayout>
                <div className="flex-1 flex items-center justify-center">
                    <p>Please log in to deposit funds.</p>
                </div>
            </AppLayout>
        )
    }
    
    const submitDepositWithUser = submitDeposit.bind(null, user.email);

    return (
        <AppLayout>
            <div className="flex-1 flex flex-col p-4 sm:p-6">
                 <header className="flex items-center justify-between mb-8">
                    <div className="text-left">
                        <h1 className="text-3xl font-bold tracking-tight font-headline">
                            Deposit Funds
                        </h1>
                        <p className="text-muted-foreground">Scan & Pay using any UPI app.</p>
                    </div>
                    <Link href="/dashboard" passHref>
                         <Button variant="ghost" size="icon" aria-label="Close">
                            <X className="h-6 w-6" />
                        </Button>
                    </Link>
                </header>

                <div className="flex-grow flex flex-col items-center justify-center text-center">
                    <div className="p-4 bg-white rounded-xl w-fit mx-auto mb-4 border-4 border-primary/20 shadow-lg">
                        <Image 
                            src="https://placehold.co/400x400.png" 
                            alt="UPI QR Code" 
                            width={280} 
                            height={280}
                            data-ai-hint="qr code"
                            className="rounded-md"
                        />
                    </div>
                    <p className="font-semibold text-center text-lg mb-8">investflow@upi</p>
                </div>
                
                <form action={submitDepositWithUser} className="space-y-6 mt-auto">
                    <div className="relative">
                        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                           <Landmark className="h-5 w-5 text-muted-foreground" />
                        </div>
                        <Input id="amount" name="amount" type="number" placeholder="Enter Amount (₹)" required className="pl-12 py-6 text-lg" />
                    </div>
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
                </form>
            </div>
        </AppLayout>
    );
}
