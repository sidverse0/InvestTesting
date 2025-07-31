
import { type InvestmentPlan, type Transaction, type User } from "./types";

export const DUMMY_USER: User = {
    uid: 'user-12345',
    name: 'Satoshi Nakamoto',
    email: 'satoshi@gmx.com',
    password: 'password123',
    balance: 50000,
    loginStreak: 12,
    avatarUrl: 'https://placehold.co/100x100.png',
};

export const DUMMY_PLANS: InvestmentPlan[] = [
    { id: 'plan1', name: 'Starter Plan', principal: 100, returns: 410, duration: 30, badge: 'Popular', image: 'https://placehold.co/400x200.png', dataAiHint: 'city night' },
    { id: 'plan2', name: 'Growth Plan', principal: 200, returns: 680, duration: 40, image: 'https://placehold.co/400x200.png', dataAiHint: 'mountain landscape' },
    { id: 'plan3', name: 'Pro Plan', principal: 400, returns: 890, duration: 45, badge: 'Best Value', image: 'https://placehold.co/400x200.png', dataAiHint: 'abstract curves' },
    { id: 'plan4', name: 'Expert Plan', principal: 600, returns: 1080, duration: 50, image: 'https://placehold.co/400x200.png', dataAiHint: 'modern architecture' },
    { id: 'plan5', name: 'Whale Plan', principal: 1000, returns: 1550, duration: 60, image: 'https://placehold.co/400x200.png', dataAiHint: 'ocean waves' },
];

export const DUMMY_TRANSACTIONS: Omit<Transaction, 'id'>[] = [
    { uid: 'user-123', type: 'deposit', status: 'success', amount: 10000, date: new Date('2023-10-26'), details: 'UTR: 329948572981' },
    { uid: 'user-123', type: 'investment', status: 'success', amount: 5000, date: new Date('2023-10-25'), details: 'Invested in Pro Plan' },
    { uid: 'user-123', type: 'withdraw', status: 'pending', amount: 1000, date: new Date('2023-10-24'), details: 'To SBI Account' },
    { uid: 'user-123', type: 'bonus', status: 'success', amount: 50, date: new Date('2023-10-23'), details: 'Sign-up bonus' },
    { uid: 'user-123', type: 'return', status: 'success', amount: 410, date: new Date('2023-10-22'), details: 'From Starter Plan' },
    { uid: 'user-123', type: 'deposit', status: 'failed', amount: 2000, date: new Date('2023-10-21'), details: 'UTR: 329948572123' },
];
