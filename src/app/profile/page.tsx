
"use client";

import AppLayout from "@/components/AppLayout";
import ProfileInfo from "@/components/profile/ProfileInfo";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { LogOut, History, Briefcase } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useUser } from "@/context/UserContext";


export default function ProfilePage() {
    const { user, logout } = useUser();
    const { toast } = useToast();
    const router = useRouter();

    const handleLogout = async () => {
        logout();
        toast({ title: "Logged out successfully" });
        router.push('/');
    };

    return (
        <AppLayout>
            <div className="flex-1 space-y-8 p-4 sm:p-8 pt-6">
                <div 
                    className="grid gap-8"
                >
                   <div>
                        <ProfileInfo user={user} />
                   </div>
                   
                   <div>
                        <Card>
                             <CardHeader>
                                <CardTitle className="font-headline">My Portfolio</CardTitle>
                                <CardDescription>View your investments and transaction history.</CardDescription>
                            </CardHeader>
                            <CardContent className="grid sm:grid-cols-2 gap-4">
                                <Link href="/investments" passHref>
                                    <Button className="w-full font-bold" variant="outline">
                                        <Briefcase className="mr-2 h-4 w-4" />
                                        View Investments
                                    </Button>
                                </Link>
                                <Link href="/transactions" passHref>
                                    <Button className="w-full font-bold" variant="outline">
                                        <History className="mr-2 h-4 w-4" />
                                        View Transactions
                                    </Button>
                                </Link>
                            </CardContent>
                        </Card>
                   </div>

                   <div>
                        <Button variant="destructive" className="w-full" onClick={handleLogout}>
                            <LogOut className="mr-2 h-4 w-4" />
                            Logout
                        </Button>
                   </div>
                </div>
            </div>
        </AppLayout>
    );
}
