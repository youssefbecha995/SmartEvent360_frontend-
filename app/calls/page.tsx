'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Plus, Pencil, Trash2, Phone, Play, Pause, Search, Volume2 } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import type { CallRecord } from '@/lib/types';
import { PageHeader, ConfirmDialog } from '@/components/shared';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import {
  Select, SelectTrigger, SelectValue, SelectContent, SelectItem,
} from '@/components/ui/select';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog';

const emptyCall: Omit<CallRecord, 'id'> = {
  clientId: '', date: new Date().toISOString().slice(0, 10), time: '10:00', duration: 0, subject: '', notes: '', audioUrl: '',
};

function AudioPlayer({ url }: { url: string }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const onTime = () => setProgress((audio.currentTime / (audio.duration || 1)) * 100);
    const onMeta = () => setDuration(audio.duration);
    const onEnd = () => { setPlaying(false); setProgress(0); };
    audio.addEventListener('timeupdate', onTime);
    audio.addEventListener('loadedmetadata', onMeta);
    audio.addEventListener('ended', onEnd);
    return () => {
      audio.removeEventListener('timeupdate', onTime);
      audio.removeEventListener('loadedmetadata', onMeta);
      audio.removeEventListener('ended', onEnd);
    };
  }, []);

  const toggle = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) { audio.pause(); setPlaying(false); }
    else { audio.play(); setPlaying(true); }
  };

  const seek = (e: React.MouseEvent<HTMLDivElement>) => {
    const audio = audioRef.current;
    if (!audio || !duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const pct = (e.clientX - rect.left) / rect.width;
    audio.currentTime = pct * audio.duration;
    setProgress(pct * 100);
  };

  const fmt = (s: number) => {
    if (!s || isNaN(s)) return '0:00';
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${m}:${sec.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex items-center gap-3 rounded-md bg-muted/50 p-2">
      <Button type="button" size="icon" variant="default" className="h-9 w-9 shrink-0" onClick={toggle}>
        {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
      </Button>
      <div className="flex-1">
        <div className="h-1.5 cursor-pointer rounded-full bg-muted" onClick={seek}>
          <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${progress}%` }} />
        </div>
        <div className="mt-1 flex justify-between text-[11px] text-muted-foreground">
          <span>{fmt(audioRef.current?.currentTime || 0)}</span>
          <span>{fmt(duration)}</span>
        </div>
      </div>
      <Volume2 className="h-4 w-4 text-muted-foreground" />
      <audio ref={audioRef} src={url} preload="metadata" />
    </div>
  );
}

export default function CallsPage() {
  const { t } = useI18n();
  const { calls, clients, addCall, updateCall, deleteCall } = useStore();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<CallRecord | null>(null);
  const [form, setForm] = useState<Omit<CallRecord, 'id'>>(emptyCall);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const openAdd = () => { setEditing(null); setForm(emptyCall); setDialogOpen(true); };
  const openEdit = (c: CallRecord) => { setEditing(c); const { id: _id, ...rest } = c; void _id; setForm(rest); setDialogOpen(true); };
  const submit = (e: React.FormEvent) => { e.preventDefault(); if (editing) updateCall(editing.id, form); else addCall(form); setDialogOpen(false); };

  const clientName = (id: string) => {
    const c = clients.find((x) => x.id === id);
    return c ? `${c.firstName} ${c.lastName}` : '—';
  };

  const filtered = calls.filter((c) =>
    `${clientName(c.clientId)} ${c.subject}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <PageHeader
        title={t('calls.title')}
        subtitle={t('calls.subtitle')}
        action={<Button onClick={openAdd} className="gap-2"><Plus className="h-4 w-4" /> {t('calls.add')}</Button>}
      />

      <div className="relative mb-4 max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t('calls.filter')} className="pl-9" />
      </div>

      <div className="space-y-4">
        {filtered.map((c) => (
          <Card key={c.id} className="transition-shadow hover:shadow-md">
            <CardContent className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                    <Phone className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-semibold">{clientName(c.clientId)}</p>
                    <p className="text-sm text-muted-foreground">{c.subject}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">{c.date} {t('common.time')}: {c.time} · {t('calls.duration')}: {c.duration} min</p>
                  </div>
                </div>
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon" onClick={() => openEdit(c)}><Pencil className="h-4 w-4" /></Button>
                  <Button variant="ghost" size="icon" onClick={() => setDeleteId(c.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                </div>
              </div>
              {c.notes && <p className="mt-3 rounded-md bg-muted/40 p-2 text-sm">{c.notes}</p>}
              {c.audioUrl ? (
                <div className="mt-3">
                  <p className="mb-1.5 text-xs font-medium text-muted-foreground">{t('calls.player')}</p>
                  <AudioPlayer url={c.audioUrl} />
                </div>
              ) : (
                <p className="mt-3 text-xs text-muted-foreground">{t('calls.noAudio')}</p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
      {filtered.length === 0 && <p className="py-12 text-center text-sm text-muted-foreground">{t('common.noData')}</p>}

      {/* Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto">
          <DialogHeader><DialogTitle>{editing ? t('calls.edit') : t('calls.add')}</DialogTitle></DialogHeader>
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
            <div className="grid grid-cols-3 gap-3">
              <div><Label>{t('common.date')}</Label><Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required /></div>
              <div><Label>{t('common.time')}</Label><Input type="time" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} required /></div>
              <div><Label>{t('calls.duration')}</Label><Input type="number" value={form.duration} onChange={(e) => setForm({ ...form, duration: Number(e.target.value) })} required /></div>
            </div>
            <div><Label>{t('common.subject')}</Label><Input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} required /></div>
            <div><Label>{t('common.notes')}</Label><Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></div>
            <div>
              <Label>{t('calls.audioUrl')}</Label>
              <Input value={form.audioUrl} onChange={(e) => setForm({ ...form, audioUrl: e.target.value })} placeholder="https://...mp3" />
              <p className="mt-1 text-xs text-muted-foreground">{t('calls.audioFile')}</p>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>{t('common.cancel')}</Button>
              <Button type="submit">{t('common.save')}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog open={!!deleteId} message={t('common.delete') + ' ?'} onConfirm={() => { if (deleteId) deleteCall(deleteId); setDeleteId(null); }} onCancel={() => setDeleteId(null)} />
    </div>
  );
}
