
"use client"

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { type Transaction, type User as AppUser } from "@/lib/types";
import { format } from "date-fns";
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Landmark,
  Gift,
  CheckCircle2,
  XCircle,
  Clock,
  TrendingUp,
  Loader2,
  Trophy
} from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "../ui/tabs";
import { Button } from "../ui/button";
import { updateTransactionStatus } from "@/app/actions";
import { useToast } from "@/hooks/use-toast";
import { Separator } from "../ui/separator";
import { useAuth } from "@/hooks/use-auth";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";

type TransactionHistoryProps = {
  transactions: Transaction[];
  showFilters?: boolean;
  isAdminView?: boolean;
};

const transactionIcons: { [key: string]: React.ReactNode } = {
  deposit: <ArrowDownToLine className="h-5 w-5 text-green-500" />,
  withdraw: <ArrowUpFromLine className="h-5 w-5 text-red-500" />,
  investment: <Landmark className="h-5 w-5 text-blue-500" />,
  return: <TrendingUp className="h-5 w-5 text-indigo-500" />,
  bonus: <Gift className="h-5 w-5 text-yellow-500" />,
};

const statusInfo: { [key: string]: { icon: React.ReactNode; variant: string; className: string; }} = {
  success: {
    icon: <CheckCircle2 className="h-4 w-4" />,
    variant: "default",
    className: "bg-green-100 text-green-800",
  },
  pending: {
    icon: <Clock className="h-4 w-4" />,
    variant: "secondary",
    className: "bg-yellow-100 text-yellow-800",
  },
  failed: {
    icon: <XCircle className="h-4 w-4" />,
    variant: "destructive",
    className: "bg-red-100 text-red-800",
  },
  completed: {
    icon: <Trophy className="h-4 w-4" />,
    variant: "default",
    className: "bg-blue-100 text-blue-800"
  }
};

