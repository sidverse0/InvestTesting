"use client";

import { useState, useTransition } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { getRecommendationAction } from "@/app/actions";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { type InvestmentPlanRecommendationOutput } from "@/ai/flows/investment-plan-recommendation";
import { Loader2, Sparkles, Wand2 } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "../ui/alert";

const formSchema = z.object({
  investmentFrequency: z.string({ required_error: "Please select a frequency." }),
  investmentAmount: z.coerce.number().min(100, "Minimum investment amount is 100."),
  portfolioDiversification: z.string({ required_error: "Please select a diversification level." }),
  riskProfile: z.string({ required_error: "Please select your risk profile." }),
});

type InvestmentAdvisorFormValues = z.infer<typeof formSchema>;

export default function InvestmentAdvisor({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [recommendation, setRecommendation] = useState<InvestmentPlanRecommendationOutput | null>(null);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<InvestmentAdvisorFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      investmentAmount: 500,
    },
  });

  const onSubmit = (values: InvestmentAdvisorFormValues) => {
    setError(null);
    setRecommendation(null);
    startTransition(async () => {
      const result = await getRecommendationAction(values);
      if (result.success && result.data) {
        setRecommendation(result.data);
      } else {
        setError(result.error ?? "An unknown error occurred.");
      }
    });
  };

  const resetForm = () => {
    form.reset();
    setRecommendation(null);
    setError(null);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="font-headline flex items-center gap-2"><Wand2 className="text-primary"/> AI Investment Advisor</DialogTitle>
          <DialogDescription>
            Answer a few questions to get a personalized investment plan recommendation.
          </DialogDescription>
        </DialogHeader>
        
        {!recommendation && (
            <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="investmentFrequency"
                render={({ field }) => (
                  <FormItem className="space-y-2">
                    <FormLabel>How often do you invest?</FormLabel>
                    <FormControl>
                      <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex gap-4">
                        <FormItem className="flex items-center space-x-2"><FormControl><RadioGroupItem value="weekly" /></FormControl><FormLabel className="font-normal">Weekly</FormLabel></FormItem>
                        <FormItem className="flex items-center space-x-2"><FormControl><RadioGroupItem value="monthly" /></FormControl><FormLabel className="font-normal">Monthly</FormLabel></FormItem>
                        <FormItem className="flex items-center space-x-2"><FormControl><RadioGroupItem value="quarterly" /></FormControl><FormLabel className="font-normal">Quarterly</FormLabel></FormItem>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="investmentAmount"
                render={({ field }) => (
                  <FormItem><FormLabel>Average investment amount (₹)</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="riskProfile"
                render={({ field }) => (
                    <FormItem className="space-y-2">
                      <FormLabel>What is your risk tolerance?</FormLabel>
                      <FormControl>
                        <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex gap-4">
                          <FormItem className="flex items-center space-x-2"><FormControl><RadioGroupItem value="low" /></FormControl><FormLabel className="font-normal">Low</FormLabel></FormItem>
                          <FormItem className="flex items-center space-x-2"><FormControl><RadioGroupItem value="medium" /></FormControl><FormLabel className="font-normal">Medium</FormLabel></FormItem>
                          <FormItem className="flex items-center space-x-2"><FormControl><RadioGroupItem value="high" /></FormControl><FormLabel className="font-normal">High</FormLabel></FormItem>
                        </RadioGroup>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
              />
                <FormField
                control={form.control}
                name="portfolioDiversification"
                render={({ field }) => (
                    <FormItem className="space-y-2">
                      <FormLabel>How diversified is your portfolio?</FormLabel>
                      <FormControl>
                        <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex flex-wrap gap-4">
                          <FormItem className="flex items-center space-x-2"><FormControl><RadioGroupItem value="not diversified" /></FormControl><FormLabel className="font-normal">Not diversified</FormLabel></FormItem>
                          <FormItem className="flex items-center space-x-2"><FormControl><RadioGroupItem value="somewhat diversified" /></FormControl><FormLabel className="font-normal">Somewhat</FormLabel></FormItem>
                          <FormItem className="flex items-center space-x-2"><FormControl><RadioGroupItem value="very diversified" /></FormControl><FormLabel className="font-normal">Very diversified</FormLabel></FormItem>
                        </RadioGroup>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
              />
              
              <Button type="submit" className="w-full" disabled={isPending}>
                {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                Get Recommendation
              </Button>
            </form>
          </Form>
        )}

        {isPending && !recommendation && (
            <div className="text-center p-8 space-y-2">
                <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary"/>
                <p className="text-muted-foreground">Our AI is analyzing your profile...</p>
            </div>
        )}
        
        {recommendation && (
            <div className="space-y-4">
                <Alert variant="default" className="bg-primary/10 border-primary/20">
                    <Sparkles className="h-4 w-4 text-primary" />
                    <AlertTitle className="text-primary font-headline">Here is your recommendation!</AlertTitle>
                    <AlertDescription className="text-primary/80">
                        <p className="font-bold text-lg mt-2">Plan: {recommendation.recommendedPlan}</p>
                        <p className="mt-2">{recommendation.reason}</p>
                    </AlertDescription>
                </Alert>
                <Button onClick={resetForm} className="w-full" variant="outline">
                    Start Over
                </Button>
            </div>
        )}

        {error && (
            <Alert variant="destructive">
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
            </Alert>
        )}

      </DialogContent>
    </Dialog>
  );
}
