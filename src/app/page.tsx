
'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CircleDollarSign, Info, Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { useUser } from '@/context/UserContext';
import { db } from '@/lib/db';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { user, login } = useUser();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const foundUser = db.getUserByEmail(email);

      if (foundUser && foundUser.password === password) {
        login(foundUser);
        toast({ title: 'Login successful!' });
        
        if (email === process.env.NEXT_PUBLIC_ADMIN_EMAIL) {
          router.push('/admin');
        } else {
          router.push('/dashboard');
        }

      } else {
        throw new Error('Invalid email or password');
      }
    } catch (error: any) {
      console.error(error);
      toast({
        title: 'Login failed',
        description: error.message,
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    if (user) {
      if (user.email === process.env.NEXT_PUBLIC_ADMIN_EMAIL) {
          router.push('/admin');
      } else {
          router.push('/dashboard');
      }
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
          <CardTitle className="font-headline text-3xl font-bold">InvestFlow</CardTitle>
          <CardDescription>Welcome back! Please login to your account.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" placeholder="name@example.com" required value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
             <Alert variant="default" className="bg-accent/20 border-accent/30 text-accent-foreground">
                <Info className="h-4 w-4 text-accent-foreground" />
                <AlertDescription className="text-xs">
                    Use <strong className="font-mono">satoshi@gmx.com</strong> with pw <strong className="font-mono">password123</strong> to log in as a user.
                    <br/>
                    Use <strong className="font-mono">admin@investflow.com</strong> with pw <strong className="font-mono">admin123</strong> to log in as admin.
                </AlertDescription>
            </Alert>
            <Button type="submit" className="w-full font-bold" size="lg" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Login
            </Button>
          </form>
          <div className="mt-6 text-center text-sm">
            Don't have an account?{' '}
            <Link href="/signup" className="font-semibold text-primary underline-offset-4 hover:underline">
              Sign Up
            </Link>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
