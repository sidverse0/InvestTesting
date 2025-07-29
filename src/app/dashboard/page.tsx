
import AppLayout from "@/components/AppLayout";
import BalanceCard from "@/components/dashboard/BalanceCard";
import InvestmentPlanCard from "@/components/dashboard/InvestmentPlanCard";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { DUMMY_PLANS } from "@/lib/constants";
import InvestmentAdvisor from "@/components/ai/InvestmentAdvisor";
import { Button } from "@/components/ui/button";
import { Sparkles } from "lucide-react";

export default function DashboardPage() {
  return (
    <AppLayout>
      <div className="flex-1 space-y-4 p-4 sm:p-8 pt-6">
        <div className="flex items-center justify-between space-y-2">
          <h1 className="text-3xl font-bold tracking-tight font-headline">
            Dashboard
          </h1>
          <div className="flex items-center space-x-2">
            <InvestmentAdvisor>
                <Button>
                  <Sparkles className="mr-2 h-4 w-4" />
                  AI Advisor
                </Button>
            </InvestmentAdvisor>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <BalanceCard />
        </div>

        <Card className="col-span-1 lg:col-span-3">
          <CardHeader>
            <CardTitle className="font-headline">Investment Plans</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
              {DUMMY_PLANS.map((plan) => (
                <InvestmentPlanCard key={plan.id} plan={plan} />
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
