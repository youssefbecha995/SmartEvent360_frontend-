'use client';

import React, { useState, useMemo } from 'react';
import { Plus, Pencil, Trash2, CalendarDays, Clock } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import type { Appointment, AppointmentStatus } from '@/lib/types';
import { PageHeader, ConfirmDialog } from '@/components/shared';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import {
  Select, SelectTrigger, SelectValue, SelectContent, SelectItem,
} from '@/components/ui/select';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog';

const emptyApt: Omit<Appointment, 'id'> = {
  clientId: '', date: new Date().toISOString().slice(0, 10), time: '10:00', subject: '', notes: '', status: 'scheduled',
};

const statusBadge = (status: AppointmentStatus, t: (k: string) => string) => {
  const map: Record<AppointmentStatus, string> = {
    scheduled: 'bg-blue-100 text-blue-700',
    completed: 'bg-emerald-100 text-emerald-700',
    cancelled: 'bg-rose-100 text-rose-700',
  };
  return <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${map[status]}`}>{t(`appointments.status.${status}`)}</span>;
};

export default function AppointmentsPage() {
  const { t } = useI18n();
  const { appointments, clients, addAppointment, updateAppointment, deleteAppointment } = useStore();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Appointment | null>(null);
  const [form, setForm] = useState<Omit<Appointment, 'id'>>(emptyApt);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const openAdd = () => { setEditing(null); setForm(emptyApt); setDialogOpen(true); };
  const openEdit = (a: Appointment) => { setEditing(a); const { id: _id, ...rest } = a; void _id; setForm(rest); setDialogOpen(true); };
  const submit = (e: React.FormEvent) => { e.preventDefault(); if (editing) updateAppointment(editing.id, form); else addAppointment(form); setDialogOpen(false); };

  const clientName = (id: string) => {
    const c = clients.find((x) => x.id === id);
    return c ? `${c.firstName} ${c.lastName}` : '—';
  };

  const sorted = useMemo(() =>
    [...appointments].sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time)),
  [appointments]);

  return (
    <div>
      <PageHeader
        title={t('appointments.title')}
        subtitle={t('appointments.subtitle')}
        action={<Button onClick={openAdd} className="gap-2"><Plus className="h-4 w-4" /> {t('appointments.add')}</Button>}
      />

      <div className="space-y-3">
        {sorted.length === 0 ? (
          <p className="py-12 text-center text-sm text-muted-foreground">{t('appointments.empty')}</p>
        ) : (
          sorted.map((a) => (
            <Card key={a.id} className="transition-shadow hover:shadow-md">
              <CardContent className="flex items-center justify-between p-4">
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 flex-col items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                    <CalendarDays className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-semibold">{clientName(a.clientId)}</p>
                    <p className="text-sm text-muted-foreground">{a.subject}</p>
                    <div className="mt-1 flex items-center gap-3 text-xs text-muted-foreground">
                      <span>{a.date}</span>
                      <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {a.time}</span>
                      {a.notes && <span>· {a.notes}</span>}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {statusBadge(a.status, t)}
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" onClick={() => openEdit(a)}><Pencil className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" onClick={() => setDeleteId(a.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto">
          <DialogHeader><DialogTitle>{editing ? t('appointments.edit') : t('appointments.add')}</DialogTitle></DialogHeader>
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
            <div className="grid grid-cols-2 gap-3">
              <div><Label>{t('common.date')}</Label><Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required /></div>
              <div><Label>{t('common.time')}</Label><Input type="time" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} required /></div>
            </div>
            <div><Label>{t('common.subject')}</Label><Input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} required /></div>
            <div><Label>{t('common.notes')}</Label><Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></div>
            <div>
              <Label>{t('common.status')}</Label>
              <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v as AppointmentStatus })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="scheduled">{t('appointments.status.scheduled')}</SelectItem>
                  <SelectItem value="completed">{t('appointments.status.completed')}</SelectItem>
                  <SelectItem value="cancelled">{t('appointments.status.cancelled')}</SelectItem>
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

      <ConfirmDialog open={!!deleteId} message={t('common.delete') + ' ?'} onConfirm={() => { if (deleteId) deleteAppointment(deleteId); setDeleteId(null); }} onCancel={() => setDeleteId(null)} />
    </div>
  );
}
