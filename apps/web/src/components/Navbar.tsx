"use client";

import Link from "next/link";
import { Bookmark, LayoutDashboard, LogOut } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/i18n/LanguageContext";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export function Navbar() {
  const { language, setLanguage, t } = useLanguage();
  const { user, loading, logout } = useAuth();

  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <div className="flex items-center gap-8">
          <Link href="/" className="text-xl font-extrabold tracking-tight text-primary">
            {t.common.appName}
          </Link>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 rounded-full border border-border p-0.5 text-xs">
            <button
              onClick={() => setLanguage("FR")}
              className={`rounded-full px-2 py-1 transition-colors ${
                language === "FR" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              FR
            </button>
            <button
              onClick={() => setLanguage("EN")}
              className={`rounded-full px-2 py-1 transition-colors ${
                language === "EN" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              EN
            </button>
          </div>

          {!loading && user?.role === "ADMIN" && (
            <Button
              variant="outline"
              size="sm"
              render={<Link href="/admin/categories" />}
              nativeButton={false}
              className="gap-1.5"
            >
              <LayoutDashboard className="size-4" />
              {t.admin.dashboardNav}
            </Button>
          )}

          {!loading &&
            (user ? (
              <DropdownMenu>
                <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="rounded-full" />}>
                  <Avatar className="size-8">
                    <AvatarFallback className="bg-secondary text-xs font-semibold text-secondary-foreground">
                      {user.name.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuGroup>
                    <DropdownMenuLabel className="truncate font-normal text-muted-foreground">
                      {user.name}
                    </DropdownMenuLabel>
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem render={<Link href="/watchlist" />} className="flex items-center gap-2">
                    <Bookmark className="size-4" />
                    {t.watchlist.nav}
                  </DropdownMenuItem>
                  {user.role === "ADMIN" && (
                    <DropdownMenuItem render={<Link href="/admin/categories" />} className="flex items-center gap-2">
                      <LayoutDashboard className="size-4" />
                      {t.admin.dashboardNav}
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem variant="destructive" onClick={() => logout()}>
                    <LogOut className="size-4" />
                    {t.common.logout}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button render={<Link href="/login" />} nativeButton={false} size="sm">
                {t.common.login}
              </Button>
            ))}
        </div>
      </div>
    </header>
  );
}
