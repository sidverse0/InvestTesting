
"use client"
import AppLayout from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import Image from "next/image";
import { useTransition, useState, Suspense, useEffect } from "react";
import { submitDeposit } from "../../actions";
import { Loader2, QrCode, ClipboardCheck, ArrowLeft, AlertTriangle } from "lucide-react";
import { motion } from "framer-motion";
import { useSearchParams, useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import type { User } from 'firebase/auth';

function DepositForm({ amount, user, router }: { amount: number, user: User | null, router: ReturnType<typeof useRouter>}) {
    const { toast } = useToast();
    const [isPending, startTransition] = useTransition();
    const [utr, setUtr] = useState("");

    const handleDeposit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!utr) {
            toast({
                title: "UTR number is missing",
                description: "Please enter the UTR number from your payment app.",
                variant: "destructive",
            });
            return;
        }

        startTransition(async () => {
            if (!user) {
                 toast({
                    title: "Not Logged In",
                    description: "You must be logged in to make a deposit.",
                    variant: "destructive",
                });
                return;
            }
            const result = await submitDeposit(user, { amount, utr });
            if (result.success) {
                router.push('/deposit/success');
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
                     <Button variant="ghost" onClick={() => router.push('/deposit')} className="mb-4">
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Back
                    </Button>
                    <h1 className="text-3xl font-bold tracking-tight font-headline">
                        Complete Your Deposit
                    </h1>
                    <p className="text-muted-foreground">Scan the QR code and submit your transaction details.</p>
                </motion.div>

                <motion.div variants={containerVariants} initial="hidden" animate="visible" className="w-full max-w-md mx-auto">
                     <Card className="overflow-hidden">
                        <CardContent className="p-6">
                            <motion.div
                                key="step2"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ duration: 0.5, ease: "easeInOut" }}
                            >
                                <div className="text-center mb-6">
                                    <div className="inline-block bg-primary/10 p-3 rounded-full mb-4">
                                        <QrCode className="h-6 w-6 text-primary" />
                                    </div>
                                    <h2 className="font-headline text-xl font-semibold">Step 2: Scan & Submit</h2>
                                    <p className="text-muted-foreground text-sm">Pay ₹{amount} using any UPI app.</p>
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
                                        <Button type="submit" className="w-full font-bold" size="lg" disabled={isPending}>
                                            {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                            Submit Deposit
                                        </Button>
                                    </div>
                                </form>
                            </motion.div>
                        </CardContent>
                    </Card>
                </motion.div>
            </div>
        </AppLayout>
    );
}

function InvalidAmountError({ router }: { router: ReturnType<typeof useRouter> }) {
    const containerVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.5 } }
    };
    return (
        <AppLayout>
            <div className="flex-1 flex items-center justify-center p-4">
                 <motion.div variants={containerVariants} initial="hidden" animate="visible" className="w-full max-w-md mx-auto">
                    <Card className="text-center">
                        <CardContent className="p-8">
                            <AlertTriangle className="h-16 w-16 text-destructive mx-auto mb-4" />
                            <h1 className="text-2xl font-bold font-headline">Invalid Amount</h1>
                            <p className="text-muted-foreground mt-2">
                                No deposit amount was selected. Please go back and choose an amount.
                            </p>
                            <Button onClick={() => router.push('/deposit')} className="mt-6 w-full">
                                <ArrowLeft className="mr-2 h-4 w-4" />
                                Go Back
                            </Button>
                        </CardContent>
                    </Card>
                </motion.div>
            </div>
        </AppLayout>
    );
}

function ScanPageContent() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const { user, loading } = useAuth();
    
    const [amount, setAmount] = useState<number | null>(null);
    const [isValid, setIsValid] = useState<boolean | null>(null);

    useEffect(() => {
        const amountStr = searchParams.get('amount');
        if (amountStr) {
            const parsedAmount = Number(amountStr);
            if (!isNaN(parsedAmount) && parsedAmount > 0) {
                setAmount(parsedAmount);
                setIsValid(true);
            } else {
                setIsValid(false);
            }
        } else {
            setIsValid(false);
        }
    }, [searchParams]);

    if (loading || isValid === null) {
        return <div className="flex h-screen w-full items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;
    }

    if (!isValid || amount === null) {
        return <InvalidAmountError router={router} />;
    }

    return <DepositForm amount={amount} user={user} router={router} />;
}


export default function ScanPage() {
    return (
        <Suspense fallback={<div className="flex h-screen w-full items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>}>
            <ScanPageContent />
        </Suspense>
    )
}
