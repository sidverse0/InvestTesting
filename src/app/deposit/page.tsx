
"use client"
import AppLayout from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import Image from "next/image";
import { useTransition, useState, useEffect } from "react";
import { submitDeposit } from "../actions";
import { Loader2, QrCode, ClipboardCheck, Wallet } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

const presetAmounts = [100, 200, 400, 500, 1000];

export default function DepositPage() {
    const { toast } = useToast();
    const [isPending, startTransition] = useTransition();
    const [selectedAmount, setSelectedAmount] = useState<number | null>(null);
    const [utr, setUtr] = useState("");
    const [step, setStep] = useState(1);

    const handleAmountSelect = (amount: number) => {
        setSelectedAmount(amount);
    }
    
    useEffect(() => {
        if(selectedAmount !== null) {
            setStep(2);
        }
    }, [selectedAmount]);


    const handleDeposit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedAmount) {
             toast({
                title: "Amount not selected",
                description: "Please select an amount to deposit.",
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

        startTransition(async () => {
            const result = await submitDeposit({ amount: selectedAmount, utr });
            if (result.success) {
                toast({
                    title: "Deposit Request Submitted",
                    description: "Your deposit is pending approval from the admin.",
                });
                setSelectedAmount(null);
                setUtr("");
                setStep(1);
            } else {
                toast({
                    title: "Deposit Failed",
                    description: result.error,
                    variant: "destructive",
                });
            }
        });
    };
    
    const containerVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.5 } }
    };

    return (
        <AppLayout>
            <div className="flex-1 space-y-8 p-4 sm:p-8 pt-6">
                 <motion.div variants={containerVariants} initial="hidden" animate="visible">
                    <h1 className="text-3xl font-bold tracking-tight font-headline">
                        Deposit Funds
                    </h1>
                    <p className="text-muted-foreground">Add money to your account in two simple steps.</p>
                </motion.div>

                <motion.div variants={containerVariants} initial="hidden" animate="visible" className="w-full max-w-md mx-auto">
                     <Card className="overflow-hidden">
                        <CardContent className="p-6">
                             {/* Step 1: Select Amount & Scan */}
                            <AnimatePresence initial={false}>
                                {step >= 1 && (
                                     <motion.div
                                        key="step1"
                                        initial={{ opacity: 0, x: -300 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: 300, position: 'absolute' }}
                                        transition={{ duration: 0.5, ease: "easeInOut" }}
                                        className="w-full"
                                    >
                                        <div className="text-center">
                                            <div className="inline-block bg-primary/10 p-3 rounded-full mb-4">
                                                <Wallet className="h-6 w-6 text-primary" />
                                            </div>
                                            <h2 className="font-headline text-xl font-semibold">Step 1: Choose Amount</h2>
                                            <p className="text-muted-foreground text-sm mb-6">Select one of the preset amounts below.</p>
                                        
                                            <div className="grid grid-cols-3 gap-3 mb-8">
                                                {presetAmounts.map(amount => (
                                                    <motion.button
                                                        key={amount}
                                                        onClick={() => handleAmountSelect(amount)}
                                                        className={cn(
                                                            "p-3 rounded-lg border-2 font-semibold transition-all duration-200",
                                                            selectedAmount === amount 
                                                                ? "bg-primary text-primary-foreground border-primary" 
                                                                : "bg-background hover:bg-muted/50 border-border"
                                                        )}
                                                        whileHover={{scale: 1.05}}
                                                        whileTap={{scale: 0.95}}
                                                    >
                                                        ₹{amount}
                                                    </motion.button>
                                                ))}
                                            </div>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                             {/* Step 2: Scan QR & Submit UTR */}
                            <AnimatePresence>
                                {step === 2 && selectedAmount && (
                                    <motion.div
                                        key="step2"
                                        initial={{ opacity: 0, x: 300 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: -300 }}
                                        transition={{ duration: 0.5, ease: "easeInOut" }}
                                    >
                                        <div className="text-center mb-6">
                                            <div className="inline-block bg-primary/10 p-3 rounded-full mb-4">
                                                <QrCode className="h-6 w-6 text-primary" />
                                            </div>
                                            <h2 className="font-headline text-xl font-semibold">Step 2: Scan & Submit</h2>
                                            <p className="text-muted-foreground text-sm">Pay ₹{selectedAmount} using any UPI app.</p>
                                        </div>

                                        <div className="p-4 bg-card rounded-lg shadow-md w-fit mx-auto mb-4 border relative">
                                            <Image 
                                                src="https://placehold.co/300x300.png" 
                                                alt="UPI QR Code" 
                                                width={200} 
                                                height={200}
                                                data-ai-hint="qr code"
                                                className="rounded-md"
                                            />
                                            <div className="absolute -bottom-4 -right-4 bg-primary rounded-full p-2 text-primary-foreground shadow-lg">
                                                <ClipboardCheck className="h-5 w-5"/>
                                            </div>
                                        </div>
                                        <p className="mt-4 font-semibold text-center text-lg">investflow@upi</p>
                                        
                                        <form onSubmit={handleDeposit} className="space-y-6 mt-8">
                                            <div className="space-y-2 text-left">
                                                <Label htmlFor="utr">UTR Number</Label>
                                                <Input id="utr" type="text" placeholder="Enter 12-digit UTR number" required value={utr} onChange={e => setUtr(e.target.value)} />
                                                <p className="text-xs text-muted-foreground">You can find this in your payment app's history.</p>
                                            </div>
                                            <div className="flex gap-2">
                                                 <Button type="button" variant="outline" className="w-full" onClick={() => { setStep(1); setSelectedAmount(null); }}>
                                                    Back
                                                </Button>
                                                <Button type="submit" className="w-full font-bold" size="lg" disabled={isPending}>
                                                    {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                                    Submit Deposit
                                                </Button>
                                            </div>
                                        </form>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </CardContent>
                    </Card>
                </motion.div>
            </div>
        </AppLayout>
    );
}

