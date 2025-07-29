
"use client"
import AppLayout from "@/components/AppLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Wallet } from "lucide-react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

const presetAmounts = [100, 200, 400, 500, 1000];

export default function DepositPage() {
    const router = useRouter();

    const handleAmountSelect = (amount: number) => {
        if (amount > 0) {
            router.push(`/deposit/scan?amount=${amount}`);
        }
    }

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
                    <p className="text-muted-foreground">Add money to your account.</p>
                </motion.div>

                <motion.div variants={containerVariants} initial="hidden" animate="visible" className="w-full max-w-md mx-auto">
                    <Card className="overflow-hidden">
                        <CardContent className="p-6">
                            <motion.div
                                key="step1"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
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
                                                    "bg-background hover:bg-muted/50 border-border"
                                                )}
                                                whileHover={{ scale: 1.05 }}
                                                whileTap={{ scale: 0.95 }}
                                            >
                                                ₹{amount}
                                            </motion.button>
                                        ))}
                                    </div>
                                </div>
                            </motion.div>
                        </CardContent>
                    </Card>
                </motion.div>
            </div>
        </AppLayout>
    );
}
