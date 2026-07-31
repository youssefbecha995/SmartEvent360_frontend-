'use client';

import React, { useState } from 'react';
import { Plus, Pencil, Trash2, Phone, Mail, UserCircle, MapPin } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import type { StaffMember, StaffRole, StaffStatus, StaffAvailability } from '@/lib/types';
import { SmartImage } from '@/lib/smart-image';
import { PageHeader, ConfirmDialog } from '@/components/shared';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import {
  Select, SelectTrigger, SelectValue, SelectContent, SelectItem,
} from '@/components/ui/select';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog';

const emptyStaff: Omit<StaffMember, 'id'> = {
  firstName: '', lastName: '', photo: '', role: 'sound_engineer', status: 'interne',
  phone: '', email: '', secondaryPhone: '', secondaryEmail: '', cin: '',
  street: '', city: '', postalCode: '', country: 'Tunisie',
  rate: 0, rateType: 'daily', availability: 'available',
  assignedEventIds: [], assignedQuoteIds: [],
};

export default function StaffPage() {
  const { t } = useI18n();
  const { staff, events, quotes, addStaff, updateStaff, deleteStaff } = useStore();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<StaffMember | null>(null);
  const [form, setForm] = useState<Omit<StaffMember, 'id'>>(emptyStaff);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | StaffStatus>('all');

  const openAdd = () => {
    setEditing(null);
    setForm(emptyStaff);
    setDialogOpen(true);
  };

  const openEdit = (s: StaffMember) => {
    setEditing(s);
    const { id: _id, ...rest } = s;
    void _id;
    setForm(rest);
    setDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editing) updateStaff(editing.id, form);
    else addStaff(form);
    setDialogOpen(false);
  };

  const filtered = filter === 'all' ? staff : staff.filter((s) => s.status === filter);

  const statusBadge = (status: StaffStatus) => {
    const map: Record<StaffStatus, string> = {
      interne: 'bg-blue-100 text-blue-700',
      externe: 'bg-amber-100 text-amber-700',
      freelance: 'bg-violet-100 text-violet-700',
    };
    return <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${map[status]}`}>{t(`staff.${status}`)}</span>;
  };

  const availBadge = (a: StaffAvailability) => {
    const map: Record<StaffAvailability, string> = {
      available: 'bg-emerald-100 text-emerald-700',
      busy: 'bg-amber-100 text-amber-700',
      unavailable: 'bg-rose-100 text-rose-700',
    };
    return <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${map[a]}`}>{t(`staff.${a}`)}</span>;
  };

  const eventName = (id: string) => events.find((e) => e.id === id)?.name || '—';
  const quoteTitle = (id: string) => quotes.find((q) => q.id === id)?.title || '—';

  return (
    <div>
      <PageHeader
        title={t('staff.title')}
        subtitle={t('staff.subtitle')}
        action={
          <Button onClick={openAdd} className="gap-2">
            <Plus className="h-4 w-4" /> {t('staff.add')}
          </Button>
        }
      />

      {/* Filter */}
      <div className="mb-4 flex gap-2">
        {(['all', 'interne', 'externe', 'freelance'] as const).map((f) => (
          <Button
            key={f}
            variant={filter === f ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilter(f)}
          >
            {f === 'all' ? t('common.all') : t(`staff.${f}`)}
          </Button>
        ))}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filtered.map((s) => (
          <Card key={s.id} className="overflow-hidden transition-shadow hover:shadow-md">
            <CardContent className="p-5">
              <div className="flex items-start gap-3">
                <SmartImage
                  src={s.photo}
                  alt={`${s.firstName} ${s.lastName}`}
                  className="h-16 w-16 rounded-full object-cover"
                  fallbackIcon={<UserCircle className="h-8 w-8" />}
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{s.firstName} {s.lastName}</p>
                  <p className="text-sm text-muted-foreground">{t(`staff.role.${s.role}`)}</p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {statusBadge(s.status)}
                    {availBadge(s.availability)}
                  </div>
                </div>
              </div>
              <div className="mt-3 space-y-1 text-sm">
                <p className="flex items-center gap-2 text-muted-foreground"><Phone className="h-3.5 w-3.5" /> {s.phone}</p>
                <p className="flex items-center gap-2 truncate text-muted-foreground"><Mail className="h-3.5 w-3.5" /> {s.email}</p>
                <p className="flex items-center gap-2 text-muted-foreground"><MapPin className="h-3.5 w-3.5" /> {s.city}, {s.country}</p>
              </div>
              <div className="mt-2 flex items-center justify-between">
                <span className="text-sm font-semibold">{s.rate} DT / {s.rateType === 'hourly' ? 'h' : 'j'}</span>
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon" onClick={() => openEdit(s)}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => setDeleteId(s.id)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </div>
              {(s.assignedEventIds.length > 0 || s.assignedQuoteIds.length > 0) && (
                <div className="mt-3 border-t pt-3">
                  <p className="mb-1 text-xs font-medium text-muted-foreground">{t('staff.assignments')}</p>
                  {s.assignedEventIds.length > 0 && (
                    <p className="text-xs text-muted-foreground">{t('staff.assignedEvents')}: {s.assignedEventIds.map(eventName).join(', ')}</p>
                  )}
                  {s.assignedQuoteIds.length > 0 && (
                    <p className="text-xs text-muted-foreground">{t('staff.assignedQuotes')}: {s.assignedQuoteIds.map(quoteTitle).join(', ')}</p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {filtered.length === 0 && (
        <p className="py-12 text-center text-sm text-muted-foreground">{t('common.noData')}</p>
      )}

      {/* Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? t('staff.edit') : t('staff.add')}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Section: Personal Info */}
            <div>
              <h3 className="mb-3 text-sm font-semibold text-primary">{t('staff.section.personal')}</h3>
              <div className="grid grid-cols-2 gap-3">
                <div><Label>{t('common.firstName')}</Label><Input value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} required /></div>
                <div><Label>{t('common.lastName')}</Label><Input value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} required /></div>
              </div>
              <div className="mt-3"><Label>{t('common.image')} URL</Label><Input value={form.photo} onChange={(e) => setForm({ ...form, photo: e.target.value })} placeholder="https://..." /></div>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <div>
                  <Label>{t('common.role')}</Label>
                  <Select value={form.role} onValueChange={(v) => setForm({ ...form, role: v as StaffRole })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {(['sound_engineer', 'dj', 'photographer', 'electrician', 'security', 'lighting', 'stage_manager', 'decorator', 'host'] as StaffRole[]).map((r) => (
                        <SelectItem key={r} value={r}>{t(`staff.role.${r}`)}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>{t('common.status')}</Label>
                  <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v as StaffStatus })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {(['interne', 'externe', 'freelance'] as StaffStatus[]).map((s) => (
                        <SelectItem key={s} value={s}>{t(`staff.${s}`)}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <div><Label>{t('staff.cin')}</Label><Input value={form.cin} onChange={(e) => setForm({ ...form, cin: e.target.value })} /></div>
                <div>
                  <Label>{t('staff.availability')}</Label>
                  <Select value={form.availability} onValueChange={(v) => setForm({ ...form, availability: v as StaffAvailability })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {(['available', 'busy', 'unavailable'] as StaffAvailability[]).map((a) => (
                        <SelectItem key={a} value={a}>{t(`staff.${a}`)}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <div><Label>{t('staff.rate')} (DT)</Label><Input type="number" value={form.rate} onChange={(e) => setForm({ ...form, rate: Number(e.target.value) })} required /></div>
                <div>
                  <Label>{t('common.type')}</Label>
                  <Select value={form.rateType} onValueChange={(v) => setForm({ ...form, rateType: v as 'hourly' | 'daily' })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="hourly">{t('staff.hourly')}</SelectItem>
                      <SelectItem value="daily">{t('staff.daily')}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* Section: Contact & Address */}
            <div className="border-t pt-4">
              <h3 className="mb-3 text-sm font-semibold text-primary">{t('staff.section.contact')}</h3>
              <div className="grid grid-cols-2 gap-3">
                <div><Label>{t('common.phone')}</Label><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required /></div>
                <div><Label>{t('common.email')}</Label><Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></div>
              </div>
              <div className="mt-3"><Label>{t('staff.address')}</Label><Input value={form.street} onChange={(e) => setForm({ ...form, street: e.target.value })} /></div>
              <div className="mt-3 grid grid-cols-3 gap-3">
                <div><Label>{t('staff.city')}</Label><Input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} /></div>
                <div><Label>{t('staff.postalCode')}</Label><Input value={form.postalCode} onChange={(e) => setForm({ ...form, postalCode: e.target.value })} /></div>
                <div><Label>{t('staff.country')}</Label><Input value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} /></div>
              </div>
            </div>

            {/* Section: Secondary Contacts */}
            <div className="border-t pt-4">
              <h3 className="mb-3 text-sm font-semibold text-primary">{t('staff.section.secondary')}</h3>
              <div className="grid grid-cols-2 gap-3">
                <div><Label>{t('staff.secondaryPhone')} ({t('common.optional')})</Label><Input value={form.secondaryPhone} onChange={(e) => setForm({ ...form, secondaryPhone: e.target.value })} /></div>
                <div><Label>{t('staff.secondaryEmail')} ({t('common.optional')})</Label><Input type="email" value={form.secondaryEmail} onChange={(e) => setForm({ ...form, secondaryEmail: e.target.value })} /></div>
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>{t('common.cancel')}</Button>
              <Button type="submit">{t('common.save')}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!deleteId}
        message={t('common.delete') + ' ?'}
        onConfirm={() => { if (deleteId) deleteStaff(deleteId); setDeleteId(null); }}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
