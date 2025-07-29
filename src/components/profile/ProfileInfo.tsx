
"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { type User } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Flame, Wallet } from "lucide-react";
import { Separator } from "../ui/separator";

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
        <Card>
            <CardContent className="p-6">
                <div className="flex flex-col md:flex-row items-center gap-6">
                    <Avatar className="h-24 w-24 border-4 border-primary/20">
                        <AvatarImage src={user.avatarUrl} alt={user.name} />
                        <AvatarFallback className="text-3xl">{nameInitial}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 text-center md:text-left">
                        <h2 className="text-2xl font-bold font-headline">{user.name}</h2>
                        <p className="text-muted-foreground">{user.email}</p>
                        <Badge className="mt-2">Pro Investor</Badge>
                    </div>
                     <Separator orientation="vertical" className="h-16 hidden md:block" />
                    <div className="flex gap-8 text-center">
                        <div>
                             <p className="text-sm text-muted-foreground">Balance</p>
                            <p className="text-2xl font-bold text-primary font-headline">₹{user.balance.toLocaleString('en-IN')}</p>
                        </div>
                        <div>
                            <p className="text-sm text-muted-foreground">Login Streak</p>
                           <p className="text-2xl font-bold font-headline flex items-center justify-center gap-2">{user.loginStreak} <Flame className="text-orange-500"/></p>
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}
