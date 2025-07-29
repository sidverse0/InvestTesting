
import { Timestamp } from "firebase/firestore";

export interface InvestmentPlan {
  id: string;
  name: string;
  principal: number;
  returns: number;
  duration: number; // in days
  badge?: 'Best Value' | 'Popular';
  image: string;
  dataAiHint: string;
}

export interface Transaction {
  id: string;
  uid: string;
  utr?: string;
  type: 'deposit' | 'withdraw' | 'investment' | 'return' | 'bonus';
  status: 'pending' | 'success' | 'failed' | 'completed';
  amount: number;
  date: Timestamp;
  details: string;
  bankName?: string;
  upiId?: string;
  accountHolderName?: string;
  planId?: string;
  planName?: string;
  lastReturnDate?: Timestamp;
}

export interface User {
  uid: string;
  name: string;
  email: string;
  balance: number;
  loginStreak: number;
  avatarUrl?: string;
  lastLoginBonus?: Timestamp;
}
