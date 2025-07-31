
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { type InvestmentPlan } from "@/lib/types";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, BadgePercent, Loader2 } from "lucide-react";
import { useTransition } from "react";
import { investInPlan } from "@/app/actions";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { useUser } from "@/context/UserContext";

type InvestmentPlanCardProps = {
  plan: InvestmentPlan;
};

export default function InvestmentPlanCard({ plan }: InvestmentPlanCardProps) {
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();
  const { user, updateUser } = useUser();
  const router = useRouter();

  const canAfford = user ? user.balance >= plan.principal : false;
  const buttonDisabled = isPending || !user || !canAfford;

  const handleInvest = () => {
    if (!user) {
        toast({
            title: "Authentication Required",
            description: "Please log in to invest.",
            variant: "destructive",
        });
        return;
    }
    if (!canAfford) {
        toast({
            title: "Insufficient Balance",
            description: "You do not have enough funds for this investment.",
            variant: "destructive",
        });
        return;
    }

    startTransition(async () => {
        const result = await investInPlan(user.email, plan.id, plan.principal, plan.name);
        if (result.success) {
            // Manually update user context balance after successful investment
            updateUser({ balance: user.balance - plan.principal });
            router.push('/investments/success');
        } else {
            toast({
                title: "Investment Failed",
                description: result.error,
                variant: "destructive",
            });
        }
    });
  };

  const getButtonText = () => {
      if (!user) return "Login to Invest";
      if (!canAfford) return "Insufficient Balance";
      return "Invest Now";
  }


  return (
    <Card className="flex flex-col overflow-hidden shadow-lg transition-transform hover:scale-105 duration-300">
      <CardHeader className="p-0 relative">
        <Image
          src={plan.image}
          alt={plan.name}
          width={400}
          height={200}
          className="w-full h-32 object-cover"
          data-ai-hint={plan.dataAiHint}
        />
        {plan.badge && (
          <Badge
            variant={plan.badge === "Best Value" ? "default" : "secondary"}
            className="absolute top-2 right-2 bg-accent text-accent-foreground"
          >
            {plan.badge}
          </Badge>
        )}
      </CardHeader>
      <CardContent className="p-4 flex-grow">
        <CardTitle className="font-headline text-xl mb-2">{plan.name}</CardTitle>
        <CardDescription className="flex items-center gap-2 text-sm">
          <BadgePercent className="h-4 w-4 text-primary" />
          Invest ₹{plan.principal.toLocaleString('en-IN')}
        </CardDescription>
        <CardDescription className="flex items-center gap-2 text-sm mt-1">
          <TrendingUp className="h-4 w-4 text-primary" />
          Get ₹{plan.returns.toLocaleString('en-IN')} in {plan.duration} days
        </CardDescription>
      </CardContent>
      <CardFooter className="p-4 pt-0">
        <Button className="w-full font-bold" onClick={handleInvest} disabled={buttonDisabled}>
          {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {getButtonText()}
        </Button>
      </CardFooter>
    </Card>
  );
}
