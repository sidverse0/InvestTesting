import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { type InvestmentPlan } from "@/lib/types";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, BadgePercent } from "lucide-react";

type InvestmentPlanCardProps = {
  plan: InvestmentPlan;
};

export default function InvestmentPlanCard({ plan }: InvestmentPlanCardProps) {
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
          Invest ₹{plan.principal}
        </CardDescription>
        <CardDescription className="flex items-center gap-2 text-sm mt-1">
          <TrendingUp className="h-4 w-4 text-primary" />
          Get ₹{plan.returns} in {plan.duration} days
        </CardDescription>
      </CardContent>
      <CardFooter className="p-4 pt-0">
        <Button className="w-full font-bold">Invest Now</Button>
      </CardFooter>
    </Card>
  );
}
