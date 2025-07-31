
"use client";

import AppLayout from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";

export default function DepositSuccessPage() {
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
                            <div className="flex justify-center">
                                <CheckCircle2 className="h-24 w-24 text-green-500 animate-pulse" />
                            </div>

                            <h1 className="font-headline text-2xl font-bold mt-6">
                                Deposit Submitted!
                            </h1>
                            <p className="text-muted-foreground mt-2">
                                Your request is pending approval from the admin. This usually takes a few minutes.
                            </p>

                            <Link href="/dashboard" passHref>
                                <Button className="mt-8 w-full font-bold" size="lg">
                                    Go to Dashboard
                                </Button>
                            </Link>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AppLayout>
    );
}
