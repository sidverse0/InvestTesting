
"use client"
import AppLayout from "@/components/AppLayout";
import BalanceCard from "@/components/dashboard/BalanceCard";
import InvestmentPlanCard from "@/components/dashboard/InvestmentPlanCard";
import { DUMMY_PLANS } from "@/lib/constants";
import InvestmentAdvisor from "@/components/ai/InvestmentAdvisor";
import { Button } from "@/components/ui/button";
import { Sparkles } from "lucide-react";
import { motion } from "framer-motion";

export default function DashboardPage() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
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
          initial="hidden"
          animate="visible"
          variants={containerVariants}
          className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
        >
          <motion.div variants={itemVariants}>
            <h1 className="text-3xl font-bold tracking-tight font-headline">
              Dashboard
            </h1>
            <p className="text-muted-foreground">Welcome back! Here's your financial overview.</p>
          </motion.div>
          <motion.div variants={itemVariants} className="flex items-center space-x-2">
            <InvestmentAdvisor>
                <Button>
                  <Sparkles className="mr-2 h-4 w-4" />
                  AI Advisor
                </Button>
            </InvestmentAdvisor>
          </motion.div>
        </motion.div>

        <motion.div
            initial="hidden"
            animate="visible"
            variants={containerVariants}
            className="space-y-8"
        >
            <motion.div variants={itemVariants}>
                <BalanceCard />
            </motion.div>
            
            <motion.div variants={itemVariants}>
                <h2 className="text-2xl font-bold tracking-tight font-headline mb-4">
                    Investment Plans
                </h2>
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
                {DUMMY_PLANS.map((plan) => (
                    <InvestmentPlanCard key={plan.id} plan={plan} />
                ))}
                </div>
            </motion.div>
        </motion.div>
      </div>
    </AppLayout>
  );
}
