'use client';

import React, { useState } from 'react';
import { Building2, Percent, Bell, Shield, Save, Upload, CheckCircle2 } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { PageHeader } from '@/components/shared';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import {
  Table, TableHeader, TableBody, TableHead, TableRow, TableCell,
} from '@/components/ui/table';

export default function SettingsPage() {
  const { t } = useI18n();
  const { settings, updateSettings } = useStore();
  const [form, setForm] = useState(settings);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    updateSettings(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 4000);
  };

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Use object URL for preview purposes
      const url = URL.createObjectURL(file);
      setForm({ ...form, signatureUrl: url });
    }
  };

  const roles = [
    { role: t('settings.role.admin'), perms: [t('settings.perm.dashboard'), t('settings.perm.clients'), t('settings.perm.events'), t('settings.perm.treasury'), t('settings.perm.settings')] },
    { role: t('settings.role.manager'), perms: [t('settings.perm.dashboard'), t('settings.perm.clients'), t('settings.perm.events'), t('settings.perm.treasury')] },
    { role: t('settings.role.staff'), perms: [t('settings.perm.dashboard'), t('settings.perm.events')] },
  ];

  return (
    <div>
      <PageHeader title={t('settings.title')} subtitle={t('settings.subtitle')} />

      {saved && (
        <div className="mb-4 flex items-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
          <CheckCircle2 className="h-4 w-4" />
          {t('settings.saved')}
        </div>
      )}

      <Tabs defaultValue="company">
        <TabsList className="flex-wrap">
          <TabsTrigger value="company" className="gap-2"><Building2 className="h-4 w-4" /> {t('settings.tab.company')}</TabsTrigger>
          <TabsTrigger value="finance" className="gap-2"><Percent className="h-4 w-4" /> {t('settings.tab.finance')}</TabsTrigger>
          <TabsTrigger value="notifications" className="gap-2"><Bell className="h-4 w-4" /> {t('settings.tab.notifications')}</TabsTrigger>
          <TabsTrigger value="access" className="gap-2"><Shield className="h-4 w-4" /> {t('settings.tab.access')}</TabsTrigger>
        </TabsList>

        {/* Company */}
        <TabsContent value="company">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">{t('settings.tab.company')}</CardTitle>
              <CardDescription>{t('settings.subtitle')}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div><Label>{t('settings.companyName')}</Label><Input value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} /></div>
              <div><Label>{t('settings.companyAddress')}</Label><Textarea value={form.companyAddress} onChange={(e) => setForm({ ...form, companyAddress: e.target.value })} /></div>
              <div><Label>{t('settings.companyContact')}</Label><Input value={form.companyContact} onChange={(e) => setForm({ ...form, companyContact: e.target.value })} /></div>
              <div><Label>{t('settings.taxId')}</Label><Input value={form.taxId} onChange={(e) => setForm({ ...form, taxId: e.target.value })} /></div>
              <div>
                <Label>{t('settings.signature')}</Label>
                <p className="mb-2 text-xs text-muted-foreground">{t('settings.signatureHint')}</p>
                <div className="flex items-center gap-3">
                  <label className="flex cursor-pointer items-center gap-3 rounded-md border border-dashed p-4 transition-colors hover:bg-accent">
                    <Upload className="h-5 w-5 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">{t('quoteRequest.attachFile')}</span>
                    <input type="file" className="hidden" onChange={onFile} accept="image/*" />
                  </label>
                  {form.signatureUrl && (
                    <div className="flex items-center gap-2">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={form.signatureUrl} alt="signature" className="h-12 w-24 object-contain border rounded" />
                      <Button variant="ghost" size="sm" onClick={() => setForm({ ...form, signatureUrl: '' })}>X</Button>
                    </div>
                  )}
                </div>
                <Input className="mt-2" value={form.signatureUrl || ''} onChange={(e) => setForm({ ...form, signatureUrl: e.target.value })} placeholder={t('settings.signatureUrl')} />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Finance */}
        <TabsContent value="finance">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">{t('settings.tab.finance')}</CardTitle>
              <CardDescription>{t('settings.subtitle')}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>{t('settings.currency')}</Label>
                  <Input value={form.currency} onChange={(e) => setForm({ ...form, currency: e.target.value })} />
                </div>
                <div>
                  <Label>{t('settings.vatRate')}</Label>
                  <Input type="number" value={form.vatRate} onChange={(e) => setForm({ ...form, vatRate: Number(e.target.value) })} />
                </div>
              </div>
              <div className="rounded-md bg-muted/50 p-4">
                <p className="text-sm text-muted-foreground">
                  {t('contract.amount')}: 1000 {form.currency} → {t('contract.vat')} ({form.vatRate}%): {(1000 * form.vatRate / 100).toFixed(0)} {form.currency} → {t('contract.total')}: {(1000 * (1 + form.vatRate / 100)).toFixed(0)} {form.currency}
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notifications */}
        <TabsContent value="notifications">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">{t('settings.tab.notifications')}</CardTitle>
              <CardDescription>{t('settings.subtitle')}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between rounded-lg border p-4">
                <div>
                  <p className="text-sm font-medium">{t('settings.emailNotifications')}</p>
                  <p className="text-xs text-muted-foreground">{t('settings.emailNotificationsDesc')}</p>
                </div>
                <Switch checked={form.emailNotifications} onCheckedChange={(v) => setForm({ ...form, emailNotifications: v })} />
              </div>
              <div className="flex items-center justify-between rounded-lg border p-4">
                <div>
                  <p className="text-sm font-medium">{t('settings.eventReminders')}</p>
                  <p className="text-xs text-muted-foreground">{t('settings.eventRemindersDesc')}</p>
                </div>
                <Switch checked={form.eventReminders} onCheckedChange={(v) => setForm({ ...form, eventReminders: v })} />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Access & Roles */}
        <TabsContent value="access">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">{t('settings.roles')}</CardTitle>
              <CardDescription>{t('settings.subtitle')}</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t('settings.role')}</TableHead>
                    <TableHead>{t('settings.permissions')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {roles.map((r, i) => (
                    <TableRow key={i}>
                      <TableCell className="font-medium">{r.role}</TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1.5">
                          {r.perms.map((p, j) => (
                            <Badge key={j} variant="secondary" className="text-xs">{p}</Badge>
                          ))}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Save button */}
      <div className="mt-6 flex justify-end">
        <Button onClick={handleSave} className="gap-2" size="lg">
          <Save className="h-4 w-4" /> {t('settings.save')}
        </Button>
      </div>
    </div>
  );
}
