
"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { type User } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Flame, Wallet } from "lucide-react";

type ProfileInfoProps = {
    user: User | null;
}

export default function ProfileInfo({ user }: ProfileInfoProps) {
    if (!user) {
        return (
             <Card>
                <CardHeader>
                    <CardTitle>Loading Profile...</CardTitle>
                </CardHeader>
             </Card>
        )
    }
    const nameInitial = user.name?.charAt(0)?.toUpperCase() || "U";

    return (
        <div className="grid gap-4 md:grid-cols-3">
            <Card className="md:col-span-1">
                <CardHeader className="flex flex-row items-center gap-4">
                     <Avatar className="h-16 w-16">
                        <AvatarImage src={user.avatarUrl} alt={user.name} />
                        <AvatarFallback>{nameInitial}</AvatarFallback>
                    </Avatar>
                    <div>
                        <CardTitle className="font-headline">{user.name}</CardTitle>
                        <CardDescription>{user.email}</CardDescription>
                    </div>
                </CardHeader>
                <CardContent>
                    <Badge>Pro Investor</Badge>
                </CardContent>
            </Card>

            <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium">Balance</CardTitle>
                    <Wallet className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold text-primary font-headline">₹{user.balance.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                    <p className="text-xs text-muted-foreground">Available funds</p>
                </CardContent>
            </Card>

            <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium">Login Streak</CardTitle>
                    <Flame className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold font-headline">{user.loginStreak} days</div>
                    <p className="text-xs text-muted-foreground">Keep it going!</p>
                </CardContent>
            </Card>

        </div>
    )
}
