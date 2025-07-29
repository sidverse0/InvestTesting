
'use client';

import Link from "next/link";
import Image from "next/image";
import { X } from "lucide-react";
import AppLayout from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { submitDeposit } from "../actions";

const IndianRupeeIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6 text-purple-500">
        <path d="M6 3h12" />
        <path d="M6 8h12" />
        <path d="m6 13 8.5 8" />
        <path d="M6 13h4" />
        <path d="M18 8c-6.29 0-9.43 8-12 8" />
    </svg>
);

const HashIcon = () => (
     <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6 text-green-500">
        <line x1="4" y1="9" x2="20" y2="9"></line>
        <line x1="4" y1="15" x2="20" y2="15"></line>
        <line x1="10" y1="3" x2="8" y2="21"></line>
        <line x1="16" y1="3" x2="14" y2="21"></line>
    </svg>
);


export default function DepositPage() {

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
                
                <form action={submitDeposit} className="space-y-6 mt-auto">
                    <div className="relative">
                        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                           <IndianRupeeIcon />
                        </div>
                        <Input id="amount" name="amount" type="number" placeholder="Enter Amount (₹)" required className="pl-12 py-6 text-lg" />
                    </div>
                    <div className="relative">
                       <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                           <HashIcon />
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
