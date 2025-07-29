
"use client";

import AppLayout from "@/components/AppLayout";
import InvestmentList from "@/components/profile/InvestmentList";
import ProfileInfo from "@/components/profile/ProfileInfo";
import TransactionHistory from "@/components/transactions/TransactionHistory";
import { useAuth } from "@/hooks/use-auth";
import { db } from "@/lib/firebase";
import { Transaction } from "@/lib/types";
import { collection, onSnapshot, query, where, orderBy } from "firebase/firestore";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export default function ProfilePage() {
    const { appUser, user } = useAuth();
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [investments, setInvestments] = useState<Transaction[]>([]);

    useEffect(() => {
        if (!user) return;

        // Listener for all transactions
        const transQuery = query(
            collection(db, "transactions"), 
            where("uid", "==", user.uid),
            orderBy("date", "desc")
        );

        const unsubscribeTransactions = onSnapshot(transQuery, (querySnapshot) => {
            const userTransactions: Transaction[] = [];
            querySnapshot.forEach((doc) => {
                userTransactions.push({ id: doc.id, ...doc.data() } as Transaction);
            });
            setTransactions(userTransactions);
        });

        // Listener for investment transactions specifically
        const investQuery = query(
            collection(db, "transactions"),
            where("uid", "==", user.uid),
            where("type", "==", "investment"),
            orderBy("date", "desc")
        );

        const unsubscribeInvestments = onSnapshot(investQuery, (querySnapshot) => {
            const userInvestments: Transaction[] = [];
            querySnapshot.forEach((doc) => {
                userInvestments.push({ id: doc.id, ...doc.data() } as Transaction);
            });
            setInvestments(userInvestments);
        });


        return () => {
            unsubscribeTransactions();
            unsubscribeInvestments();
        };
    }, [user]);

    const activeInvestments = investments.filter(inv => inv.status === 'success');
    const completedInvestments = investments.filter(inv => inv.status === 'completed');

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
          opacity: 1,
          transition: {
            staggerChildren: 0.15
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
                <motion.div initial={{y: -20, opacity: 0}} animate={{y: 0, opacity: 1}} transition={{duration: 0.5}}>
                    <h1 className="text-3xl font-bold tracking-tight font-headline">
                        My Profile
                    </h1>
                     <p className="text-muted-foreground">Your personal and investment details.</p>
                </motion.div>
                
                <motion.div 
                    initial="hidden"
                    animate="visible"
                    variants={containerVariants}
                    className="grid gap-8"
                >
                   <motion.div variants={itemVariants}>
                        <ProfileInfo user={appUser} />
                   </motion.div>
                   
                   <motion.div variants={itemVariants}>
                    <Card>
                        <CardHeader>
                            <CardTitle className="font-headline">My Investments</CardTitle>
                            <CardDescription>An overview of your investment portfolio.</CardDescription>
                        </CardHeader>
                        <CardContent className="grid md:grid-cols-2 gap-8">
                            <InvestmentList title="Active Investments" investments={activeInvestments} />
                            <InvestmentList title="Completed Investments" investments={completedInvestments} />
                        </CardContent>
                    </Card>
                   </motion.div>
                   
                   <motion.div variants={itemVariants}>
                        <TransactionHistory transactions={transactions} showFilters />
                   </motion.div>
                </motion.div>
            </div>
        </AppLayout>
    );
}
