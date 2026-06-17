"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Activity, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Header() {
  const router = useRouter();
  const [userName, setUserName] = useState<string>("Admin");

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) setUserName(storedUser);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.push("/login");
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 max-w-screen-2xl items-center justify-between px-4">
        <div className="flex items-center gap-4">
          <Link href="/" className="flex items-center space-x-2">
            <Activity className="h-6 w-6 text-primary" />
            <span className="hidden font-bold sm:inline-block">
              SCADA Center
            </span>
          </Link>
          <nav className="flex items-center gap-6 text-sm font-medium">
            <Link
              href="/"
              className="transition-colors hover:text-foreground/80 text-foreground/60"
            >
              Dashboard
            </Link>
            <Link
              href="/scada"
              className="transition-colors hover:text-foreground/80 text-foreground/60"
            >
              Live Process
            </Link>
            <Link
              href="/masters/users"
              className="transition-colors hover:text-foreground/80 text-foreground/60"
            >
              Users Master
            </Link>
          </nav>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-xs font-medium bg-secondary px-2 py-1 rounded-md text-secondary-foreground">{userName}</span>
          <Button variant="ghost" size="sm" onClick={handleLogout} className="text-muted-foreground hover:text-foreground">
            <LogOut className="h-4 w-4 mr-2" />
            Logout
          </Button>
        </div>
      </div>
    </header>
  );
}
