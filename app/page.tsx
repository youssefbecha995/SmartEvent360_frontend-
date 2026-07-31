'use client';

import React from 'react';
import Link from 'next/link';
import {
  Users, FileText, DollarSign, CalendarDays, Phone, UserCheck,
  UserPlus, PackagePlus, FilePlus, PhoneCall, MailPlus, ArrowRight, TrendingUp,
} from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/shared';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';

export default function DashboardPage() {
  const { t } = useI18n();
  const { clients, quotes, payments, events, calls, staff, appointments } = useStore();

  const pendingQuotes = quotes.filter((q) => q.status === 'pending').length;
  const revenue = payments
    .filter((p) => p.status === 'paid')
    .reduce((sum, p) => sum + p.amount, 0);
  const upcomingEvents = events.filter((e) => e.status === 'confirmed' || e.status === 'pending').length;
  const internalStaff = staff.filter((s) => s.status === 'interne').length;
  const externalStaff = staff.filter((s) => s.status !== 'interne').length;

  const kpis = [
    { label: t('dashboard.kpi.clients'), value: clients.length, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: t('dashboard.kpi.pendingQuotes'), value: pendingQuotes, icon: FileText, color: 'text-amber-600', bg: 'bg-amber-50' },
    { label: t('dashboard.kpi.revenue'), value: `${revenue.toLocaleString()} DT`, icon: DollarSign, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: t('dashboard.kpi.upcomingEvents'), value: upcomingEvents, icon: CalendarDays, color: 'text-violet-600', bg: 'bg-violet-50' },
    { label: t('dashboard.kpi.calls'), value: calls.length, icon: Phone, color: 'text-rose-600', bg: 'bg-rose-50' },
    {
      label: t('dashboard.kpi.staff'),
      value: staff.length,
      sub: `${internalStaff} ${t('dashboard.kpi.staffInternal')} / ${externalStaff} ${t('dashboard.kpi.staffExternal')}`,
      icon: UserCheck,
      color: 'text-cyan-600',
      bg: 'bg-cyan-50',
    },
  ];

  const recentPayments = [...payments]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 6);

  const clientName = (id: string) => {
    const c = clients.find((x) => x.id === id);
    return c ? `${c.firstName} ${c.lastName}` : '—';
  };

  // Monthly revenue chart data
  const monthlyData = React.useMemo(() => {
    const months: Record<string, number> = {};
    payments.forEach((p) => {
      if (p.status === 'paid') {
        const m = p.date.slice(0, 7);
        months[m] = (months[m] || 0) + p.amount;
      }
    });
    return Object.entries(months)
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([month, amount]) => ({ month, amount }));
  }, [payments]);

  const upcomingApts = [...appointments]
    .filter((a) => a.status === 'scheduled')
    .sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time))
    .slice(0, 5);

  const quickActions = [
    { label: t('dashboard.action.addClient'), href: '/clients', icon: UserPlus },
    { label: t('dashboard.action.addStaff'), href: '/staff', icon: UserCheck },
    { label: t('dashboard.action.addEquipment'), href: '/equipment', icon: PackagePlus },
    { label: t('dashboard.action.createQuote'), href: '/quotes', icon: FilePlus },
    { label: t('dashboard.action.recordCall'), href: '/calls', icon: PhoneCall },
    { label: t('dashboard.action.requestQuote'), href: '/quote-request', icon: MailPlus },
  ];

  return (
    <div>
      <PageHeader title={t('dashboard.title')} subtitle={t('dashboard.subtitle')} />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Card key={kpi.label} className="overflow-hidden">
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${kpi.bg}`}>
                    <Icon className={`h-5 w-5 ${kpi.color}`} />
                  </div>
                </div>
                <p className="mt-3 text-2xl font-bold tracking-tight">{kpi.value}</p>
                <p className="text-xs text-muted-foreground">{kpi.label}</p>
                {kpi.sub && <p className="mt-0.5 text-[11px] text-muted-foreground/70">{kpi.sub}</p>}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Charts + Quick actions */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              <CardTitle className="text-lg">{t('dashboard.paymentsChart')}</CardTitle>
            </div>
            <CardDescription>{t('dashboard.monthlyRevenue')}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(221 83% 53%)" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(221 83% 53%)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(214 32% 91%)" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="hsl(215 16% 47%)" />
                  <YAxis tick={{ fontSize: 12 }} stroke="hsl(215 16% 47%)" />
                  <Tooltip
                    contentStyle={{ borderRadius: 8, border: '1px solid hsl(214 32% 91%)', fontSize: 12 }}
                    formatter={(value: number) => [`${value.toLocaleString()} DT`, t('dashboard.amount')]}
                  />
                  <Area type="monotone" dataKey="amount" stroke="hsl(221 83% 53%)" strokeWidth={2} fill="url(#colorAmount)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">{t('dashboard.quickActions')}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            {quickActions.map((action) => {
              const Icon = action.icon;
              return (
                <Link key={action.href} href={action.href}>
                  <Button variant="outline" className="w-full justify-start gap-3">
                    <Icon className="h-4 w-4 text-primary" />
                    {action.label}
                    <ArrowRight className="ml-auto h-4 w-4 text-muted-foreground" />
                  </Button>
                </Link>
              );
            })}
          </CardContent>
        </Card>
      </div>

      {/* Recent payments + Upcoming appointments */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">{t('dashboard.recentPayments')}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentPayments.map((p) => (
                <div key={p.id} className="flex items-center justify-between rounded-lg border p-3">
                  <div>
                    <p className="text-sm font-medium">{clientName(p.clientId)}</p>
                    <p className="text-xs text-muted-foreground">{p.date}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold">{p.amount.toLocaleString()} DT</span>
                    <Badge variant={p.status === 'paid' ? 'default' : p.status === 'pending' ? 'secondary' : 'destructive'}>
                      {p.status === 'paid' ? t('clients.payments') : p.status === 'pending' ? t('quotes.status.pending') : t('quotes.status.refused')}
                    </Badge>
                  </div>
                </div>
              ))}
              {recentPayments.length === 0 && (
                <p className="py-8 text-center text-sm text-muted-foreground">{t('common.noData')}</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">{t('dashboard.upcomingAppointments')}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {upcomingApts.map((a) => (
                <div key={a.id} className="flex items-center justify-between rounded-lg border p-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                      <CalendarDays className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">{clientName(a.clientId)}</p>
                      <p className="text-xs text-muted-foreground">{a.subject}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium">{a.date}</p>
                    <p className="text-xs text-muted-foreground">{a.time}</p>
                  </div>
                </div>
              ))}
              {upcomingApts.length === 0 && (
                <p className="py-8 text-center text-sm text-muted-foreground">{t('appointments.empty')}</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
