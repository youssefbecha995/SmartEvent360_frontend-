'use client';

import React, { useState, useMemo } from 'react';
import { Plus, Pencil, Trash2, Download, MapPin, Clock, CalendarClock, User } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import type { EventItem, EventStatus } from '@/lib/types';
import { generateContractPDF } from '@/lib/pdf';
import { PageHeader, ConfirmDialog } from '@/components/shared';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Select, SelectTrigger, SelectValue, SelectContent, SelectItem,
} from '@/components/ui/select';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog';

const emptyEvent: Omit<EventItem, 'id'> = {
  name: '', date: new Date().toISOString().slice(0, 10), startTime: '10:00', endTime: '18:00',
  location: '', clientId: '', status: 'pending', staffIds: [], packIds: [], amount: 0,
};

const statusBadge = (status: EventStatus, t: (k: string) => string) => {
  const map: Record<EventStatus, string> = {
    pending: 'bg-amber-100 text-amber-700',
    confirmed: 'bg-blue-100 text-blue-700',
    ongoing: 'bg-violet-100 text-violet-700',
    completed: 'bg-emerald-100 text-emerald-700',
    cancelled: 'bg-rose-100 text-rose-700',
  };
  return <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${map[status]}`}>{t(`events.status.${status}`)}</span>;
};

export default function EventsPage() {
  const { t } = useI18n();
  const { events, clients, packs, staff, settings, addEvent, updateEvent, deleteEvent } = useStore();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<EventItem | null>(null);
  const [form, setForm] = useState<Omit<EventItem, 'id'>>(emptyEvent);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const openAdd = () => { setEditing(null); setForm(emptyEvent); setDialogOpen(true); };
  const openEdit = (e: EventItem) => { setEditing(e); const { id: _id, ...rest } = e; void _id; setForm(rest); setDialogOpen(true); };
  const submit = (e: React.FormEvent) => { e.preventDefault(); if (editing) updateEvent(editing.id, form); else addEvent(form); setDialogOpen(false); };

  const clientName = (id?: string) => {
    if (!id) return '—';
    const c = clients.find((x) => x.id === id);
    return c ? `${c.firstName} ${c.lastName}` : '—';
  };
  const clientById = (id?: string) => (id ? clients.find((x) => x.id === id) : undefined);
  const packNames = (ids: string[]) => packs.filter((p) => ids.includes(p.id)).map((p) => p.name).join(', ') || '—';

  const sorted = useMemo(() => [...events].sort((a, b) => b.date.localeCompare(a.date)), [events]);

  const handleDownload = (event: EventItem) => {
    generateContractPDF(event, clientById(event.clientId), packs, settings, t);
  };

  return (
    <div>
      <PageHeader
        title={t('events.title')}
        subtitle={t('events.subtitle')}
        action={<Button onClick={openAdd} className="gap-2"><Plus className="h-4 w-4" /> {t('events.add')}</Button>}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {sorted.map((e) => (
          <Card key={e.id} className="overflow-hidden transition-shadow hover:shadow-md">
            <CardContent className="p-5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate font-semibold">{e.name}</p>
                  {statusBadge(e.status, t)}
                </div>
              </div>
              <div className="mt-3 space-y-1.5 text-sm text-muted-foreground">
                <p className="flex items-center gap-2"><User className="h-3.5 w-3.5" /> {clientName(e.clientId)}</p>
                <p className="flex items-center gap-2"><CalendarClock className="h-3.5 w-3.5" /> {e.date}</p>
                <p className="flex items-center gap-2"><Clock className="h-3.5 w-3.5" /> {e.startTime} - {e.endTime}</p>
                <p className="flex items-center gap-2"><MapPin className="h-3.5 w-3.5" /> {e.location}</p>
                <p className="flex items-center gap-2"><span className="font-medium text-foreground">{t('events.pack')}:</span> {packNames(e.packIds)}</p>
                {e.amount !== undefined && e.amount > 0 && (
                  <p className="flex items-center gap-2"><span className="font-medium text-foreground">{t('events.amount')}:</span> {e.amount.toLocaleString()} {settings.currency}</p>
                )}
              </div>
              <div className="mt-4 flex items-center justify-between border-t pt-3">
                <Button variant="outline" size="sm" className="gap-1.5" onClick={() => handleDownload(e)}>
                  <Download className="h-3.5 w-3.5" /> {t('events.downloadContract')}
                </Button>
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon" onClick={() => openEdit(e)}><Pencil className="h-4 w-4" /></Button>
                  <Button variant="ghost" size="icon" onClick={() => setDeleteId(e.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      {sorted.length === 0 && <p className="py-12 text-center text-sm text-muted-foreground">{t('events.empty')}</p>}

      {/* Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto">
          <DialogHeader><DialogTitle>{editing ? t('events.edit') : t('events.add')}</DialogTitle></DialogHeader>
          <form onSubmit={submit} className="space-y-4">
            <div><Label>{t('common.name')}</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
            <div>
              <Label>{t('events.client')}</Label>
              <Select value={form.clientId || ''} onValueChange={(v) => setForm({ ...form, clientId: v })}>
                <SelectTrigger><SelectValue placeholder={t('events.client')} /></SelectTrigger>
                <SelectContent>
                  {clients.map((c) => (
                    <SelectItem key={c.id} value={c.id}>{c.firstName} {c.lastName}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div><Label>{t('events.location')}</Label><Input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} required /></div>
            <div className="grid grid-cols-3 gap-3">
              <div><Label>{t('common.date')}</Label><Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required /></div>
              <div><Label>{t('events.startTime')}</Label><Input type="time" value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} required /></div>
              <div><Label>{t('events.endTime')}</Label><Input type="time" value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })} required /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>{t('events.amount')} ({settings.currency})</Label><Input type="number" value={form.amount ?? 0} onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })} /></div>
              <div>
                <Label>{t('common.status')}</Label>
                <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v as EventStatus })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {(['pending', 'confirmed', 'ongoing', 'completed', 'cancelled'] as EventStatus[]).map((s) => (
                      <SelectItem key={s} value={s}>{t(`events.status.${s}`)}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label>{t('events.pack')}</Label>
              <Select value={form.packIds[0] || ''} onValueChange={(v) => setForm({ ...form, packIds: v ? [v] : [] })}>
                <SelectTrigger><SelectValue placeholder={t('events.pack')} /></SelectTrigger>
                <SelectContent>
                  {packs.map((p) => (
                    <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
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

      <ConfirmDialog open={!!deleteId} message={t('common.delete') + ' ?'} onConfirm={() => { if (deleteId) deleteEvent(deleteId); setDeleteId(null); }} onCancel={() => setDeleteId(null)} />
    </div>
  );
}
