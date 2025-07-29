"use client"

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { type Transaction } from "@/lib/types";
import { format } from "date-fns";
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Landmark,
  Gift,
  CheckCircle2,
  XCircle,
  Clock,
  TrendingUp
} from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "../ui/tabs";

type TransactionHistoryProps = {
  transactions: Transaction[];
  showFilters?: boolean;
};

const transactionIcons = {
  deposit: <ArrowDownToLine className="h-5 w-5 text-green-500" />,
  withdraw: <ArrowUpFromLine className="h-5 w-5 text-red-500" />,
  investment: <Landmark className="h-5 w-5 text-blue-500" />,
  return: <TrendingUp className="h-5 w-5 text-indigo-500" />,
  bonus: <Gift className="h-5 w-5 text-yellow-500" />,
};

const statusInfo = {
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
};

export default function TransactionHistory({ transactions, showFilters = false }: TransactionHistoryProps) {
    const [filter, setFilter] = useState("all");

    const filteredTransactions = transactions.filter(t => {
        if (filter === "all") return true;
        if (filter === "pending") return t.status === "pending";
        if (filter === "completed") return t.status === "success" || t.status === "failed";
        return true;
    });

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
            <CardTitle className="font-headline">Recent Transactions</CardTitle>
            <CardDescription>An overview of your recent financial activity.</CardDescription>
        </div>
        {showFilters && (
            <Tabs value={filter} onValueChange={setFilter}>
                <TabsList>
                    <TabsTrigger value="all">All</TabsTrigger>
                    <TabsTrigger value="pending">Pending</TabsTrigger>
                    <TabsTrigger value="completed">Completed</TabsTrigger>
                </TabsList>
            </Tabs>
        )}
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[80px]">Type</TableHead>
              <TableHead>Details</TableHead>
              <TableHead className="text-right">Amount</TableHead>
              <TableHead className="text-center">Status</TableHead>
              <TableHead className="text-right">Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredTransactions.map((tx) => (
              <TableRow key={tx.id}>
                <TableCell>
                  <div className="flex justify-center items-center h-10 w-10 rounded-full bg-muted">
                    {transactionIcons[tx.type]}
                  </div>
                </TableCell>
                <TableCell>
                  <p className="font-medium capitalize">{tx.type}</p>
                  <p className="text-sm text-muted-foreground">{tx.details}</p>
                </TableCell>
                <TableCell className={`text-right font-semibold ${tx.type === 'withdraw' || tx.type === 'investment' ? 'text-red-600' : 'text-green-600'}`}>
                    {tx.type === 'withdraw' || tx.type === 'investment' ? '-' : '+'}₹{tx.amount.toLocaleString("en-IN")}
                </TableCell>
                <TableCell className="text-center">
                  <Badge variant={statusInfo[tx.status].variant as any} className={`${statusInfo[tx.status].className} hover:${statusInfo[tx.status].className} gap-1`}>
                    {statusInfo[tx.status].icon}
                    <span className="capitalize">{tx.status}</span>
                  </Badge>
                </TableCell>
                <TableCell className="text-right text-muted-foreground">
                    {format(tx.date, "PP")}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
