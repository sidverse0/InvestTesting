
import { DUMMY_PLANS, DUMMY_TRANSACTIONS, DUMMY_USER } from './constants';
import { type InvestmentPlan, type Transaction, type User } from './types';

// This is a simple in-memory database for demonstration purposes.
// In a real application, you would use a persistent database like PostgreSQL, MongoDB, or Firestore.

interface Database {
  users: User[];
  transactions: Transaction[];
  plans: InvestmentPlan[];
}

// Add an admin user to the database initialization.
const ADMIN_USER: User = {
    uid: 'admin-user-001',
    name: 'Admin',
    email: 'admin@investflow.com',
    password: 'admin123',
    balance: 0,
    loginStreak: 1,
};

class InMemoryDB {
  private db: Database;
  private static instance: InMemoryDB;

  private constructor() {
    this.db = {
      users: [],
      transactions: [],
      plans: [...DUMMY_PLANS],
    };
    // Initialize with a dummy user and an admin user for easy testing
    this.db.users.push(DUMMY_USER);
    this.db.users.push(ADMIN_USER);
    // Initialize with some transactions for the dummy user
    this.db.transactions.push(...DUMMY_TRANSACTIONS.map((tx, index) => ({
      ...tx,
      uid: DUMMY_USER.uid,
      id: `tx-${index + 1}`
    })));
  }

  public static getInstance(): InMemoryDB {
    if (!InMemoryDB.instance) {
      InMemoryDB.instance = new InMemoryDB();
    }
    return InMemoryDB.instance;
  }

  // --- User Methods ---
  getUsers(): User[] {
    return this.db.users;
  }

  getUserById(uid: string): User | undefined {
    return this.db.users.find(u => u.uid === uid);
  }

  getUserByEmail(email: string): User | undefined {
    return this.db.users.find(u => u.email === email);
  }

  addUser(user: Omit<User, 'uid'>): User {
    const newUser: User = {
      ...user,
      uid: `user-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    };
    this.db.users.push(newUser);
    return newUser;
  }

  updateUser(uid: string, updates: Partial<User>): User | undefined {
    const userIndex = this.db.users.findIndex(u => u.uid === uid);
    if (userIndex > -1) {
      this.db.users[userIndex] = { ...this.db.users[userIndex], ...updates };
      return this.db.users[userIndex];
    }
    return undefined;
  }

  // --- Transaction Methods ---
  getTransactions(): Transaction[] {
    return this.db.transactions;
  }

  getTransactionById(id: string): Transaction | undefined {
      return this.db.transactions.find(tx => tx.id === id);
  }

  updateTransaction(id: string, updates: Partial<Transaction>): Transaction | undefined {
    const txIndex = this.db.transactions.findIndex(tx => tx.id === id);
    if (txIndex > -1) {
        this.db.transactions[txIndex] = { ...this.db.transactions[txIndex], ...updates };
        return this.db.transactions[txIndex];
    }
    return undefined;
  }

  getTransactionsByUserId(uid: string): Transaction[] {
    return this.db.transactions.filter(t => t.uid === uid);
  }

  addTransaction(tx: Omit<Transaction, 'id'>): Transaction {
    const newTransaction: Transaction = {
      ...tx,
      id: `tx-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    };
    this.db.transactions.push(newTransaction);
    return newTransaction;
  }
  
  // --- Plan Methods ---
  getPlans(): InvestmentPlan[] {
      return this.db.plans;
  }
}

export const db = InMemoryDB.getInstance();
