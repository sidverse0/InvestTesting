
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
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetTrigger } from "@/components/ui/sheet";
import {
  CircleDollarSign,
  PanelLeft,
  LayoutDashboard,
  ArrowDownToLine,
  ArrowUpFromLine,
  History,
  User,
  LogOut,
  ShieldCheck,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { useAuth } from "@/hooks/use-auth";
import { auth } from "@/lib/firebase";
import { signOut } from "firebase/auth";
import { useToast } from "@/hooks/use-toast";

const navItems = [
  { href: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/deposit", icon: ArrowDownToLine, label: "Deposit" },
  { href: "/withdraw", icon: ArrowUpFromLine, label: "Withdraw" },
  { href: "/transactions", icon: History, label: "Transactions" },
  { href: "/profile", icon: User, label: "Profile" },
  { href: "/admin", icon: ShieldCheck, label: "Admin", admin: true },
];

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


  const sidebarContent = (
    <nav className="grid items-start px-4 text-sm font-medium">
      {navItems.map((item) => {
        if (item.admin && !isAdmin) return null;
        return (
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
      })}
    </nav>
  );

  return (
    <div className="grid min-h-screen w-full lg:grid-cols-[280px_1fr]">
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
        <header className="flex h-14 lg:h-[60px] items-center gap-4 border-b bg-card px-6">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="shrink-0 lg:hidden">
                <PanelLeft className="h-5 w-5" />
                <span className="sr-only">Toggle navigation menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="flex flex-col p-0">
               <SheetHeader className="p-6">
                  <SheetTitle className="sr-only">Menu</SheetTitle>
                  <SheetDescription className="sr-only">App main navigation</SheetDescription>
               </SheetHeader>
              <div className="flex h-[60px] items-center border-b px-6">
                <Link href="/dashboard" className="flex items-center gap-2 font-semibold font-headline">
                   <CircleDollarSign className="h-6 w-6 text-primary" />
                   <span>InvestFlow</span>
                </Link>
              </div>
              <div className="flex-1 overflow-auto py-2">
                {sidebarContent}
              </div>
            </SheetContent>
          </Sheet>

          <div className="w-full flex-1">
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
        <main className="flex flex-1 flex-col gap-4 bg-background/40">
            {children}
        </main>
      </div>
    </div>
  );
}
