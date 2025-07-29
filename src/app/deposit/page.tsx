
import Image from "next/image";
import { QrCode, IndianRupee, Hash } from "lucide-react";

import AppLayout from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { submitDeposit } from "../actions";

export default function DepositPage() {

    return (
        <AppLayout>
            <div className="flex-1 flex flex-col p-4 sm:p-6 pb-24">
                <div className="text-left mb-8">
                    <h1 className="text-3xl font-bold tracking-tight font-headline">
                        Deposit Funds
                    </h1>
                    <p className="text-muted-foreground">Scan & Pay using any UPI app.</p>
                </div>

                <div className="flex-grow flex flex-col items-center justify-center text-center">
                    <div className="p-4 bg-white rounded-xl w-fit mx-auto mb-4 border-4 border-primary/20 shadow-lg">
                        <Image 
                            src="https://placehold.co/300x300.png" 
                            alt="UPI QR Code" 
                            width={180} 
                            height={180}
                            data-ai-hint="qr code"
                            className="rounded-md"
                        />
                    </div>
                    <p className="font-semibold text-center text-lg mb-8">investflow@upi</p>
                </div>
                
                <form action={submitDeposit} className="space-y-4">
                    <div className="relative">
                        <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                        <Input id="amount" name="amount" type="number" placeholder="Enter Amount (₹)" required className="pl-10 text-base" />
                    </div>
                    <div className="relative">
                        <Hash className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                        <Input id="utr" name="utr" type="text" placeholder="Enter 12-digit UTR number" required className="pl-10 text-base" />
                    </div>
                    <div className="sticky-footer-button">
                        <Button type="submit" className="w-full font-bold" size="lg">
                            Submit Deposit
                        </Button>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
