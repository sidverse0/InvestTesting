
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/context/UserContext';
import { db } from '@/lib/db';
import { type Transaction, type User as AppUser } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { handleTransaction, processDailyReturns } from '../actions';
import { useToast } from '@/hooks/use-toast';
import { Loader2, User, Users, Check, X, Clock } from 'lucide-react';
import AppLayout from '@/components/AppLayout';

export default function AdminPage() {
    const { user: adminUser, loading: userLoading, logout } = useUser();
    const router = useRouter();
    const { toast } = useToast();
    const [isProcessing, setIsProcessing] = useState(false);

    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [users, setUsers] = useState<AppUser[]>([]);

    useEffect(() => {
        if (!userLoading && (!adminUser || adminUser.email !== process.env.NEXT_PUBLIC_ADMIN_EMAIL)) {
            router.push('/');
        } else if (adminUser) {
            // Fetch data on client side to ensure it's up-to-date after actions
            setTransactions(db.getTransactions());
            setUsers(db.getUsers());
        }
    }, [adminUser, userLoading, router]);

    const handleAction = async (transactionId: string, newStatus: 'success' | 'failed') => {
        setIsProcessing(true);
        try {
            await handleTransaction(transactionId, newStatus);
            toast({
                title: 'Success',
                description: `Transaction has been marked as ${newStatus}.`,
            });
            // Re-fetch data
            setTransactions(db.getTransactions());
        } catch (error: any) {
            toast({
                title: 'Error',
                description: error.message,
                variant: 'destructive',
            });
        } finally {
            setIsProcessing(false);
        }
    };
    
    const handleDailyReturns = async () => {
         setIsProcessing(true);
         try {
             await processDailyReturns();
             toast({
                title: 'Success',
                description: `Daily returns processed.`,
            });
             setTransactions(db.getTransactions());
             setUsers(db.getUsers());
         } catch(error: any) {
             toast({
                title: 'Error',
                description: "Failed to process daily returns.",
                variant: 'destructive',
            });
         } finally {
            setIsProcessing(false);
         }
    }

    if (userLoading || !adminUser || adminUser.email !== process.env.NEXT_PUBLIC_ADMIN_EMAIL) {
        return <div className="flex h-screen items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;
    }

    const pendingTransactions = transactions.filter(tx => tx.status === 'pending');
    const recentTransactions = transactions
        .filter(tx => tx.status !== 'pending')
        .sort((a, b) => b.date.getTime() - a.date.getTime())
        .slice(0, 5);

    const getUserForTx = (uid: string) => users.find(u => u.uid === uid);
    
    const stats = {
        totalUsers: users.length,
        totalTransactions: transactions.length,
        pendingRequests: pendingTransactions.length,
        totalInvested: transactions.filter(tx => tx.type === 'investment').reduce((sum, tx) => sum + tx.amount, 0),
    };

    return (
      <AppLayout>
        <div className="flex-1 space-y-8 p-4 sm:p-8 pt-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight font-headline">Admin Dashboard</h1>
                    <p className="text-muted-foreground">Manage users and transactions.</p>
                </div>
                 <div className="flex items-center gap-4">
                    <Button onClick={handleDailyReturns} disabled={isProcessing}>
                        {isProcessing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                        Process Daily Returns
                    </Button>
                    <Button onClick={logout} variant="outline">Logout</Button>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.totalUsers}</div>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Pending Requests</CardTitle>
                        <Clock className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.pendingRequests}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Transactions</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.totalTransactions}</div>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Invested</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">₹{stats.totalInvested.toLocaleString('en-IN')}</div>
                    </CardContent>
                </Card>
            </div>


            {/* Pending Transactions Table */}
            <Card>
                <CardHeader>
                    <CardTitle>Pending Requests</CardTitle>
                    <CardDescription>Approve or reject deposit and withdrawal requests.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>User</TableHead>
                                <TableHead>Type</TableHead>
                                <TableHead>Amount</TableHead>
                                <TableHead>Details</TableHead>
                                <TableHead>Date</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {pendingTransactions.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-center">No pending requests.</TableCell>
                                </TableRow>
                            ) : (
                                pendingTransactions.map(tx => {
                                    const user = getUserForTx(tx.uid);
                                    return (
                                        <TableRow key={tx.id}>
                                            <TableCell>
                                                <div>{user?.name}</div>
                                                <div className="text-xs text-muted-foreground">{user?.email}</div>
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant={tx.type === 'deposit' ? 'secondary' : 'destructive'}>
                                                    {tx.type}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>₹{tx.amount.toLocaleString('en-IN')}</TableCell>
                                            <TableCell>{tx.utr || tx.details}</TableCell>
                                            <TableCell>{format(new Date(tx.date), 'PPp')}</TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex gap-2 justify-end">
                                                    <Button size="icon" variant="outline" className="text-green-500" onClick={() => handleAction(tx.id, 'success')} disabled={isProcessing}>
                                                        <Check className="h-4 w-4" />
                                                    </Button>
                                                    <Button size="icon" variant="outline" className="text-red-500" onClick={() => handleAction(tx.id, 'failed')} disabled={isProcessing}>
                                                        <X className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
      </AppLayout>
    );
}
