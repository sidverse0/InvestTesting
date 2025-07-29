'use server';
/**
 * @fileOverview Provides investment plan recommendations based on user investment history and risk profile.
 *
 * - getInvestmentPlanRecommendation - A function that returns a personalized investment plan recommendation.
 * - InvestmentPlanRecommendationInput - The input type for the getInvestmentPlanRecommendation function.
 * - InvestmentPlanRecommendationOutput - The return type for the getInvestmentPlanRecommendation function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const InvestmentPlanRecommendationInputSchema = z.object({
  investmentFrequency: z.string().describe('How often the user invests (e.g., daily, weekly, monthly).'),
  investmentAmount: z.number().describe('The average amount the user invests.'),
  portfolioDiversification: z.string().describe('How diversified the user’s investment portfolio is (e.g., very diversified, somewhat diversified, not diversified).'),
  riskProfile: z.string().describe('The user’s risk tolerance (e.g., low, medium, high).'),
});
export type InvestmentPlanRecommendationInput = z.infer<typeof InvestmentPlanRecommendationInputSchema>;

const InvestmentPlanRecommendationOutputSchema = z.object({
  recommendedPlan: z.string().describe('The name of the recommended investment plan.'),
  reason: z.string().describe('The reason for recommending this plan based on the user’s input.'),
});
export type InvestmentPlanRecommendationOutput = z.infer<typeof InvestmentPlanRecommendationOutputSchema>;

export async function getInvestmentPlanRecommendation(input: InvestmentPlanRecommendationInput): Promise<InvestmentPlanRecommendationOutput> {
  return investmentPlanRecommendationFlow(input);
}

const prompt = ai.definePrompt({
  name: 'investmentPlanRecommendationPrompt',
  input: {schema: InvestmentPlanRecommendationInputSchema},
  output: {schema: InvestmentPlanRecommendationOutputSchema},
  prompt: `You are an investment advisor. Based on the user's investment history and risk profile, recommend an investment plan.

Here is the user's investment information:
Investment Frequency: {{{investmentFrequency}}}
Investment Amount: {{{investmentAmount}}}
Portfolio Diversification: {{{portfolioDiversification}}}
Risk Profile: {{{riskProfile}}}

Consider investment plans with the following names: Conservative, Moderate, Aggressive.

Explain why you are recommending this plan to the user. Output the plan name and reason in the format specified in the output schema.`,
});

const investmentPlanRecommendationFlow = ai.defineFlow(
  {
    name: 'investmentPlanRecommendationFlow',
    inputSchema: InvestmentPlanRecommendationInputSchema,
    outputSchema: InvestmentPlanRecommendationOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
