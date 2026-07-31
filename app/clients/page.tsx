'use client';

import React, { useState, useMemo } from 'react';
import {
  Plus, Pencil, Trash2, Eye, Mail, Phone, MapPin, Building2, IdCard, Search, Star, UserCircle,
} from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import type { Client, ClientStatus, Payment, PaymentMethod, PaymentStatus } from '@/lib/types';
import { PageHeader, ConfirmDialog } from '@/components/shared';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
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
  Sheet, SheetContent, SheetHeader, SheetTitle,
} from '@/components/ui/sheet';

const emptyClient: Omit<Client, 'id'> = {
  firstName: '', lastName: '', email: '', secondaryEmail: '', phone: '', secondaryPhone: '',
  street: '', city: '', postalCode: '', country: 'Tunisie', cin: '', company: '', occupation: '', notes: '', status: 'prospect',
};

const statusBadge = (status: ClientStatus, t: (k: string) => string) => {
  const map: Record<ClientStatus, string> = {
    active: 'bg-blue-100 text-blue-700',
    vip: 'bg-amber-100 text-amber-700',
    prospect: 'bg-gray-100 text-gray-700',
  };
  return <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${map[status]}`}>
    {status === 'vip' && <Star className="h-3 w-3" />}
    {t(`clients.status.${status}`)}
  </span>;
};

const payStatusBadge = (status: PaymentStatus, t: (k: string) => string) => {
  const map: Record<PaymentStatus, string> = {
    paid: 'bg-emerald-100 text-emerald-700',
    pending: 'bg-amber-100 text-amber-700',
    late: 'bg-rose-100 text-rose-700',
  };
  const label = status === 'paid' ? t('clients.payments') : status === 'pending' ? t('quotes.status.pending') : t('quotes.status.refused');
  return <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${map[status]}`}>{label}</span>;
};

