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
  type: 'deposit' | 'withdraw' | 'investment' | 'return' | 'bonus';
  status: 'pending' | 'success' | 'failed';
  amount: number;
  date: Date;
  details: string;
}

export interface User {
  uid: string;
  name: string;
  email: string;
  balance: number;
  loginStreak: number;
  avatarUrl?: string;
}
