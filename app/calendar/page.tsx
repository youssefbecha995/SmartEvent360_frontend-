'use client';

import React, { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, Plus, Clock, User, MapPin } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import type { EventItem, EventStatus } from '@/lib/types';
import { PageHeader } from '@/components/shared';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import {
  Select, SelectTrigger, SelectValue, SelectContent, SelectItem,
} from '@/components/ui/select';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog';

type ViewMode = 'month' | 'week' | 'day';

const WEEK_DAYS_FR = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
const WEEK_DAYS_EN = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const MONTHS_FR = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
const MONTHS_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const statusColor: Record<EventStatus, string> = {
  pending: 'bg-amber-100 text-amber-700 border-amber-200',
  confirmed: 'bg-blue-100 text-blue-700 border-blue-200',
  ongoing: 'bg-violet-100 text-violet-700 border-violet-200',
  completed: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  cancelled: 'bg-rose-100 text-rose-700 border-rose-200',
};

const emptyEvent: Omit<EventItem, 'id'> = {
  name: '', date: new Date().toISOString().slice(0, 10), startTime: '10:00', endTime: '18:00',
  location: '', clientId: '', status: 'confirmed', staffIds: [], packIds: [], amount: 0,
};

export default function CalendarPage() {
  const { t, lang } = useI18n();
  const { events, clients, packs, settings, addEvent } = useStore();
  const [view, setView] = useState<ViewMode>('month');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState<Omit<EventItem, 'id'>>(emptyEvent);

  const weekDays = lang === 'fr' ? WEEK_DAYS_FR : WEEK_DAYS_EN;
  const months = lang === 'fr' ? MONTHS_FR : MONTHS_EN;

  const clientName = (id?: string) => {
    if (!id) return '—';
    const c = clients.find((x) => x.id === id);
    return c ? `${c.firstName} ${c.lastName}` : '—';
  };

  const eventsByDate = useMemo(() => {
    const map: Record<string, EventItem[]> = {};
    events.forEach((e) => {
      if (!map[e.date]) map[e.date] = [];
      map[e.date].push(e);
    });
    return map;
  }, [events]);

  // Month view helpers
  const startOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
  const endOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
  const startOffset = (startOfMonth.getDay() + 6) % 7; // Monday = 0
  const daysInMonth = endOfMonth.getDate();
  const totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7;

  const monthDays = useMemo(() => {
    const days: { date: Date | null; dateStr: string }[] = [];
    for (let i = 0; i < totalCells; i++) {
      const dayNum = i - startOffset + 1;
      if (dayNum < 1 || dayNum > daysInMonth) {
        days.push({ date: null, dateStr: '' });
      } else {
        const d = new Date(currentDate.getFullYear(), currentDate.getMonth(), dayNum);
        days.push({ date: d, dateStr: d.toISOString().slice(0, 10) });
      }
    }
    return days;
  }, [currentDate, startOffset, daysInMonth, totalCells]);

  // Week view helpers
  const weekStart = useMemo(() => {
    const d = new Date(currentDate);
    const offset = (d.getDay() + 6) % 7;
    d.setDate(d.getDate() - offset);
    d.setHours(0, 0, 0, 0);
    return d;
  }, [currentDate]);

  const weekDaysList = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(weekStart);
      d.setDate(d.getDate() + i);
      return d;
    });
  }, [weekStart]);

  const todayStr = new Date().toISOString().slice(0, 10);

  const openAddOnDate = (dateStr: string) => {
    setForm({ ...emptyEvent, date: dateStr });
    setDialogOpen(true);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    addEvent(form);
    setDialogOpen(false);
  };

  const navigate = (dir: -1 | 1) => {
    const d = new Date(currentDate);
    if (view === 'month') d.setMonth(d.getMonth() + dir);
    else if (view === 'week') d.setDate(d.getDate() + dir * 7);
    else d.setDate(d.getDate() + dir);
    setCurrentDate(d);
  };

  const headerLabel = useMemo(() => {
    if (view === 'month') return `${months[currentDate.getMonth()]} ${currentDate.getFullYear()}`;
    if (view === 'week') {
      const end = new Date(weekStart);
      end.setDate(end.getDate() + 6);
      return `${weekStart.getDate()} ${months[weekStart.getMonth()]} - ${end.getDate()} ${months[end.getMonth()]} ${end.getFullYear()}`;
    }
    return `${currentDate.getDate()} ${months[currentDate.getMonth()]} ${currentDate.getFullYear()}`;
  }, [view, currentDate, weekStart, months]);

  return (
    <div>
      <PageHeader title={t('calendar.title')} subtitle={t('calendar.subtitle')} />

      {/* Controls */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" onClick={() => navigate(-1)}><ChevronLeft className="h-4 w-4" /></Button>
          <Button variant="outline" size="sm" onClick={() => setCurrentDate(new Date())}>{t('calendar.today')}</Button>
          <Button variant="outline" size="icon" onClick={() => navigate(1)}><ChevronRight className="h-4 w-4" /></Button>
          <h2 className="ml-2 text-lg font-semibold">{headerLabel}</h2>
        </div>
        <div className="flex gap-2">
          {(['month', 'week', 'day'] as ViewMode[]).map((v) => (
            <Button key={v} variant={view === v ? 'default' : 'outline'} size="sm" onClick={() => setView(v)}>
              {t(`calendar.${v}`)}
            </Button>
          ))}
        </div>
      </div>

      {/* Month view */}
      {view === 'month' && (
        <Card>
          <CardContent className="p-4">
            <div className="grid grid-cols-7 gap-1">
              {weekDays.map((d) => (
                <div key={d} className="pb-2 text-center text-xs font-semibold text-muted-foreground">{d}</div>
              ))}
              {monthDays.map((cell, i) => {
                const isToday = cell.dateStr === todayStr;
                const dayEvents = cell.dateStr ? eventsByDate[cell.dateStr] || [] : [];
                return (
                  <div
                    key={i}
                    onClick={() => cell.date && openAddOnDate(cell.dateStr)}
                    className={cn(
                      'min-h-[90px] cursor-pointer rounded-md border p-1.5 transition-colors hover:bg-accent',
                      !cell.date && 'bg-muted/30',
                      isToday && 'border-primary bg-primary/5'
                    )}
                  >
                    {cell.date && (
                      <>
                        <span className={cn('text-xs font-medium', isToday ? 'text-primary' : 'text-muted-foreground')}>
                          {cell.date.getDate()}
                        </span>
                        <div className="mt-1 space-y-0.5">
                          {dayEvents.slice(0, 3).map((e) => (
                            <div key={e.id} className={cn('truncate rounded px-1 py-0.5 text-[10px] font-medium border', statusColor[e.status])}>
                              {e.startTime} {e.name}
                            </div>
                          ))}
                          {dayEvents.length > 3 && (
                            <p className="px-1 text-[10px] text-muted-foreground">+{dayEvents.length - 3}</p>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Week view */}
      {view === 'week' && (
        <Card>
          <CardContent className="p-4">
            <div className="grid grid-cols-7 gap-2">
              {weekDaysList.map((d, i) => {
                const dateStr = d.toISOString().slice(0, 10);
                const isToday = dateStr === todayStr;
                const dayEvents = eventsByDate[dateStr] || [];
                return (
                  <div key={i} className="min-h-[300px]">
                    <div
                      onClick={() => openAddOnDate(dateStr)}
                      className={cn('mb-2 cursor-pointer rounded-md border p-2 text-center transition-colors hover:bg-accent', isToday && 'border-primary bg-primary/5')}
                    >
                      <p className="text-xs font-semibold text-muted-foreground">{weekDays[i]}</p>
                      <p className={cn('text-lg font-bold', isToday && 'text-primary')}>{d.getDate()}</p>
                    </div>
                    <div className="space-y-1.5">
                      {dayEvents.map((e) => (
                        <div key={e.id} className={cn('rounded-md border p-2 text-xs', statusColor[e.status])}>
                          <p className="font-semibold">{e.name}</p>
                          <p className="flex items-center gap-1 mt-0.5"><Clock className="h-3 w-3" /> {e.startTime} - {e.endTime}</p>
                          <p className="flex items-center gap-1 mt-0.5"><User className="h-3 w-3" /> {clientName(e.clientId)}</p>
                          <p className="flex items-center gap-1 mt-0.5"><MapPin className="h-3 w-3" /> {e.location}</p>
                        </div>
                      ))}
                      {dayEvents.length === 0 && (
                        <p className="py-4 text-center text-[11px] text-muted-foreground">{t('calendar.free')}</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Day view */}
      {view === 'day' && (
        <Card>
          <CardContent className="p-4">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold">
                {weekDays[(currentDate.getDay() + 6) % 7]} {currentDate.getDate()} {months[currentDate.getMonth()]} {currentDate.getFullYear()}
              </h3>
              <Button size="sm" variant="outline" className="gap-1.5" onClick={() => openAddOnDate(currentDate.toISOString().slice(0, 10))}>
                <Plus className="h-3.5 w-3.5" /> {t('calendar.addEvent')}
              </Button>
            </div>
            <div className="space-y-2">
              {Array.from({ length: 24 }, (_, h) => {
                const hourStr = `${h.toString().padStart(2, '0')}:00`;
                const dateStr = currentDate.toISOString().slice(0, 10);
                const hourEvents = (eventsByDate[dateStr] || []).filter((e) => parseInt(e.startTime) <= h && parseInt(e.endTime) > h);
                return (
                  <div key={h} className="flex gap-3">
                    <div className="w-12 shrink-0 pt-1 text-xs font-medium text-muted-foreground">{hourStr}</div>
                    <div
                      onClick={() => openAddOnDate(dateStr)}
                      className={cn('min-h-[40px] flex-1 cursor-pointer rounded-md border p-1.5 transition-colors hover:bg-accent', hourEvents.length > 0 ? 'bg-muted/30' : '')}
                    >
                      {hourEvents.map((e) => (
                        <div key={e.id} className={cn('rounded px-2 py-1 text-xs border', statusColor[e.status])}>
                          <span className="font-semibold">{e.startTime} - {e.endTime}</span> · {e.name} · {clientName(e.clientId)}
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Add event dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto">
          <DialogHeader><DialogTitle>{t('calendar.addEvent')}</DialogTitle></DialogHeader>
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
    </div>
  );
}
