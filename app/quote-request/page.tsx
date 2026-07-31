'use client';

import React, { useState } from 'react';
import { Upload, Mail, CheckCircle2, FileText, Phone } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { PageHeader } from '@/components/shared';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

export default function QuoteRequestPage() {
  const { t } = useI18n();
  const { quoteRequests, addQuoteRequest } = useStore();
  const [form, setForm] = useState({
    clientName: '', email: '', phone: '', eventDate: '', message: '', attachmentName: '',
  });
  const [submitted, setSubmitted] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    addQuoteRequest({
      ...form,
      eventDate: form.eventDate || undefined,
      submittedAt: new Date().toISOString(),
    });
    setSubmitted(true);
    setForm({ clientName: '', email: '', phone: '', eventDate: '', message: '', attachmentName: '' });
    setTimeout(() => setSubmitted(false), 6000);
  };

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setForm({ ...form, attachmentName: file.name });
  };

  return (
    <div>
      <PageHeader title={t('quoteRequest.title')} subtitle={t('quoteRequest.subtitle')} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Form */}
        <Card>
          <CardHeader>
            <CardTitle>{t('quoteRequest.title')}</CardTitle>
            <CardDescription>{t('quoteRequest.subtitle')}</CardDescription>
          </CardHeader>
          <CardContent>
            {submitted && (
              <div className="mb-4 flex items-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
                <CheckCircle2 className="h-4 w-4" />
                <span>{t('quoteRequest.confirmation')} <strong>{form.email || '...'}</strong></span>
              </div>
            )}
            <form onSubmit={submit} className="space-y-4">
              <div><Label>{t('quoteRequest.clientName')}</Label><Input value={form.clientName} onChange={(e) => setForm({ ...form, clientName: e.target.value })} required /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label>{t('common.email')}</Label><Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></div>
                <div><Label>{t('common.phone')}</Label><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required /></div>
              </div>
              <div><Label>{t('quoteRequest.eventDate')}</Label><Input type="date" value={form.eventDate} onChange={(e) => setForm({ ...form, eventDate: e.target.value })} /></div>
              <div><Label>{t('quoteRequest.message')}</Label><Textarea value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} required rows={4} /></div>
              <div>
                <Label>{t('quoteRequest.attachment')}</Label>
                <label className="flex cursor-pointer items-center gap-3 rounded-md border border-dashed p-4 transition-colors hover:bg-accent">
                  <Upload className="h-5 w-5 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">
                    {form.attachmentName || t('quoteRequest.attachFile')}
                  </span>
                  <input type="file" className="hidden" onChange={onFile} />
                </label>
              </div>
              <Button type="submit" className="w-full gap-2">
                <Mail className="h-4 w-4" /> {t('quoteRequest.submit')}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Recent requests */}
        <Card>
          <CardHeader>
            <CardTitle>{t('quoteRequest.recent')}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {quoteRequests.length === 0 ? (
                <p className="py-8 text-center text-sm text-muted-foreground">{t('common.noData')}</p>
              ) : (
                quoteRequests.map((r) => (
                  <div key={r.id} className="rounded-lg border p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-semibold">{r.clientName}</p>
                        <p className="text-xs text-muted-foreground">{new Date(r.submittedAt).toLocaleString()}</p>
                      </div>
                      {r.attachmentName && (
                        <span className="flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-xs">
                          <FileText className="h-3 w-3" /> {r.attachmentName}
                        </span>
                      )}
                    </div>
                    <div className="mt-2 flex flex-wrap gap-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1"><Mail className="h-3 w-3" /> {r.email}</span>
                      <span className="flex items-center gap-1"><Phone className="h-3 w-3" /> {r.phone}</span>
                      {r.eventDate && <span>{t('quoteRequest.eventDate')}: {r.eventDate}</span>}
                    </div>
                    <p className="mt-2 text-sm">{r.message}</p>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
