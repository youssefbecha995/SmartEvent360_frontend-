'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard, Users, Package, Contact, Phone, FileText,
  Mail, CalendarDays, Menu, X, Globe, Sparkles, Wallet,
  CalendarRange, CalendarClock, Settings, LogOut, UserCircle,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useI18n } from '@/lib/i18n';
import { useAuth } from '@/lib/auth';
import type { Language } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem,
} from '@/components/ui/dropdown-menu';

const navItems = [
  { href: '/', labelKey: 'nav.dashboard', icon: LayoutDashboard },
  { href: '/staff', labelKey: 'nav.staff', icon: Users },
  { href: '/equipment', labelKey: 'nav.equipment', icon: Package },
  { href: '/clients', labelKey: 'nav.clients', icon: Contact },
  { href: '/calls', labelKey: 'nav.calls', icon: Phone },
  { href: '/quotes', labelKey: 'nav.quotes', icon: FileText },
  { href: '/quote-request', labelKey: 'nav.quoteRequest', icon: Mail },
  { href: '/appointments', labelKey: 'nav.appointments', icon: CalendarDays },
  { href: '/events', labelKey: 'nav.events', icon: CalendarClock },
  { href: '/calendar', labelKey: 'nav.calendar', icon: CalendarRange },
  { href: '/treasury', labelKey: 'nav.treasury', icon: Wallet },
  { href: '/settings', labelKey: 'nav.settings', icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { t, lang, setLang } = useI18n();
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href);

  const handleLogout = () => {
    logout();
    router.replace('/login');
  };

  const NavLinks = () => (
    <nav className="flex flex-col gap-1 px-3 py-2">
      {navItems.map((item) => {
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setMobileOpen(false)}
            className={cn(
              'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all',
              isActive(item.href)
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
            )}
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span>{t(item.labelKey)}</span>
          </Link>
        );
      })}
    </nav>
  );

  const Brand = () => (
    <div className="flex items-center gap-2.5 px-6 py-5">
      <div className="flex h-9 w-9 items-center justify-center rounded-lg" style={{ backgroundColor: '#D4AF37' }}>
        <Sparkles className="h-5 w-5 text-white" />
      </div>
      <div className="flex flex-col">
        <span className="text-base font-bold leading-tight tracking-tight" style={{ color: '#D4AF37' }}>SmartEvent360</span>
        <span className="text-[11px] text-muted-foreground">{t('app.tagline')}</span>
      </div>
    </div>
  );

  const LangSwitcher = () => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <Globe className="h-4 w-4" />
          {lang.toUpperCase()}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        <DropdownMenuItem onClick={() => setLang('fr' as Language)}>
          🇫🇷 Français
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setLang('en' as Language)}>
          🇬🇧 English
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  const AdminProfile = () => {
    if (!user) return null;
    return (
      <div className="border-t p-3">
        <div className="flex items-center gap-3 rounded-lg bg-muted/50 p-3">
          <Avatar className="h-9 w-9">
            <AvatarFallback className="bg-amber-100 text-amber-700 text-sm font-semibold">
              AB
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{user.name}</p>
            <p className="truncate text-xs text-muted-foreground">{t('auth.role')}</p>
          </div>
          <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0" onClick={handleLogout} title={t('nav.logout')}>
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Mobile header */}
      <div className="sticky top-0 z-40 flex items-center justify-between border-b bg-background px-4 py-3 lg:hidden">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg" style={{ backgroundColor: '#D4AF37' }}>
            <Sparkles className="h-4 w-4 text-white" />
          </div>
          <span className="font-bold" style={{ color: '#D4AF37' }}>SmartEvent360</span>
        </div>
        <div className="flex items-center gap-2">
          <LangSwitcher />
          <Button variant="ghost" size="icon" onClick={() => setMobileOpen(true)}>
            <Menu className="h-5 w-5" />
          </Button>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <div className="absolute left-0 top-0 h-full w-72 overflow-y-auto bg-background shadow-xl">
            <div className="flex items-center justify-between">
              <Brand />
              <Button variant="ghost" size="icon" className="mr-3" onClick={() => setMobileOpen(false)}>
                <X className="h-5 w-5" />
              </Button>
            </div>
            <NavLinks />
            <AdminProfile />
            <div className="p-3">
              <LangSwitcher />
            </div>
          </div>
        </div>
      )}

      {/* Desktop sidebar */}
      <aside className="fixed left-0 top-0 z-30 hidden h-screen w-64 flex-col border-r bg-background lg:flex">
        <Brand />
        <div className="flex-1 overflow-y-auto">
          <NavLinks />
        </div>
        <AdminProfile />
        <div className="border-t p-4">
          <LangSwitcher />
        </div>
      </aside>
    </>
  );
}
