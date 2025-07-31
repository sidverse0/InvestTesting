
"use client";

import AppLayout from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle2, Briefcase, Home } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";

export default function InvestmentSuccessPage() {
     useEffect(() => {
        const audio = new Audio('/success-sound.mp3');
        audio.play().catch(e => console.error("Audio play failed:", e));
    }, []);

    return (
        <AppLayout>
            <div className="flex-1 flex items-center justify-center p-4">
                <div
                    className="w-full max-w-md"
                >
                    <Card className="text-center">
                        <CardContent className="p-8">
                            <div>
                                <CheckCircle2 className="h-24 w-24 text-green-500 mx-auto animate-pulse" />
                            </div>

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
                </div>
            </div>
        </AppLayout>
    );
}
