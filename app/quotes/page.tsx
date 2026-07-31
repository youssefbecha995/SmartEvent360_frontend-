'use client';

import React, { useState, useMemo } from 'react';
import { Plus, Pencil, Trash2, Search, FileText } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import type { Quote, QuoteStatus } from '@/lib/types';
import { PageHeader, ConfirmDialog } from '@/components/shared';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import {
  Table, TableHeader, TableBody, TableHead, TableRow, TableCell,
} from '@/components/ui/table';
import {
  Select, SelectTrigger, SelectValue, SelectContent, SelectItem,
} from '@/components/ui/select';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog';

const emptyQuote: Omit<Quote, 'id'> = {
  clientId: '', title: '', amount: 0, status: 'pending', date: new Date().toISOString().slice(0, 10), packIds: [], staffIds: [],
};

const statusBadge = (status: QuoteStatus, t: (k: string) => string) => {
  const map: Record<QuoteStatus, string> = {
    pending: 'bg-amber-100 text-amber-700',
    sent: 'bg-blue-100 text-blue-700',
    approved: 'bg-emerald-100 text-emerald-700',
    refused: 'bg-rose-100 text-rose-700',
  };
  return <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${map[status]}`}>{t(`quotes.status.${status}`)}</span>;
};

export default function QuotesPage() {
  const { t } = useI18n();
  const { quotes, clients, packs, staff, addQuote, updateQuote, deleteQuote } = useStore();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Quote | null>(null);
  const [form, setForm] = useState<Omit<Quote, 'id'>>(emptyQuote);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const openAdd = () => { setEditing(null); setForm(emptyQuote); setDialogOpen(true); };
  const openEdit = (q: Quote) => { setEditing(q); const { id: _id, ...rest } = q; void _id; setForm(rest); setDialogOpen(true); };
  const submit = (e: React.FormEvent) => { e.preventDefault(); if (editing) updateQuote(editing.id, form); else addQuote(form); setDialogOpen(false); };

  const clientName = (id: string) => {
    const c = clients.find((x) => x.id === id);
    return c ? `${c.firstName} ${c.lastName}` : '—';
  };

  const filtered = useMemo(() => quotes.filter((q) =>
    clientName(q.clientId).toLowerCase().includes(search.toLowerCase()) ||
    q.title.toLowerCase().includes(search.toLowerCase())
  ), [quotes, clients, search]);

  return (
    <div>
      <PageHeader
        title={t('quotes.title')}
        subtitle={t('quotes.subtitle')}
        action={<Button onClick={openAdd} className="gap-2"><Plus className="h-4 w-4" /> {t('quotes.add')}</Button>}
      />

      <div className="relative mb-4 max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t('quotes.searchPlaceholder')} className="pl-9" />
      </div>

      {filtered.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <FileText className="h-10 w-10 text-muted-foreground/50" />
            <p className="mt-3 text-sm text-muted-foreground">{t('quotes.empty')}</p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('quotes.client')}</TableHead>
                  <TableHead>{t('common.name')}</TableHead>
                  <TableHead>{t('common.date')}</TableHead>
                  <TableHead>{t('quotes.amount')}</TableHead>
                  <TableHead>{t('common.status')}</TableHead>
                  <TableHead className="text-right">{t('common.actions')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((q) => (
                  <TableRow key={q.id}>
                    <TableCell className="font-medium">{clientName(q.clientId)}</TableCell>
                    <TableCell className="text-sm">{q.title}</TableCell>
                    <TableCell className="text-sm">{q.date}</TableCell>
                    <TableCell className="font-semibold">{q.amount.toLocaleString()} DT</TableCell>
                    <TableCell>{statusBadge(q.status, t)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="icon" onClick={() => openEdit(q)}><Pencil className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="icon" onClick={() => setDeleteId(q.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto">
          <DialogHeader><DialogTitle>{editing ? t('quotes.edit') : t('quotes.add')}</DialogTitle></DialogHeader>
          <form onSubmit={submit} className="space-y-4">
            <div>
              <Label>{t('quotes.client')}</Label>
              <Select value={form.clientId} onValueChange={(v) => setForm({ ...form, clientId: v })}>
                <SelectTrigger><SelectValue placeholder={t('quotes.client')} /></SelectTrigger>
                <SelectContent>
                  {clients.map((c) => (
                    <SelectItem key={c.id} value={c.id}>{c.firstName} {c.lastName}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div><Label>{t('common.name')}</Label><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>{t('quotes.amount')}</Label><Input type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })} required /></div>
              <div><Label>{t('common.date')}</Label><Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required /></div>
            </div>
            <div>
              <Label>{t('common.status')}</Label>
              <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v as QuoteStatus })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {(['pending', 'sent', 'approved', 'refused'] as QuoteStatus[]).map((s) => (
                    <SelectItem key={s} value={s}>{t(`quotes.status.${s}`)}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>{t('common.cancel')}</Button>
              <Button type="submit">{t('common.save')}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog open={!!deleteId} message={t('common.delete') + ' ?'} onConfirm={() => { if (deleteId) deleteQuote(deleteId); setDeleteId(null); }} onCancel={() => setDeleteId(null)} />
    </div>
  );
}
