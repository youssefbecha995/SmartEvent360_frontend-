'use client';

import React, { useState, useMemo } from 'react';
import { Plus, Pencil, Trash2, TrendingUp, TrendingDown, Wallet, Search } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import type { Transaction, TransactionType, TransactionCategory, PaymentMethod, PaymentStatus } from '@/lib/types';
import { PageHeader, ConfirmDialog } from '@/components/shared';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  Table, TableHeader, TableBody, TableHead, TableRow, TableCell,
} from '@/components/ui/table';
import {
  Select, SelectTrigger, SelectValue, SelectContent, SelectItem,
} from '@/components/ui/select';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';

const emptyTx: Omit<Transaction, 'id'> = {
  date: new Date().toISOString().slice(0, 10),
  type: 'income',
  amount: 0,
  category: 'event_revenue',
  party: '',
  method: 'cash',
  status: 'pending',
  receipt: '',
};

export default function TreasuryPage() {
  const { t } = useI18n();
  const { transactions, addTransaction, updateTransaction, deleteTransaction } = useStore();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Transaction | null>(null);
  const [form, setForm] = useState<Omit<Transaction, 'id'>>(emptyTx);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | TransactionType>('all');
  const [search, setSearch] = useState('');

  const openAdd = () => { setEditing(null); setForm(emptyTx); setDialogOpen(true); };
  const openEdit = (tx: Transaction) => { setEditing(tx); const { id: _id, ...rest } = tx; void _id; setForm(rest); setDialogOpen(true); };
  const submit = (e: React.FormEvent) => { e.preventDefault(); if (editing) updateTransaction(editing.id, form); else addTransaction(form); setDialogOpen(false); };

  const totalIncome = useMemo(() => transactions.filter((t) => t.type === 'income' && t.status === 'paid').reduce((s, t) => s + t.amount, 0), [transactions]);
  const totalExpense = useMemo(() => transactions.filter((t) => t.type === 'expense' && t.status === 'paid').reduce((s, t) => s + t.amount, 0), [transactions]);
  const netBalance = totalIncome - totalExpense;

  const filtered = useMemo(() => transactions
    .filter((tx) => filter === 'all' || tx.type === filter)
    .filter((tx) => `${tx.party} ${tx.receipt || ''}`.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => b.date.localeCompare(a.date)), [transactions, filter, search]);

  const chartData = useMemo(() => {
    const months: Record<string, { income: number; expense: number }> = {};
    transactions.forEach((tx) => {
      if (tx.status !== 'paid') return;
      const m = tx.date.slice(0, 7);
      if (!months[m]) months[m] = { income: 0, expense: 0 };
      if (tx.type === 'income') months[m].income += tx.amount;
      else months[m].expense += tx.amount;
    });
    return Object.entries(months)
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([month, v]) => ({ month, income: v.income, expense: v.expense }));
  }, [transactions]);

  const statusBadge = (status: PaymentStatus) => {
    const map: Record<PaymentStatus, 'default' | 'secondary' | 'destructive'> = {
      paid: 'default', pending: 'secondary', late: 'destructive',
    };
    const label = status === 'paid' ? t('clients.payments') : status === 'pending' ? t('quotes.status.pending') : t('quotes.status.refused');
    return <Badge variant={map[status]}>{label}</Badge>;
  };

  return (
    <div>
      <PageHeader
        title={t('treasury.title')}
        subtitle={t('treasury.subtitle')}
        action={<Button onClick={openAdd} className="gap-2"><Plus className="h-4 w-4" /> {t('treasury.add')}</Button>}
      />

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="flex items-center gap-3 p-5">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-emerald-50">
              <TrendingUp className="h-6 w-6 text-emerald-600" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">{t('treasury.totalIncome')}</p>
              <p className="text-2xl font-bold text-emerald-600">{totalIncome.toLocaleString()} DT</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-3 p-5">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-rose-50">
              <TrendingDown className="h-6 w-6 text-rose-600" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">{t('treasury.totalExpense')}</p>
              <p className="text-2xl font-bold text-rose-600">{totalExpense.toLocaleString()} DT</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-3 p-5">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg" style={{ backgroundColor: '#D4AF3720' }}>
              <Wallet className="h-6 w-6" style={{ color: '#9a7d1f' }} />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">{t('treasury.netBalance')}</p>
              <p className={`text-2xl font-bold ${netBalance >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>{netBalance.toLocaleString()} DT</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Chart */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="text-lg">{t('treasury.flowChart')}</CardTitle>
          <CardDescription>{t('treasury.flowChart')}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(214 32% 91%)" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="hsl(215 16% 47%)" />
                <YAxis tick={{ fontSize: 12 }} stroke="hsl(215 16% 47%)" />
                <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid hsl(214 32% 91%)', fontSize: 12 }} formatter={(value: number) => `${value.toLocaleString()} DT`} />
                <Legend />
                <Bar dataKey="income" name={t('treasury.income')} fill="hsl(142 71% 45%)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="expense" name={t('treasury.expense')} fill="hsl(0 84% 60%)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Filter + search */}
      <div className="mt-6 mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t('common.search')} className="pl-9" />
        </div>
        <div className="flex gap-2">
          {(['all', 'income', 'expense'] as const).map((f) => (
            <Button key={f} variant={filter === f ? 'default' : 'outline'} size="sm" onClick={() => setFilter(f)}>
              {f === 'all' ? t('common.all') : t(`treasury.${f}`)}
            </Button>
          ))}
        </div>
      </div>

      {/* Transactions table */}
      <Card>
        <CardContent className="p-0">
          {filtered.length === 0 ? (
            <p className="py-12 text-center text-sm text-muted-foreground">{t('treasury.empty')}</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('common.date')}</TableHead>
                  <TableHead>{t('treasury.type')}</TableHead>
                  <TableHead>{t('common.amount')}</TableHead>
                  <TableHead>{t('treasury.category')}</TableHead>
                  <TableHead>{t('treasury.party')}</TableHead>
                  <TableHead>{t('clients.paymentMethod')}</TableHead>
                  <TableHead>{t('common.status')}</TableHead>
                  <TableHead>{t('treasury.receipt')}</TableHead>
                  <TableHead className="text-right">{t('common.actions')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((tx) => (
                  <TableRow key={tx.id}>
                    <TableCell className="text-sm">{tx.date}</TableCell>
                    <TableCell>
                      <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ${tx.type === 'income' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                        {tx.type === 'income' ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                        {t(`treasury.${tx.type}`)}
                      </span>
                    </TableCell>
                    <TableCell className={`font-semibold ${tx.type === 'income' ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {tx.type === 'income' ? '+' : '-'}{tx.amount.toLocaleString()} DT
                    </TableCell>
                    <TableCell className="text-sm">{t(`treasury.cat.${tx.category}`)}</TableCell>
                    <TableCell className="text-sm font-medium">{tx.party}</TableCell>
                    <TableCell className="text-sm capitalize">{tx.method}</TableCell>
                    <TableCell>{statusBadge(tx.status)}</TableCell>
                    <TableCell className="text-sm">{tx.receipt || '—'}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="icon" onClick={() => openEdit(tx)}><Pencil className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="icon" onClick={() => setDeleteId(tx.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto">
          <DialogHeader><DialogTitle>{editing ? t('treasury.edit') : t('treasury.add')}</DialogTitle></DialogHeader>
          <form onSubmit={submit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>{t('common.date')}</Label>
                <Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required />
              </div>
              <div>
                <Label>{t('treasury.type')}</Label>
                <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v as TransactionType })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="income">{t('treasury.income')}</SelectItem>
                    <SelectItem value="expense">{t('treasury.expense')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label>{t('common.amount')} (DT)</Label>
              <Input type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })} required />
            </div>
            <div>
              <Label>{t('treasury.category')}</Label>
              <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v as TransactionCategory })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {(['event_revenue', 'equipment_rental', 'staff_payment', 'logistics', 'deposit', 'refund', 'other'] as TransactionCategory[]).map((c) => (
                    <SelectItem key={c} value={c}>{t(`treasury.cat.${c}`)}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div><Label>{t('treasury.party')}</Label><Input value={form.party} onChange={(e) => setForm({ ...form, party: e.target.value })} required /></div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>{t('clients.paymentMethod')}</Label>
                <Select value={form.method} onValueChange={(v) => setForm({ ...form, method: v as PaymentMethod })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cash">Cash</SelectItem>
                    <SelectItem value="card">Card</SelectItem>
                    <SelectItem value="transfer">Transfer</SelectItem>
                    <SelectItem value="check">Check</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>{t('common.status')}</Label>
                <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v as PaymentStatus })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="paid">{t('clients.payments')}</SelectItem>
                    <SelectItem value="pending">{t('quotes.status.pending')}</SelectItem>
                    <SelectItem value="late">{t('quotes.status.refused')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div><Label>{t('treasury.receipt')}</Label><Input value={form.receipt} onChange={(e) => setForm({ ...form, receipt: e.target.value })} /></div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>{t('common.cancel')}</Button>
              <Button type="submit">{t('common.save')}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog open={!!deleteId} message={t('common.delete') + ' ?'} onConfirm={() => { if (deleteId) deleteTransaction(deleteId); setDeleteId(null); }} onCancel={() => setDeleteId(null)} />
    </div>
  );
}
