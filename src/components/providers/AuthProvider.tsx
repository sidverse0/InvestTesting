
"use client";

import React, { createContext, useState, useEffect, ReactNode } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import { auth, db } from '@/lib/firebase';
import { doc, getDoc, setDoc, updateDoc, Timestamp, collection, writeBatch, query, where, getDocs, addDoc } from 'firebase/firestore';
import { type User as AppUser, type Transaction } from '@/lib/types';
import { Loader2 } from 'lucide-react';
import { DUMMY_PLANS } from '@/lib/constants';

export interface AuthContextType {
  user: User | null;
  appUser: AppUser | null;
  loading: boolean;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

async function processDailyTasks(user: User, appUser: AppUser): Promise<AppUser> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const lastBonusDate = appUser.lastLoginBonus?.toDate();
    if (lastBonusDate) {
        lastBonusDate.setHours(0, 0, 0, 0);
    }
    
    let updatedAppUser = { ...appUser };
    const batch = writeBatch(db);
    const userRef = doc(db, 'users', user.uid);

    let needsBatchCommit = false;

    // --- Daily Login Bonus ---
    if (!lastBonusDate || lastBonusDate.getTime() < today.getTime()) {
        const newBalance = (appUser.balance || 0) + 50;
        const loginStreak = (appUser.loginStreak || 0) + 1;
        
        batch.update(userRef, { 
            balance: newBalance,
            lastLoginBonus: Timestamp.now(),
            loginStreak: loginStreak,
        });

        const bonusTransactionRef = doc(collection(db, "transactions"));
        batch.set(bonusTransactionRef, {
            uid: user.uid,
            amount: 50,
            type: 'bonus',
            status: 'success',
            date: Timestamp.now(),
            details: `Daily Login Bonus (Streak: ${loginStreak})`
        });
        
        updatedAppUser = { ...updatedAppUser, balance: newBalance, loginStreak, lastLoginBonus: Timestamp.now() };
        needsBatchCommit = true;
    }

    // --- Daily Investment Returns & Completion ---
    const investmentsQuery = query(
        collection(db, 'transactions'),
        where('uid', '==', user.uid),
        where('type', '==', 'investment'),
        where('status', '==', 'success') // 'success' means active investment
    );

    const querySnapshot = await getDocs(investmentsQuery);
    let totalDailyReturn = 0;

    for (const investmentDoc of querySnapshot.docs) {
        const investment = { id: investmentDoc.id, ...investmentDoc.data() } as Transaction;
        const plan = DUMMY_PLANS.find(p => p.id === investment.planId);
        if (!plan) continue;

        const investmentDate = investment.date.toDate();
        const now = new Date();
        
        // Mark as completed if duration is over
        const endDate = new Date(investmentDate.getTime() + plan.duration * 24 * 60 * 60 * 1000);
        if (now >= endDate) {
             if (investment.status !== 'completed') {
                batch.update(investmentDoc.ref, { status: 'completed' });
                needsBatchCommit = true;
             }
             continue; // No more returns for this one
        }

        // Process daily returns for active, non-completed investments
        const lastReturnDate = investment.lastReturnDate?.toDate();
        if(lastReturnDate) {
            lastReturnDate.setHours(0,0,0,0);
        }
        
        if (!lastReturnDate || lastReturnDate.getTime() < today.getTime()) {
            const dailyReturn = (plan.returns - plan.principal) / plan.duration;
            totalDailyReturn += dailyReturn;
            batch.update(investmentDoc.ref, { lastReturnDate: Timestamp.now() });

            // Create a return transaction
            const returnTransactionRef = doc(collection(db, "transactions"));
            batch.set(returnTransactionRef, {
                uid: user.uid,
                amount: dailyReturn,
                type: 'return',
                status: 'success',
                date: Timestamp.now(),
                details: `Daily return from ${plan.name}`
            });
            needsBatchCommit = true;
        }
    }

    if (totalDailyReturn > 0) {
        // Update balance in one go for all daily returns
        const tempUserDoc = await getDoc(userRef); // get latest balance before update
        const currentBalance = tempUserDoc.data()?.balance || updatedAppUser.balance;
        const newBalance = currentBalance + totalDailyReturn;
        batch.update(userRef, { balance: newBalance });
        updatedAppUser = { ...updatedAppUser, balance: newBalance };
        needsBatchCommit = true;
    }

    if (needsBatchCommit) {
        await batch.commit();
    }

    // Refetch user data to get the most up-to-date state after batch commit
    const finalUserSnap = await getDoc(userRef);
    return finalUserSnap.data() as AppUser;
}


export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [appUser, setAppUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setLoading(true);
      if (user) {
        setUser(user);
        const userRef = doc(db, 'users', user.uid);
        const userSnap = await getDoc(userRef);
        
        if (userSnap.exists()) {
          const fetchedAppUser = userSnap.data() as AppUser;
          // IMPORTANT: Process logins and returns, then set the state
          const updatedAppUser = await processDailyTasks(user, fetchedAppUser);
          setAppUser(updatedAppUser);

        } else {
             const newUser: AppUser = {
                uid: user.uid,
                name: user.displayName || 'New User',
                email: user.email!,
                balance: 50, // Sign-up bonus
                loginStreak: 1,
                lastLoginBonus: Timestamp.now(),
            };
            await setDoc(userRef, newUser);
            
            // Add bonus transaction for new users
            await addDoc(collection(db, 'transactions'), {
              uid: user.uid,
              amount: 50,
              type: 'bonus',
              status: 'success',
              date: Timestamp.now(),
              details: 'Sign-up bonus'
            });
            setAppUser(newUser); // Set app user after creation and bonus
        }
      } else {
        setUser(null);
        setAppUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const value = { user, appUser, loading };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
