
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CircleDollarSign,
  LayoutDashboard,
  ArrowDownToLine,
  ArrowUpFromLine,
  History,
  User as UserIcon,
  ShieldCheck,
  Home,
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const regularNavItems = [
  { href: "/dashboard", icon: Home, label: "Dashboard" },
  { href: "/deposit", icon: ArrowDownToLine, label: "Deposit" },
  { href: "/withdraw", icon: ArrowUpFromLine, label: "Withdraw" },
  { href: "/profile", icon: UserIcon, label: "Profile" },
];

const adminNavItem = { href: "/admin", icon: ShieldCheck, label: "Admin" };

// Updated admin nav items as per user request
const adminMobileNavItems = [
  { href: "/dashboard", icon: Home, label: "Home" },
  { href: "/transactions", icon: History, label: "Transactions" },
  { href: "/profile", icon: UserIcon, label: "Profile" },
  adminNavItem,
];


export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user } = useAuth();
  
  const isAdmin = user?.email === process.env.NEXT_PUBLIC_ADMIN_EMAIL;

  const desktopNavItems = [
    { href: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
    { href: "/deposit", icon: ArrowDownToLine, label: "Deposit" },
    { href: "/withdraw", icon: ArrowUpFromLine, label: "Withdraw" },
    { href: "/transactions", icon: History, label: "Transactions" },
    { href: "/profile", icon: UserIcon, label: "Profile" },
    ...(isAdmin ? [adminNavItem] : [])
  ];

  const mobileNavItems = isAdmin ? adminMobileNavItems : regularNavItems;
  const mobileNavLayout = isAdmin ? 'grid-flow-col auto-cols-fr' : 'grid-cols-4';

  const sidebarContent = (
    <nav className="grid items-start px-4 text-sm font-medium">
      {desktopNavItems.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:text-primary ${
              pathname === item.href || (item.href === '/dashboard' && pathname === '/') ? "bg-muted text-primary" : "text-muted-foreground"
            }`}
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
            <Link href="/dashboard" className="flex items-center gap-2 font-semibold font-headline">
              <CircleDollarSign className="h-6 w-6 text-primary" />
              <span>InvestFlow</span>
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
        <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-card border-t p-2 z-10">
            <div className={`grid ${mobileNavLayout} gap-1`}>
                {mobileNavItems.map(item => {
                     const isActive = pathname.startsWith(item.href);
                     return (
                        <Link key={item.label} href={item.href} className="flex flex-col items-center justify-center text-center p-1 rounded-lg">
                           <motion.div whileTap={{scale: 0.9}} className="relative flex flex-col items-center">
                                <item.icon className={cn("h-6 w-6 mb-1 transition-colors", isActive ? "text-primary" : "text-muted-foreground")}/>
                                {isActive && <motion.div className="h-1 w-1 rounded-full bg-primary absolute -bottom-1" layoutId="active-indicator" />}
                           </motion.div>
                            <span className={cn("text-xs font-medium transition-colors", isActive ? "text-primary" : "text-muted-foreground")}>{item.label}</span>
                        </Link>
                     )
                })}
            </div>
        </nav>
      </div>
    </div>
  );
}
