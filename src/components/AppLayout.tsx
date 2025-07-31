
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  CircleDollarSign,
  LayoutDashboard,
  ArrowDownToLine,
  ArrowUpFromLine,
  History,
  User as UserIcon,
  Home,
  ShieldCheck,
  Briefcase,
} from "lucide-react";
import { useUser } from "@/context/UserContext";
import { cn } from "@/lib/utils";
import { useEffect } from "react";
import { Loader2 } from "lucide-react";
import { Badge } from "./ui/badge";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, loading } = useUser();
  const router = useRouter();

  const isAdmin = user?.email === process.env.NEXT_PUBLIC_ADMIN_EMAIL;

  const userNavItems = [
    { href: "/dashboard", icon: Home, label: "Home" },
    { href: "/deposit", icon: ArrowDownToLine, label: "Deposit" },
    { href: "/withdraw", icon: ArrowUpFromLine, label: "Withdraw" },
    { href: "/profile", icon: UserIcon, label: "Profile" },
  ];

  const navItems = [
    { href: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
    { href: "/investments", icon: Briefcase, label: "Investments"},
    { href: "/transactions", icon: History, label: "Transactions" },
    { href: "/profile", icon: UserIcon, label: "Profile" },
  ];
  
  useEffect(() => {
    // If not loading and no user, redirect to login page
    if (!loading && !user) {
      router.push('/');
    }
  }, [user, loading, router]);


  if (loading || !user) {
    return (
        <div className="flex h-screen items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin" />
        </div>
    );
  }
  
  const sidebarContent = (
    <nav className="grid items-start px-4 text-sm font-medium">
      {navItems.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:text-primary",
                pathname.startsWith(item.href) ? "bg-muted text-primary" : "text-muted-foreground"
            )}
          >
            <item.icon className="h-4 w-4" />
            {item.label}
          </Link>
        )
      )}
    </nav>
  );

  return (
    <div className="grid min-h-screen w-full lg:grid-cols-[280px_1fr]">
      {/* Desktop Sidebar */}
      <div className="hidden border-r bg-card lg:block">
        <div className="flex h-full max-h-screen flex-col gap-2">
          <div className="flex h-[60px] items-center border-b px-6">
            <Link href={"/dashboard"} className="flex items-center gap-2 font-semibold font-headline">
              <CircleDollarSign className="h-6 w-6 text-primary" />
              <span>InvestFlow {isAdmin && <Badge variant="secondary">Admin</Badge>}</span>
            </Link>
          </div>
          <div className="flex-1 overflow-auto py-2">
            {sidebarContent}
          </div>
        </div>
      </div>
      
      <div className="flex flex-col">
        <main className="flex flex-1 flex-col gap-4 bg-background/40 pb-24 lg:pb-4">
            {children}
        </main>
        
        {/* Mobile Bottom Navigation */}
        {!isAdmin && <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-card border-t p-2 z-10">
            <div className="grid grid-cols-4 gap-1">
                {userNavItems.map(item => {
                     const isActive = pathname.startsWith(item.href);
                     return (
                        <Link key={item.label} href={item.href} className="flex flex-col items-center justify-center text-center p-1 rounded-lg">
                           <div className="relative flex flex-col items-center">
                                <item.icon className={cn("h-6 w-6 mb-1 transition-colors", isActive ? "text-primary" : "text-muted-foreground")}/>
                                {isActive && <div className="h-1 w-1 rounded-full bg-primary absolute -bottom-1" />}
                           </div>
                            <span className={cn("text-xs font-medium transition-colors", isActive ? "text-primary" : "text-muted-foreground")}>{item.label}</span>
                        </Link>
                     )
                })}
            </div>
        </nav>}
         {isAdmin && <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-card border-t p-2 z-10">
            <div className="grid grid-cols-4 gap-1">
                {navItems.map(item => {
                     const isActive = pathname.startsWith(item.href);
                     return (
                        <Link key={item.label} href={item.href} className="flex flex-col items-center justify-center text-center p-1 rounded-lg">
                           <div className="relative flex flex-col items-center">
                                <item.icon className={cn("h-6 w-6 mb-1 transition-colors", isActive ? "text-primary" : "text-muted-foreground")}/>
                                {isActive && <div className="h-1 w-1 rounded-full bg-primary absolute -bottom-1" />}
                           </div>
                            <span className={cn("text-xs font-medium transition-colors", isActive ? "text-primary" : "text-muted-foreground")}>{item.label}</span>
                        </Link>
                     )
                })}
            </div>
        </nav>}
      </div>
    </div>
  );
}
