
import { type InvestmentPlan, type Transaction, type User } from "./types";

export const DUMMY_PLANS: InvestmentPlan[] = [
    { id: 'plan1', name: 'Starter Surge', principal: 100, returns: 150, duration: 10, badge: 'Popular', image: 'https://placehold.co/400x200.png', dataAiHint: 'city night' },
    { id: 'plan2', name: 'Momentum Builder', principal: 300, returns: 500, duration: 20, image: 'https://placehold.co/400x200.png', dataAiHint: 'mountain landscape' },
    { id: 'plan3', name: 'Quantum Leap', principal: 700, returns: 1200, duration: 30, badge: 'Best Value', image: 'https://placehold.co/400x200.png', dataAiHint: 'abstract curves' },
    { id: 'plan4', name: 'Stellar Growth', principal: 1000, returns: 1800, duration: 40, image: 'https://placehold.co/400x200.png', dataAiHint: 'modern architecture' },
    { id: 'plan5', name: 'Apex Predator', principal: 1500, returns: 3000, duration: 50, image: 'https://placehold.co/400x200.png', dataAiHint: 'ocean waves' },
];

// No dummy transactions for a clean start
export const DUMMY_TRANSACTIONS: Omit<Transaction, 'id'>[] = [];
