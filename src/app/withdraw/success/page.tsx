
"use client";

import AppLayout from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";
import Link from "next/link";

export default function WithdrawSuccessPage() {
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
                                Withdrawal Request Submitted!
                            </h1>
                            <p className="text-muted-foreground mt-2">
                                Your request is pending approval and will be processed soon. Your balance has been updated.
                            </p>

                            <Link href="/dashboard" passHref>
                                <Button className="mt-8 w-full font-bold" size="lg">
                                    Go to Dashboard
                                </Button>
                            </Link>
                        </CardContent>
                    </Card>
                </motion.div>
            </div>
        </AppLayout>
    );
}