export default function ClientsPage() {
  const { t } = useI18n();
  const { clients, payments, calls, appointments, quotes, addClient, updateClient, deleteClient, addPayment, deletePayment } = useStore();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Client | null>(null);
  const [form, setForm] = useState<Omit<Client, 'id'>>(emptyClient);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ClientStatus>('all');
  const [viewClient, setViewClient] = useState<Client | null>(null);

  // Payment dialog
  const [payDialog, setPayDialog] = useState(false);
  const [payForm, setPayForm] = useState<Omit<Payment, 'id'>>({
    clientId: '', date: new Date().toISOString().slice(0, 10), amount: 0, method: 'cash', status: 'pending', quoteId: '', receipt: '',
  });

  const openAdd = () => { setEditing(null); setForm(emptyClient); setDialogOpen(true); };
  const openEdit = (c: Client) => { setEditing(c); const { id: _id, ...rest } = c; void _id; setForm(rest); setDialogOpen(true); };
  const submit = (e: React.FormEvent) => { e.preventDefault(); if (editing) updateClient(editing.id, form); else addClient(form); setDialogOpen(false); };

  const filtered = useMemo(() => clients.filter((c) => {
    const matchSearch = `${c.firstName} ${c.lastName} ${c.email} ${c.company || ''}`.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || c.status === statusFilter;
    return matchSearch && matchStatus;
  }), [clients, search, statusFilter]);

  const clientPayments = (id: string) => payments.filter((p) => p.clientId === id).sort((a, b) => b.date.localeCompare(a.date));
  const clientCalls = (id: string) => calls.filter((c) => c.clientId === id).sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
  const clientApts = (id: string) => appointments.filter((a) => a.clientId === id).sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
  const quoteTitle = (id?: string) => (id ? quotes.find((q) => q.id === id)?.title || '—' : '—');

  const openAddPayment = (clientId: string) => {
    setPayForm({ ...payForm, clientId });
    setPayDialog(true);
  };
  const submitPayment = (e: React.FormEvent) => {
    e.preventDefault();
    addPayment(payForm);
    setPayDialog(false);
    setPayForm({ clientId: '', date: new Date().toISOString().slice(0, 10), amount: 0, method: 'cash', status: 'pending', quoteId: '', receipt: '' });
  };

  return (
    <div>
      <PageHeader
        title={t('clients.title')}
        subtitle={t('clients.subtitle')}
        action={<Button onClick={openAdd} className="gap-2"><Plus className="h-4 w-4" /> {t('clients.add')}</Button>}
      />

      {/* Search + filter */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t('common.search')} className="pl-9" />
        </div>
        <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as 'all' | ClientStatus)}>
          <SelectTrigger className="w-full sm:w-48"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('common.all')}</SelectItem>
            <SelectItem value="active">{t('clients.status.active')}</SelectItem>
            <SelectItem value="vip">{t('clients.status.vip')}</SelectItem>
            <SelectItem value="prospect">{t('clients.status.prospect')}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((c) => (
          <Card key={c.id} className="cursor-pointer transition-shadow hover:shadow-md" >
            <CardContent className="p-5" onClick={() => setViewClient(c)}>
              <div className="flex items-start gap-3">
                <Avatar className="h-12 w-12">
                  <AvatarImage src="" />
                  <AvatarFallback className="bg-primary/10 text-primary">
                    {c.firstName[0]}{c.lastName[0]}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{c.firstName} {c.lastName}</p>
                  {c.company && <p className="truncate text-xs text-muted-foreground">{c.company}</p>}
                  <div className="mt-1.5">{statusBadge(c.status, t)}</div>
                </div>
              </div>
              <div className="mt-3 space-y-1 text-sm text-muted-foreground">
                <p className="flex items-center gap-2 truncate"><Mail className="h-3.5 w-3.5" /> {c.email}</p>
                <p className="flex items-center gap-2"><Phone className="h-3.5 w-3.5" /> {c.phone}</p>
                <p className="flex items-center gap-2"><MapPin className="h-3.5 w-3.5" /> {c.city}, {c.country}</p>
              </div>
              <div className="mt-3 flex items-center justify-between border-t pt-3">
                <Button variant="ghost" size="sm" className="gap-1.5" onClick={(e) => { e.stopPropagation(); setViewClient(c); }}>
                  <Eye className="h-4 w-4" /> {t('clients.view')}
                </Button>
                <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                  <Button variant="ghost" size="icon" onClick={() => openEdit(c)}><Pencil className="h-4 w-4" /></Button>
                  <Button variant="ghost" size="icon" onClick={() => setDeleteId(c.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      {filtered.length === 0 && <p className="py-12 text-center text-sm text-muted-foreground">{t('common.noData')}</p>}

      {/* Edit/Add Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogHeader><DialogTitle>{editing ? t('clients.edit') : t('clients.add')}</DialogTitle></DialogHeader>
          <form onSubmit={submit} className="space-y-5">
            {/* Section: Personal Info */}
            <div>
              <h3 className="mb-3 text-sm font-semibold text-primary">{t('clients.section.personal')}</h3>
              <div className="grid grid-cols-2 gap-3">
                <div><Label>{t('common.firstName')}</Label><Input value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} required /></div>
                <div><Label>{t('common.lastName')}</Label><Input value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} required /></div>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <div><Label>{t('clients.company')}</Label><Input value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} /></div>
                <div><Label>{t('clients.occupation')}</Label><Input value={form.occupation} onChange={(e) => setForm({ ...form, occupation: e.target.value })} /></div>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <div><Label>{t('clients.cin')}</Label><Input value={form.cin} onChange={(e) => setForm({ ...form, cin: e.target.value })} /></div>
                <div>
                  <Label>{t('common.status')}</Label>
                  <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v as ClientStatus })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">{t('clients.status.active')}</SelectItem>
                      <SelectItem value="vip">{t('clients.status.vip')}</SelectItem>
                      <SelectItem value="prospect">{t('clients.status.prospect')}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* Section: Contact & Address */}
            <div className="border-t pt-4">
              <h3 className="mb-3 text-sm font-semibold text-primary">{t('clients.section.contact')}</h3>
              <div className="grid grid-cols-2 gap-3">
                <div><Label>{t('common.email')}</Label><Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></div>
                <div><Label>{t('common.phone')}</Label><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required /></div>
              </div>
              <div className="mt-3"><Label>{t('clients.address')}</Label><Input value={form.street} onChange={(e) => setForm({ ...form, street: e.target.value })} /></div>
              <div className="mt-3 grid grid-cols-3 gap-3">
                <div><Label>{t('clients.city')}</Label><Input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} /></div>
                <div><Label>{t('clients.postalCode')}</Label><Input value={form.postalCode} onChange={(e) => setForm({ ...form, postalCode: e.target.value })} /></div>
                <div><Label>{t('clients.country')}</Label><Input value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} /></div>
              </div>
            </div>

            {/* Section: Secondary Contacts */}
            <div className="border-t pt-4">
              <h3 className="mb-3 text-sm font-semibold text-primary">{t('clients.section.secondary')}</h3>
              <div className="grid grid-cols-2 gap-3">
                <div><Label>{t('clients.secondaryEmail')} ({t('common.optional')})</Label><Input type="email" value={form.secondaryEmail} onChange={(e) => setForm({ ...form, secondaryEmail: e.target.value })} /></div>
                <div><Label>{t('clients.secondaryPhone')} ({t('common.optional')})</Label><Input value={form.secondaryPhone} onChange={(e) => setForm({ ...form, secondaryPhone: e.target.value })} /></div>
              </div>
            </div>

            <div className="border-t pt-4"><Label>{t('common.notes')}</Label><Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>{t('common.cancel')}</Button>
              <Button type="submit">{t('common.save')}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Client detail sheet */}
      <Sheet open={!!viewClient} onOpenChange={(o) => !o && setViewClient(null)}>
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-2xl">
          {viewClient && (
            <>
              <SheetHeader className="border-b">
                <div className="flex items-center gap-3">
                  <Avatar className="h-14 w-14">
                    <AvatarFallback className="bg-primary/10 text-lg text-primary">
                      {viewClient.firstName[0]}{viewClient.lastName[0]}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <SheetTitle className="text-xl">{viewClient.firstName} {viewClient.lastName}</SheetTitle>
                    {statusBadge(viewClient.status, t)}
                  </div>
                </div>
              </SheetHeader>
              <div className="p-6">
                <Tabs defaultValue="info">
                  <TabsList className="w-full">
                    <TabsTrigger value="info" className="flex-1">{t('clients.tab.info')}</TabsTrigger>
                    <TabsTrigger value="payments" className="flex-1">{t('clients.tab.payments')}</TabsTrigger>
                    <TabsTrigger value="calls" className="flex-1">{t('clients.tab.calls')}</TabsTrigger>
                  </TabsList>

                  {/* Info */}
                  <TabsContent value="info" className="space-y-4">
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <InfoRow icon={<Mail className="h-4 w-4" />} label={t('common.email')} value={viewClient.email} />
                      <InfoRow icon={<Mail className="h-4 w-4" />} label={t('clients.secondaryEmail')} value={viewClient.secondaryEmail || '—'} />
                      <InfoRow icon={<Phone className="h-4 w-4" />} label={t('common.phone')} value={viewClient.phone} />
                      <InfoRow icon={<Phone className="h-4 w-4" />} label={t('clients.secondaryPhone')} value={viewClient.secondaryPhone || '—'} />
                      <InfoRow icon={<MapPin className="h-4 w-4" />} label={t('clients.address')} value={`${viewClient.street}, ${viewClient.city} ${viewClient.postalCode}`} />
                      <InfoRow icon={<MapPin className="h-4 w-4" />} label={t('clients.country')} value={viewClient.country} />
                      <InfoRow icon={<IdCard className="h-4 w-4" />} label={t('clients.cin')} value={viewClient.cin} />
                      <InfoRow icon={<Building2 className="h-4 w-4" />} label={t('clients.company')} value={viewClient.company || '—'} />
                      <InfoRow icon={<UserCircle className="h-4 w-4" />} label={t('clients.occupation')} value={viewClient.occupation || '—'} />
                    </div>
                    {viewClient.notes && (
                      <div className="rounded-md border p-3">
                        <p className="mb-1 text-xs font-medium text-muted-foreground">{t('common.notes')}</p>
                        <p className="text-sm">{viewClient.notes}</p>
                      </div>
                    )}
                  </TabsContent>

                  {/* Payments */}
                  <TabsContent value="payments">
                    <div className="mb-3 flex items-center justify-between">
                      <h3 className="text-sm font-semibold">{t('clients.payments')}</h3>
                      <Button size="sm" variant="outline" className="gap-1.5" onClick={() => openAddPayment(viewClient.id)}>
                        <Plus className="h-3.5 w-3.5" /> {t('common.add')}
                      </Button>
                    </div>
                    {clientPayments(viewClient.id).length > 0 ? (
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>{t('common.date')}</TableHead>
                            <TableHead>{t('common.amount')}</TableHead>
                            <TableHead>{t('clients.paymentMethod')}</TableHead>
                            <TableHead>{t('clients.paymentStatus')}</TableHead>
                            <TableHead>{t('clients.associatedQuote')}</TableHead>
                            <TableHead>{t('clients.receipt')}</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {clientPayments(viewClient.id).map((p) => (
                            <TableRow key={p.id}>
                              <TableCell className="text-sm">{p.date}</TableCell>
                              <TableCell className="font-medium">{p.amount.toLocaleString()} DT</TableCell>
                              <TableCell className="text-sm capitalize">{p.method}</TableCell>
                              <TableCell>{payStatusBadge(p.status, t)}</TableCell>
                              <TableCell className="text-sm">{quoteTitle(p.quoteId)}</TableCell>
                              <TableCell className="text-sm">{p.receipt || '—'}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    ) : (
                      <p className="py-8 text-center text-sm text-muted-foreground">{t('clients.noPayments')}</p>
                    )}
                  </TabsContent>

                  {/* Calls & Appointments */}
                  <TabsContent value="calls" className="space-y-4">
                    <div>
                      <h3 className="mb-2 text-sm font-semibold">{t('clients.calls')}</h3>
                      {clientCalls(viewClient.id).length > 0 ? (
                        <div className="space-y-2">
                          {clientCalls(viewClient.id).map((c) => (
                            <div key={c.id} className="rounded-md border p-3">
                              <div className="flex items-center justify-between">
                                <p className="text-sm font-medium">{c.subject}</p>
                                <span className="text-xs text-muted-foreground">{c.date} {c.time}</span>
                              </div>
                              <p className="mt-1 text-xs text-muted-foreground">{t('calls.duration')}: {c.duration} min</p>
                              {c.notes && <p className="mt-1 text-sm">{c.notes}</p>}
                            </div>
                          ))}
                        </div>
                      ) : <p className="py-4 text-center text-sm text-muted-foreground">{t('clients.noCalls')}</p>}
                    </div>
                    <div>
                      <h3 className="mb-2 text-sm font-semibold">{t('clients.appointments')}</h3>
                      {clientApts(viewClient.id).length > 0 ? (
                        <div className="space-y-2">
                          {clientApts(viewClient.id).map((a) => (
                            <div key={a.id} className="rounded-md border p-3">
                              <div className="flex items-center justify-between">
                                <p className="text-sm font-medium">{a.subject}</p>
                                <span className="text-xs text-muted-foreground">{a.date} {a.time}</span>
                              </div>
                              {a.notes && <p className="mt-1 text-sm text-muted-foreground">{a.notes}</p>}
                            </div>
                          ))}
                        </div>
                      ) : <p className="py-4 text-center text-sm text-muted-foreground">{t('clients.noAppointments')}</p>}
                    </div>
                  </TabsContent>
                </Tabs>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      {/* Payment dialog */}
      <Dialog open={payDialog} onOpenChange={setPayDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>{t('clients.payments')}</DialogTitle></DialogHeader>
          <form onSubmit={submitPayment} className="space-y-3">
            <div><Label>{t('common.amount')} (DT)</Label><Input type="number" value={payForm.amount} onChange={(e) => setPayForm({ ...payForm, amount: Number(e.target.value) })} required /></div>
            <div><Label>{t('common.date')}</Label><Input type="date" value={payForm.date} onChange={(e) => setPayForm({ ...payForm, date: e.target.value })} required /></div>
            <div>
              <Label>{t('clients.paymentMethod')}</Label>
              <Select value={payForm.method} onValueChange={(v) => setPayForm({ ...payForm, method: v as PaymentMethod })}>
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
              <Label>{t('clients.paymentStatus')}</Label>
              <Select value={payForm.status} onValueChange={(v) => setPayForm({ ...payForm, status: v as PaymentStatus })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="paid">{t('clients.payments')}</SelectItem>
                  <SelectItem value="pending">{t('quotes.status.pending')}</SelectItem>
                  <SelectItem value="late">{t('quotes.status.refused')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div><Label>{t('clients.receipt')}</Label><Input value={payForm.receipt} onChange={(e) => setPayForm({ ...payForm, receipt: e.target.value })} /></div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setPayDialog(false)}>{t('common.cancel')}</Button>
              <Button type="submit">{t('common.save')}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog open={!!deleteId} message={t('common.delete') + ' ?'} onConfirm={() => { if (deleteId) deleteClient(deleteId); setDeleteId(null); }} onCancel={() => setDeleteId(null)} />
    </div>
  );
}

function InfoRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-start gap-2">
      <span className="mt-0.5 text-muted-foreground">{icon}</span>
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-sm font-medium">{value}</p>
      </div>
    </div>
  );
}
