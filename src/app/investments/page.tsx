
"use client";

import AppLayout from "@/components/AppLayout";
import InvestmentList from "@/components/profile/InvestmentList";
import { useAuth } from "@/hooks/use-auth";
import { db } from "@/lib/firebase";
import { Transaction } from "@/lib/types";
import { collection, onSnapshot, query, where, orderBy } from "firebase/firestore";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function InvestmentsPage() {
    const { user } = useAuth();
    const [investments, setInvestments] = useState<Transaction[]>([]);

    useEffect(() => {
        if (!user) return;

        const investQuery = query(
            collection(db, "transactions"),
            where("uid", "==", user.uid),
            where("type", "==", "investment"),
            orderBy("date", "desc")
        );

        const unsubscribe = onSnapshot(investQuery, (querySnapshot) => {
            const userInvestments: Transaction[] = [];
            querySnapshot.forEach((doc) => {
                userInvestments.push({ id: doc.id, ...doc.data() } as Transaction);
            });
            setInvestments(userInvestments);
        });


        return () => {
            unsubscribe();
        };
    }, [user]);

    const activeInvestments = investments.filter(inv => inv.status === 'success' || inv.status === 'pending');
    const completedInvestments = investments.filter(inv => inv.status === 'completed');

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
          opacity: 1,
          transition: {
            staggerChildren: 0.1,
            delayChildren: 0.2,
          }
        }
    };
    
    const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
        y: 0,
        opacity: 1,
        transition: {
        duration: 0.5
        }
    }
    };

    return (
        <AppLayout>
            <div className="flex-1 space-y-8 p-4 sm:p-8 pt-6">
                <motion.div
                    initial={{ y: -20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ duration: 0.5 }}
                >
                    <h1 className="text-3xl font-bold tracking-tight font-headline">
                        My Investments
                    </h1>
                    <p className="text-muted-foreground">
                        An overview of your investment portfolio.
                    </p>
                </motion.div>

                <motion.div 
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                    className="grid gap-8 md:grid-cols-2"
                >
                    <motion.div variants={itemVariants}>
                        <Card className="h-full">
                             <CardHeader>
                                <CardTitle className="font-headline">Active Investments</CardTitle>
                                <CardDescription>Your ongoing investment plans.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <InvestmentList investments={activeInvestments} />
                            </CardContent>
                        </Card>
                    </motion.div>
                     <motion.div variants={itemVariants}>
                        <Card className="h-full">
                            <CardHeader>
                                <CardTitle className="font-headline">Completed Investments</CardTitle>
                                <CardDescription>Your successfully completed plans.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <InvestmentList investments={completedInvestments} />
                            </CardContent>
                        </Card>
                    </motion.div>
                </motion.div>
            </div>
        </AppLayout>
    );
}
