
"use client";

import AppLayout from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle2, Briefcase, Home } from "lucide-react";
import { motion } from "framer-motion";
import Link from "next/link";

export default function InvestmentSuccessPage() {
    return (
        <AppLayout>
            <div className="flex-1 flex items-center justify-center p-4">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                    className="w-full max-w-md"
                >
                    <Card className="text-center">
                        <CardContent className="p-8">
                            <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{
                                    delay: 0.2,
                                    type: "spring",
                                    stiffness: 260,
                                    damping: 20,
                                }}
                            >
                                <CheckCircle2 className="h-24 w-24 text-green-500 mx-auto" />
                            </motion.div>

                            <h1 className="font-headline text-2xl font-bold mt-6">
                                Investment Successful!
                            </h1>
                            <p className="text-muted-foreground mt-2">
                                Your new plan is now active. You can track its progress in the investments section.
                            </p>

                            <div className="mt-8 space-y-4">
                                <Link href="/investments" passHref>
                                    <Button className="w-full font-bold" size="lg">
                                        <Briefcase className="mr-2 h-5 w-5" />
                                        View My Investments
                                    </Button>
                                </Link>
                                <Link href="/dashboard" passHref>
                                    <Button className="w-full font-bold" size="lg" variant="outline">
                                         <Home className="mr-2 h-5 w-5" />
                                        Return to Home
                                    </Button>
                                </Link>
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>
            </div>
        </AppLayout>
    );
}
