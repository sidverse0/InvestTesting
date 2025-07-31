
"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { type Transaction } from "@/lib/types";
import { format } from "date-fns";
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Gift,
  CheckCircle2,
  XCircle,
  Clock,
  TrendingUp,
  Trophy
} from "lucide-react";

type TransactionHistoryProps = {
  transactions: Transaction[];
};

const transactionIcons: { [key: string]: React.ReactNode } = {
  deposit: <ArrowDownToLine className="h-5 w-5" />,
  withdraw: <ArrowUpFromLine className="h-5 w-5" />,
  investment: <ArrowUpFromLine className="h-5 w-5" />,
  return: <TrendingUp className="h-5 w-5" />,
  bonus: <Gift className="h-5 w-5" />,
};

const statusInfo: { [key: string]: { icon: React.ReactNode; className: string; }} = {
  success: {
    icon: <CheckCircle2 className="h-3 w-3" />,
    className: "text-green-600",
  },
  pending: {
    icon: <Clock className="h-3 w-3" />,
    className: "text-yellow-600",
  },
  failed: {
    icon: <XCircle className="h-3 w-3" />,
    className: "text-red-600",
  },
  completed: {
    icon: <Trophy className="h-3 w-3" />,
    className: "text-blue-600"
  }
};

function TransactionDetails({ tx }: { tx: Transaction }) {
    const mainDetail = tx.type === 'deposit' 
        ? `Deposit via UPI`
        : tx.details;
    
    return (
        <>
            <p className="font-semibold capitalize">{mainDetail}</p>
            {tx.utr && <p className="text-sm text-muted-foreground">{`UTR: ${tx.utr}`}</p>}
            {tx.planName && <p className="text-sm text-muted-foreground">{`Plan: ${tx.planName}`}</p>}
        </>
    );
}

export default function TransactionHistory({ transactions }: TransactionHistoryProps) {
    const sortedTransactions = transactions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    const isDebit = (type: string) => ['withdraw', 'investment'].includes(type);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline">Recent Transactions</CardTitle>
        <CardDescription>An overview of your recent financial activity.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {sortedTransactions.length === 0 ? (
             <div className="text-center p-8 text-muted-foreground border-2 border-dashed rounded-lg">No transactions found.</div>
          ) : (
            sortedTransactions.map((tx) => (
              <div key={tx.id} className="flex items-center p-3 rounded-lg hover:bg-muted/50 transition-colors">
                <div className={`flex justify-center items-center h-10 w-10 rounded-full ${isDebit(tx.type) ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}>
                    {transactionIcons[tx.type]}
                </div>
                <div className="ml-4 flex-grow">
                  <TransactionDetails tx={tx} />
                  <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                     <span className={`${statusInfo[tx.status]?.className} flex items-center gap-1 capitalize`}>
                       {statusInfo[tx.status]?.icon}
                       {tx.status}
                     </span>
                     <span>•</span>
                     <span>{format(new Date(tx.date), "PPp")}</span>
                  </div>
                </div>
                <div className={`text-right font-semibold ${isDebit(tx.type) ? 'text-red-600' : 'text-green-600'}`}>
                   <p>{isDebit(tx.type) ? '-' : '+'}₹{tx.amount.toLocaleString("en-IN", {maximumFractionDigits: 2})}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}
