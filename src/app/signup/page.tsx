
'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CircleDollarSign, Gift, Loader2 } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useEffect, useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { useUser } from '@/context/UserContext';
import { db } from '@/lib/db';
import { type User } from '@/lib/types';


export default function SignupPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { user, login } = useUser();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      // Security Check: Prevent duplicate email signups
      const existingUser = db.getUserByEmail(email);
      if (existingUser) {
        throw new Error('An account with this email already exists.');
      }

      // Create new user with a one-time sign-up bonus
      const newUser: Omit<User, 'uid'> = {
          name: name,
          email: email,
          password: password, // In a real app, this should be hashed
          balance: 50, // Grant one-time sign-up bonus
          loginStreak: 1,
          lastLoginBonus: new Date(),
          avatarUrl: '',
      };
      
      const createdUser = db.addUser(newUser);

      // Add a transaction record for the one-time bonus
      db.addTransaction({
        uid: createdUser.uid,
        amount: 50,
        type: 'bonus',
        status: 'success',
        date: new Date(),
        details: 'Sign-up bonus'
      });

      login(createdUser);

      toast({
        title: 'Account Created!',
        description: "We've added ₹50 to your account as a bonus.",
      });

      router.push('/dashboard'); 

    } catch (error: any) {
      console.error(error);
      toast({
        title: 'Signup failed',
        description: error.message,
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    if (user) {
      router.push('/dashboard');
    }
  }, [user, router]);

  if (user) {
    return <div className="flex h-screen items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
            <CircleDollarSign className="h-8 w-8 text-primary" />
          </div>
          <CardTitle className="font-headline text-3xl font-bold">Create an Account</CardTitle>
          <CardDescription>Join InvestFlow and start your investment journey.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSignup} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input id="name" type="text" placeholder="John Doe" required value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" placeholder="name@example.com" required value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
            <Alert className="bg-accent/50 border-accent/50">
                <Gift className="h-4 w-4 text-accent-foreground" />
                <AlertTitle className="font-bold text-accent-foreground">Sign-up Bonus!</AlertTitle>
                <AlertDescription className="text-accent-foreground/80">
                    Get a ₹50 bonus automatically added to your balance upon signing up.
                </AlertDescription>
            </Alert>
            <Button type="submit" className="w-full font-bold" size="lg" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Create Account
            </Button>
          </form>
          <div className="mt-6 text-center text-sm">
            Already have an account?{' '}
            <Link href="/" className="font-semibold text-primary underline-offset-4 hover:underline">
              Login
            </Link>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
