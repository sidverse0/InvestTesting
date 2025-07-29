
"use client";

import AppLayout from "@/components/AppLayout";
import ProfileInfo from "@/components/profile/ProfileInfo";
import { useAuth } from "@/hooks/use-auth";
import { auth } from "@/lib/firebase";
import { motion } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { LogOut, History, Briefcase } from "lucide-react";
import { signOut } from "firebase/auth";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import Link from "next/link";


export default function ProfilePage() {
    const { appUser } = useAuth();
    const { toast } = useToast();
    const router = useRouter();

    const handleLogout = async () => {
        try {
          await signOut(auth);
          // Make sure to remove session cookie on logout
          const response = await fetch('/api/auth/logout', { method: 'POST' });
          if(response.ok) {
              toast({ title: "Logged out successfully" });
              router.push('/');
          } else {
              throw new Error('Failed to clear session');
          }
        } catch (error: any) {
          toast({ title: "Logout failed", description: error.message, variant: "destructive" });
        }
    };

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
          opacity: 1,
          transition: {
            staggerChildren: 0.15
          }
        }
      };
    
      const itemVariants = {
        hidden: { y: 20, opacity: 0 },
        visible: {
          y: 0,
          opacity: 1,
          transition: {
            duration: 0.5
          }
        }
    };

    return (
        <AppLayout>
            <div className="flex-1 space-y-8 p-4 sm:p-8 pt-6">
                <motion.div 
                    initial="hidden"
                    animate="visible"
                    variants={containerVariants}
                    className="grid gap-8"
                >
                   <motion.div variants={itemVariants}>
                        <ProfileInfo user={appUser} />
                   </motion.div>
                   
                   <motion.div variants={itemVariants}>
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
                   </motion.div>

                   <motion.div variants={itemVariants}>
                        <Button variant="destructive" className="w-full" onClick={handleLogout}>
                            <LogOut className="mr-2 h-4 w-4" />
                            Logout
                        </Button>
                   </motion.div>
                </motion.div>
            </div>
        </AppLayout>
    );
}
