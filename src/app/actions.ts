"use server";

import { getInvestmentPlanRecommendation, type InvestmentPlanRecommendationInput } from "@/ai/flows/investment-plan-recommendation";

export async function getRecommendationAction(input: InvestmentPlanRecommendationInput) {
  try {
    const result = await getInvestmentPlanRecommendation(input);
    return { success: true, data: result };
  } catch (error) {
    console.error(error);
    return { success: false, error: "Failed to get recommendation." };
  }
}
