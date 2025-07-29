
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  CircleDollarSign,
  LayoutDashboard,
  ArrowDownToLine,
  ArrowUpFromLine,
  History,
  User as UserIcon,
  LogOut,
  ShieldCheck,
  Home,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { useAuth } from "@/hooks/use-auth";
import { auth } from "@/lib/firebase";
import { signOut } from "firebase/auth";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/dashboard", icon: Home, label: "Dashboard" },
  { href: "/deposit", icon: ArrowDownToLine, label: "Deposit" },
  { href: "/withdraw", icon: ArrowUpFromLine, label: "Withdraw" },
  { href: "/transactions", icon: History, label: "Transactions" },
  { href: "/profile", icon: UserIcon, label: "Profile" },
];

const adminNavItem = { href: "/admin", icon: ShieldCheck, label: "Admin" };


export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { appUser, user } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const handleLogout = async () => {
    try {
      await signOut(auth);
      toast({ title: "Logged out successfully" });
      router.push('/');
    } catch (error) {
      toast({ title: "Logout failed", variant: "destructive" });
    }
  };

  const nameInitial = appUser?.name?.charAt(0)?.toUpperCase() || user?.email?.charAt(0)?.toUpperCase() || "U";
  const isAdmin = user?.email === process.env.NEXT_PUBLIC_ADMIN_EMAIL;

  const desktopNavItems = [
      { href: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
      ...navItems.slice(1), // a bit of a hack to get the right desktop icon
      ...(isAdmin ? [adminNavItem] : [])
  ];

  const mobileNavItems = [...navItems, ...(isAdmin ? [adminNavItem] : [])];


  const sidebarContent = (
    <nav className="grid items-start px-4 text-sm font-medium">
      {desktopNavItems.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:text-primary ${
              pathname === item.href ? "bg-muted text-primary" : "text-muted-foreground"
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
         {/* Top Header */}
        <header className="flex h-14 lg:h-[60px] items-center gap-4 border-b bg-card px-6 sticky top-0 z-10">
           <div className="w-full flex-1">
             <h1 className="font-semibold text-lg lg:hidden font-headline capitalize">
                {pathname.split('/').pop() || 'Dashboard'}
            </h1>
           </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="rounded-full">
                <Avatar>
                  <AvatarImage src={appUser?.avatarUrl} alt={appUser?.name} />
                  <AvatarFallback>{nameInitial}</AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>My Account</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild><Link href="/profile">Profile</Link></DropdownMenuItem>
              <DropdownMenuItem asChild><Link href="/deposit">Deposit</Link></DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleLogout}>
                Logout <LogOut className="ml-2 h-4 w-4" />
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>

        <main className="flex flex-1 flex-col gap-4 bg-background/40 pb-24 lg:pb-4">
            {children}
        </main>
        
        {/* Mobile Bottom Navigation */}
        <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-card border-t p-2 z-10">
            <div className="grid grid-cols-5 gap-1">
                {mobileNavItems.slice(0, 5).map(item => { // Ensure only 5 items are shown
                     const isActive = pathname === item.href;
                     return (
                        <Link key={item.label} href={item.href} className="flex flex-col items-center justify-center text-center p-1 rounded-lg">
                           <motion.div whileTap={{scale: 0.9}}>
                                <item.icon className={cn("h-6 w-6 mb-1 transition-colors", isActive ? "text-primary" : "text-muted-foreground")}/>
                                {isActive && <motion.div className="h-1 w-1 rounded-full bg-primary" layoutId="active-indicator" />}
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
