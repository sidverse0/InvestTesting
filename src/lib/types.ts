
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
  date: Date;
  details: string;
  bankName?: string;
  upiId?: string;
  accountHolderName?: string;
  planId?: string;
  planName?: string;
  lastReturnDate?: Date;
}

export interface User {
  uid: string;
  name: string;
  email: string;
  password?: string; // Should be hashed in a real app
  balance: number;
  loginStreak: number;
  avatarUrl?: string;
  lastLoginBonus?: Date;
}
