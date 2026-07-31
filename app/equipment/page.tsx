'use client';

import React, { useState, useMemo } from 'react';
import { Plus, Pencil, Trash2, Package, Layers, Check } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import type { Equipment, Pack, EquipmentCategory, EquipmentPricingType, PackTag } from '@/lib/types';
import { SmartImage } from '@/lib/smart-image';
import { PageHeader, ConfirmDialog } from '@/components/shared';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import {
  Select, SelectTrigger, SelectValue, SelectContent, SelectItem,
} from '@/components/ui/select';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog';

const emptyEquipment: Omit<Equipment, 'id'> = {
  name: '', image: '', category: 'sound', description: '', pricingType: 'rental', price: 0,
};
const emptyPack: Omit<Pack, 'id'> = {
  name: '', description: '', equipmentIds: [], promoPrice: undefined,
  tag: 'wedding', profit: undefined, profitPercent: undefined, isPopular: false, included: [],
};

export default function EquipmentPage() {
  const { t } = useI18n();
  const { equipment, packs, addEquipment, updateEquipment, deleteEquipment, addPack, updatePack, deletePack } = useStore();
  const [tab, setTab] = useState('catalog');

  // Equipment dialog
  const [eqDialog, setEqDialog] = useState(false);
  const [editingEq, setEditingEq] = useState<Equipment | null>(null);
  const [eqForm, setEqForm] = useState<Omit<Equipment, 'id'>>(emptyEquipment);
  const [deleteEqId, setDeleteEqId] = useState<string | null>(null);

  // Pack dialog
  const [pkDialog, setPkDialog] = useState(false);
  const [editingPk, setEditingPk] = useState<Pack | null>(null);
  const [pkForm, setPkForm] = useState<Omit<Pack, 'id'>>(emptyPack);
  const [deletePkId, setDeletePkId] = useState<string | null>(null);

  const openAddEq = () => { setEditingEq(null); setEqForm(emptyEquipment); setEqDialog(true); };
  const openEditEq = (e: Equipment) => { setEditingEq(e); const { id: _id, ...rest } = e; void _id; setEqForm(rest); setEqDialog(true); };
  const submitEq = (e: React.FormEvent) => { e.preventDefault(); if (editingEq) updateEquipment(editingEq.id, eqForm); else addEquipment(eqForm); setEqDialog(false); };

  const openAddPk = () => { setEditingPk(null); setPkForm(emptyPack); setPkDialog(true); };
  const openEditPk = (p: Pack) => { setEditingPk(p); const { id: _id, ...rest } = p; void _id; setPkForm(rest); setPkDialog(true); };
  const submitPk = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingPk) updatePack(editingPk.id, pkForm);
    else addPack(pkForm);
    setPkDialog(false);
  };

  const packTotal = (p: Pack) =>
    p.equipmentIds.reduce((sum, id) => {
      const eq = equipment.find((e) => e.id === id);
      return sum + (eq?.price || 0);
    }, 0);

  const toggleEquipmentInPack = (id: string) => {
    setPkForm((f) => ({
      ...f,
      equipmentIds: f.equipmentIds.includes(id)
        ? f.equipmentIds.filter((x) => x !== id)
        : [...f.equipmentIds, id],
    }));
  };

  return (
    <div>
      <PageHeader title={t('equipment.title')} subtitle={t('equipment.subtitle')} />

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="catalog" className="gap-2"><Package className="h-4 w-4" /> {t('equipment.tab.catalog')}</TabsTrigger>
          <TabsTrigger value="packs" className="gap-2"><Layers className="h-4 w-4" /> {t('equipment.tab.packs')}</TabsTrigger>
        </TabsList>

        {/* Catalog */}
        <TabsContent value="catalog">
          <div className="mb-4 flex justify-end">
            <Button onClick={openAddEq} className="gap-2"><Plus className="h-4 w-4" /> {t('equipment.add')}</Button>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {equipment.map((e) => (
              <Card key={e.id} className="overflow-hidden transition-shadow hover:shadow-md">
                <SmartImage src={e.image} alt={e.name} className="h-44 w-full object-cover" />
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{e.name}</p>
                      <Badge variant="secondary" className="mt-1">{t(`equipment.cat.${e.category}`)}</Badge>
                    </div>
                    <Badge variant={e.pricingType === 'rental' ? 'default' : 'outline'}>
                      {t(`equipment.${e.pricingType}`)}
                    </Badge>
                  </div>
                  <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{e.description}</p>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-lg font-bold">{e.price.toLocaleString()} DT{e.pricingType === 'rental' ? ` / ${t('equipment.perNight').replace('DT / ', '')}` : ''}</span>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" onClick={() => openEditEq(e)}><Pencil className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="icon" onClick={() => setDeleteEqId(e.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          {equipment.length === 0 && <p className="py-12 text-center text-sm text-muted-foreground">{t('common.noData')}</p>}
        </TabsContent>

        {/* Packs */}
        <TabsContent value="packs">
          <div className="mb-4 flex justify-end">
            <Button onClick={openAddPk} className="gap-2"><Plus className="h-4 w-4" /> {t('equipment.addPack')}</Button>
          </div>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {packs.map((p) => {
              const total = packTotal(p);
              const items = p.equipmentIds.map((id) => equipment.find((e) => e.id === id)).filter(Boolean) as Equipment[];
              return (
                <Card key={p.id} className="overflow-hidden transition-shadow hover:shadow-md">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <CardTitle className="text-lg">{p.name}</CardTitle>
                          <span className="inline-flex rounded-full px-2 py-0.5 text-xs font-semibold" style={{ backgroundColor: '#D4AF3720', color: '#9a7d1f' }}>
                            {t(`equipment.tag.${p.tag}`)}
                          </span>
                          {p.isPopular && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-2 py-0.5 text-xs font-bold text-amber-950">
                              ★ {t('equipment.popular')}
                            </span>
                          )}
                        </div>
                        <CardDescription className="mt-1">{p.description}</CardDescription>
                      </div>
                      <div className="flex shrink-0 gap-1">
                        <Button variant="ghost" size="icon" onClick={() => openEditPk(p)}><Pencil className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="icon" onClick={() => setDeletePkId(p.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {/* Included items */}
                    {p.included && p.included.length > 0 && (
                      <div className="mb-3">
                        <p className="mb-1 text-xs font-medium text-muted-foreground">{t('equipment.included')}</p>
                        <div className="flex flex-wrap gap-1.5">
                          {p.included.map((item, i) => (
                            <span key={i} className="inline-flex items-center gap-1 rounded-md bg-muted px-2 py-1 text-xs">
                              <Check className="h-3 w-3 text-emerald-600" /> {item}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    {/* Equipment image previews */}
                    <div className="mb-3 flex flex-wrap gap-2">
                      {items.map((e) => (
                        <SmartImage key={e.id} src={e.image} alt={e.name} className="h-14 w-14 rounded-md object-cover" />
                      ))}
                      {items.length === 0 && <p className="text-sm text-muted-foreground">{t('common.noData')}</p>}
                    </div>
                    {/* Equipment list */}
                    <div className="space-y-1">
                      {items.map((e) => (
                        <div key={e.id} className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">{e.name}</span>
                          <span className="font-medium">{e.price.toLocaleString()} DT</span>
                        </div>
                      ))}
                    </div>
                    <div className="mt-3 flex items-center justify-between border-t pt-3">
                      <div>
                        <p className="text-xs text-muted-foreground">{t('equipment.totalPerNight')}</p>
                        <p className="text-sm font-medium line-through text-muted-foreground">{total.toLocaleString()} DT</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-muted-foreground">{t('equipment.promoPrice')}</p>
                        <p className="text-xl font-bold text-primary">{(p.promoPrice ?? total).toLocaleString()} DT</p>
                        {p.profit !== undefined && (
                          <p className="text-xs font-semibold text-emerald-600">+{p.profit.toLocaleString()} DT ({p.profitPercent}%)</p>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
          {packs.length === 0 && <p className="py-12 text-center text-sm text-muted-foreground">{t('common.noData')}</p>}
        </TabsContent>
      </Tabs>

      {/* Equipment Dialog */}
      <Dialog open={eqDialog} onOpenChange={setEqDialog}>
        <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto">
          <DialogHeader><DialogTitle>{editingEq ? t('equipment.edit') : t('equipment.add')}</DialogTitle></DialogHeader>
          <form onSubmit={submitEq} className="space-y-4">
            <div>
              <Label>{t('common.name')}</Label>
              <Input value={eqForm.name} onChange={(e) => setEqForm({ ...eqForm, name: e.target.value })} required />
            </div>
            <div>
              <Label>{t('common.image')} URL</Label>
              <Input value={eqForm.image} onChange={(e) => setEqForm({ ...eqForm, image: e.target.value })} placeholder="https://..." />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>{t('common.category')}</Label>
                <Select value={eqForm.category} onValueChange={(v) => setEqForm({ ...eqForm, category: v as EquipmentCategory })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {(['sound', 'lighting', 'stage', 'video', 'decoration', 'tent', 'power', 'transport'] as EquipmentCategory[]).map((c) => (
                      <SelectItem key={c} value={c}>{t(`equipment.cat.${c}`)}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>{t('common.type')}</Label>
                <Select value={eqForm.pricingType} onValueChange={(v) => setEqForm({ ...eqForm, pricingType: v as EquipmentPricingType })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="rental">{t('equipment.rental')}</SelectItem>
                    <SelectItem value="sale">{t('equipment.sale')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label>{t('common.price')} (DT)</Label>
              <Input type="number" value={eqForm.price} onChange={(e) => setEqForm({ ...eqForm, price: Number(e.target.value) })} required />
            </div>
            <div>
              <Label>{t('common.description')}</Label>
              <Textarea value={eqForm.description} onChange={(e) => setEqForm({ ...eqForm, description: e.target.value })} />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setEqDialog(false)}>{t('common.cancel')}</Button>
              <Button type="submit">{t('common.save')}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Pack Dialog */}
      <Dialog open={pkDialog} onOpenChange={setPkDialog}>
        <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto">
          <DialogHeader><DialogTitle>{editingPk ? t('equipment.editPack') : t('equipment.addPack')}</DialogTitle></DialogHeader>
          <form onSubmit={submitPk} className="space-y-4">
            <div>
              <Label>{t('common.name')}</Label>
              <Input value={pkForm.name} onChange={(e) => setPkForm({ ...pkForm, name: e.target.value })} required />
            </div>
            <div>
              <Label>{t('common.description')}</Label>
              <Textarea value={pkForm.description} onChange={(e) => setPkForm({ ...pkForm, description: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>{t('equipment.tag')}</Label>
                <Select value={pkForm.tag} onValueChange={(v) => setPkForm({ ...pkForm, tag: v as PackTag })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {(['wedding', 'corporate', 'birthday', 'festival', 'concert', 'vip'] as PackTag[]).map((tg) => (
                      <SelectItem key={tg} value={tg}>{t(`equipment.tag.${tg}`)}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>{t('equipment.profit')} (DT)</Label>
                <Input type="number" value={pkForm.profit ?? ''} onChange={(e) => setPkForm({ ...pkForm, profit: e.target.value ? Number(e.target.value) : undefined })} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>{t('equipment.profit')} %</Label>
                <Input type="number" value={pkForm.profitPercent ?? ''} onChange={(e) => setPkForm({ ...pkForm, profitPercent: e.target.value ? Number(e.target.value) : undefined })} />
              </div>
              <div className="flex items-end">
                <label className="flex cursor-pointer items-center gap-2 pb-2 text-sm">
                  <input type="checkbox" checked={pkForm.isPopular ?? false} onChange={(e) => setPkForm({ ...pkForm, isPopular: e.target.checked })} className="h-4 w-4 rounded border-input" />
                  {t('equipment.popular')}
                </label>
              </div>
            </div>
            <div>
              <Label>{t('equipment.selectEquipment')}</Label>
              <div className="max-h-52 space-y-2 overflow-y-auto rounded-md border p-3">
                {equipment.map((e) => {
                  const selected = pkForm.equipmentIds.includes(e.id);
                  return (
                    <button
                      type="button"
                      key={e.id}
                      onClick={() => toggleEquipmentInPack(e.id)}
                      className={`flex w-full items-center gap-3 rounded-md p-2 text-left transition-colors ${selected ? 'bg-primary/10' : 'hover:bg-accent'}`}
                    >
                      <div className={`flex h-5 w-5 items-center justify-center rounded border ${selected ? 'border-primary bg-primary text-primary-foreground' : 'border-input'}`}>
                        {selected && <Check className="h-3 w-3" />}
                      </div>
                      <SmartImage src={e.image} alt={e.name} className="h-10 w-10 rounded object-cover" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{e.name}</p>
                        <p className="text-xs text-muted-foreground">{e.price.toLocaleString()} DT</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="rounded-md bg-muted p-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">{t('equipment.totalPerNight')}</span>
                <span className="font-bold">{pkForm.equipmentIds.reduce((s, id) => s + (equipment.find((e) => e.id === id)?.price || 0), 0).toLocaleString()} DT</span>
              </div>
            </div>
            <div>
              <Label>{t('equipment.promoPrice')} (DT) — {t('equipment.promoHint')}</Label>
              <Input
                type="number"
                value={pkForm.promoPrice ?? ''}
                onChange={(e) => setPkForm({ ...pkForm, promoPrice: e.target.value ? Number(e.target.value) : undefined })}
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setPkDialog(false)}>{t('common.cancel')}</Button>
              <Button type="submit">{t('common.save')}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog open={!!deleteEqId} message={t('common.delete') + ' ?'} onConfirm={() => { if (deleteEqId) deleteEquipment(deleteEqId); setDeleteEqId(null); }} onCancel={() => setDeleteEqId(null)} />
      <ConfirmDialog open={!!deletePkId} message={t('common.delete') + ' ?'} onConfirm={() => { if (deletePkId) deletePack(deletePkId); setDeletePkId(null); }} onCancel={() => setDeletePkId(null)} />
    </div>
  );
}