function ActionButtons({ txId }: { txId: string }) {
    const [loading, setLoading] = useState<"approve" | "reject" | null>(null);
    const { toast } = useToast();
    const { user } = useAuth();

    const handleAction = async (status: 'success' | 'failed') => {
        setLoading(status === 'success' ? 'approve' : 'reject');
        const result = await updateTransactionStatus(user, txId, status);
        if (result.success) {
            toast({ title: "Transaction updated" });
        } else {
            toast({ title: "Update failed", description: result.error, variant: "destructive" });
        }
        setLoading(null);
    }

    return (
        <div className="flex gap-2">
            <Button size="sm" variant="outline" className="text-green-600 border-green-600 hover:bg-green-50 hover:text-green-700" onClick={() => handleAction('success')} disabled={!!loading}>
                {loading === 'approve' ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Approve'}
            </Button>
            <Button size="sm" variant="outline" className="text-red-600 border-red-600 hover:bg-red-50 hover:text-red-700" onClick={() => handleAction('failed')} disabled={!!loading}>
                 {loading === 'reject' ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Reject'}
            </Button>
        </div>
    )
}

function AdminTransactionDetails({ tx }: { tx: Transaction }) {
    const [userName, setUserName] = useState<string>('Loading...');

    useEffect(() => {
        const fetchUserName = async () => {
            const userDocRef = doc(db, 'users', tx.uid);
            const userDoc = await getDoc(userDocRef);
            if (userDoc.exists()) {
                setUserName(userDoc.data().name || 'N/A');
            } else {
                setUserName('User not found');
            }
        };
        fetchUserName();
    }, [tx.uid]);

    return (
        <>
            <p className="font-medium capitalize">{tx.details}</p>
            <p className="text-sm text-muted-foreground">{`User: ${userName}`}</p>
            {tx.utr && <p className="text-sm text-muted-foreground">{`UTR: ${tx.utr}`}</p>}
        </>
    );
}

export default function TransactionHistory({ transactions, showFilters = false, isAdminView = false }: TransactionHistoryProps) {
    const [filter, setFilter] = useState("all");

    const filteredTransactions = transactions.filter(t => {
        if (filter === "all") return true;
        if (filter === "pending") return t.status === "pending";
        if (filter === "completed") return t.status === "success" || t.status === "failed" || t.status === "completed";
        return t.type === filter;
    });

  return (
    <Card>
      <CardHeader className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
            <CardTitle className="font-headline">{isAdminView ? "Pending Transactions" : "Recent Transactions"}</CardTitle>
            <CardDescription>{isAdminView ? "Approve or reject user transactions." : "An overview of your recent financial activity."}</CardDescription>
        </div>
        {showFilters && (
            <Tabs value={filter} onValueChange={setFilter}>
                <TabsList className="grid grid-cols-3 sm:grid-cols-6 h-auto w-full sm:w-auto">
                    <TabsTrigger value="all">All</TabsTrigger>
                    <TabsTrigger value="deposit">Deposits</TabsTrigger>
                    <TabsTrigger value="withdraw">Withdrawals</TabsTrigger>
                    <TabsTrigger value="investment">Investments</TabsTrigger>
                    <TabsTrigger value="return">Returns</TabsTrigger>
                    <TabsTrigger value="pending">Pending</TabsTrigger>
                </TabsList>
            </Tabs>
        )}
      </CardHeader>
      <CardContent>
        {/* Mobile View */}
        <div className="md:hidden space-y-4">
          {filteredTransactions.length === 0 ? (
             <div className="text-center p-8 text-muted-foreground">No transactions found.</div>
          ) : (
            filteredTransactions.map((tx) => (
              <div key={tx.id} className="p-4 rounded-lg border bg-muted/20 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex justify-center items-center h-10 w-10 rounded-full bg-muted">
                      {transactionIcons[tx.type]}
                    </div>
                    <div>
                      {isAdminView ? <AdminTransactionDetails tx={tx} /> : <p className="font-medium capitalize">{tx.details}</p>}
                      <p className="text-sm text-muted-foreground">{format(tx.date.toDate(), "PPp")}</p>
                    </div>
                  </div>
                   <p className={`font-semibold text-lg ${tx.type === 'withdraw' || tx.type === 'investment' ? 'text-red-600' : 'text-green-600'}`}>
                    {tx.type === 'withdraw' || tx.type === 'investment' ? '-' : '+'}₹{tx.amount.toLocaleString("en-IN", {maximumFractionDigits: 2})}
                   </p>
                </div>
                {isAdminView && tx.status === 'pending' && (
                  <>
                    <Separator />
                    <ActionButtons txId={tx.id} />
                  </>
                )}
                 <div className="flex justify-end">
                    <Badge variant={statusInfo[tx.status]?.variant as any} className={`${statusInfo[tx.status]?.className} hover:${statusInfo[tx.status]?.className} gap-1`}>
                      {statusInfo[tx.status]?.icon}
                      <span className="capitalize">{tx.status}</span>
                    </Badge>
                 </div>
              </div>
            ))
          )}
        </div>


        {/* Desktop View */}
        <div className="hidden md:block">
            <Table>
                <TableHeader>
                    <TableRow>
                    <TableHead className="w-[80px]">Type</TableHead>
                    <TableHead>Details</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                    <TableHead className="text-center">Status</TableHead>
                    <TableHead className="text-right">Date</TableHead>
                    {isAdminView && <TableHead className="text-center">Actions</TableHead>}
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {filteredTransactions.length === 0 && (
                        <TableRow>
                            <TableCell colSpan={isAdminView ? 6 : 5} className="text-center h-24">No transactions found.</TableCell>
                        </TableRow>
                    )}
                    {filteredTransactions.map((tx) => (
                    <TableRow key={tx.id}>
                        <TableCell>
                        <div className="flex justify-center items-center h-10 w-10 rounded-full bg-muted">
                            {transactionIcons[tx.type]}
                        </div>
                        </TableCell>
                        <TableCell>
                          {isAdminView ? <AdminTransactionDetails tx={tx} /> :
                            <>
                                <p className="font-medium capitalize">{tx.details}</p>
                                {tx.utr && <p className="text-sm text-muted-foreground">{`UTR: ${tx.utr}`}</p>}
                                {tx.planName && <p className="text-sm text-muted-foreground">{`Plan: ${tx.planName}`}</p>}
                            </>
                          }
                        </TableCell>
                        <TableCell className={`text-right font-semibold ${tx.type === 'withdraw' || tx.type === 'investment' ? 'text-red-600' : 'text-green-600'}`}>
                            {tx.type === 'withdraw' || tx.type === 'investment' ? '-' : '+'}₹{tx.amount.toLocaleString("en-IN", {maximumFractionDigits: 2})}
                        </TableCell>
                        <TableCell className="text-center">
                        <Badge variant={statusInfo[tx.status]?.variant as any} className={`${statusInfo[tx.status]?.className} hover:${statusInfo[tx.status]?.className} gap-1`}>
                            {statusInfo[tx.status]?.icon}
                            <span className="capitalize">{tx.status}</span>
                        </Badge>
                        </TableCell>
                        <TableCell className="text-right text-muted-foreground">
                            {format(tx.date.toDate(), "PP")}
                        </TableCell>
                        {isAdminView && tx.status === 'pending' && (
                            <TableCell className="text-center">
                                <ActionButtons txId={tx.id} />
                            </TableCell>
                        )}
                        {isAdminView && tx.status !== 'pending' && (
                            <TableCell className="text-center text-muted-foreground text-xs">
                                -
                            </TableCell>
                        )}
                    </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
      </CardContent>
    </Card>
  );
}
