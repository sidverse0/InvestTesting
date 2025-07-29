'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CircleDollarSign, Gift } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export default function SignupPage() {
  const router = useRouter();

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real app, you'd handle Firebase user creation here.
    // After successful signup, redirect to login.
    router.push('/');
  };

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
              <Input id="name" type="text" placeholder="John Doe" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" placeholder="name@example.com" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" required />
            </div>
            <Alert className="bg-accent/50 border-accent/50">
                <Gift className="h-4 w-4 text-accent-foreground" />
                <AlertTitle className="font-bold text-accent-foreground">Sign-up Bonus!</AlertTitle>
                <AlertDescription className="text-accent-foreground/80">
                    Get a ₹50 bonus automatically added to your balance upon signing up.
                </AlertDescription>
            </Alert>
            <Button type="submit" className="w-full font-bold" size="lg">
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
