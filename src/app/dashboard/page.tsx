
"use client"
import AppLayout from "@/components/AppLayout";
import BalanceCard from "@/components/dashboard/BalanceCard";
import InvestmentPlanCard from "@/components/dashboard/InvestmentPlanCard";
import { db } from "@/lib/db";

export default function DashboardPage() {
  const plans = db.getPlans();
  return (
    <AppLayout>
      <div className="flex-1 space-y-8 p-4 sm:p-8 pt-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight font-headline">
              Dashboard
            </h1>
            <p className="text-muted-foreground">Welcome back! Here's your financial overview.</p>
          </div>
        </div>

        <div className="space-y-8">
          <BalanceCard />
            
          <div>
            <h2 className="text-2xl font-bold tracking-tight font-headline mb-4">
                Investment Plans
            </h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {plans.map((plan) => (
                <InvestmentPlanCard key={plan.id} plan={plan} />
            ))}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
