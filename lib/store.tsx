'use client';

import React, { createContext, useContext, useState, useCallback } from 'react';
import { useToast } from '@/hooks/use-toast';
import { useI18n } from './i18n';
import {
  mockStaff,
  mockEquipment,
  mockPacks,
  mockClients,
  mockPayments,
  mockAppointments,
  mockCalls,
  mockQuotes,
  mockQuoteRequests,
  mockEvents,
  mockTransactions,
  defaultSettings,
} from './mock-data';
import type {
  StaffMember,
  Equipment,
  Pack,
  Client,
  Payment,
  Appointment,
  CallRecord,
  Quote,
  QuoteRequest,
  EventItem,
  Transaction,
  AppSettings,
} from './types';

interface StoreContextValue {
  staff: StaffMember[];
  equipment: Equipment[];
  packs: Pack[];
  clients: Client[];
  payments: Payment[];
  appointments: Appointment[];
  calls: CallRecord[];
  quotes: Quote[];
  quoteRequests: QuoteRequest[];
  events: EventItem[];
  transactions: Transaction[];
  settings: AppSettings;

  addStaff: (s: Omit<StaffMember, 'id'>) => void;
  updateStaff: (id: string, s: Partial<StaffMember>) => void;
  deleteStaff: (id: string) => void;

  addEquipment: (e: Omit<Equipment, 'id'>) => void;
  updateEquipment: (id: string, e: Partial<Equipment>) => void;
  deleteEquipment: (id: string) => void;

  addPack: (p: Omit<Pack, 'id'>) => void;
  updatePack: (id: string, p: Partial<Pack>) => void;
  deletePack: (id: string) => void;

  addClient: (c: Omit<Client, 'id'>) => void;
  updateClient: (id: string, c: Partial<Client>) => void;
  deleteClient: (id: string) => void;

  addPayment: (p: Omit<Payment, 'id'>) => void;
  updatePayment: (id: string, p: Partial<Payment>) => void;
  deletePayment: (id: string) => void;

  addAppointment: (a: Omit<Appointment, 'id'>) => void;
  updateAppointment: (id: string, a: Partial<Appointment>) => void;
  deleteAppointment: (id: string) => void;

  addCall: (c: Omit<CallRecord, 'id'>) => void;
  updateCall: (id: string, c: Partial<CallRecord>) => void;
  deleteCall: (id: string) => void;

  addQuote: (q: Omit<Quote, 'id'>) => void;
  updateQuote: (id: string, q: Partial<Quote>) => void;
  deleteQuote: (id: string) => void;

  addQuoteRequest: (q: Omit<QuoteRequest, 'id'>) => void;
  deleteQuoteRequest: (id: string) => void;

  addEvent: (e: Omit<EventItem, 'id'>) => void;
  updateEvent: (id: string, e: Partial<EventItem>) => void;
  deleteEvent: (id: string) => void;

  addTransaction: (t: Omit<Transaction, 'id'>) => void;
  updateTransaction: (id: string, t: Partial<Transaction>) => void;
  deleteTransaction: (id: string) => void;

  updateSettings: (s: Partial<AppSettings>) => void;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

function genId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const { t } = useI18n();
  const { toast } = useToast();

  const [staff, setStaff] = useState<StaffMember[]>(mockStaff);
  const [equipment, setEquipment] = useState<Equipment[]>(mockEquipment);
  const [packs, setPacks] = useState<Pack[]>(mockPacks);
  const [clients, setClients] = useState<Client[]>(mockClients);
  const [payments, setPayments] = useState<Payment[]>(mockPayments);
  const [appointments, setAppointments] = useState<Appointment[]>(mockAppointments);
  const [calls, setCalls] = useState<CallRecord[]>(mockCalls);
  const [quotes, setQuotes] = useState<Quote[]>(mockQuotes);
  const [quoteRequests, setQuoteRequests] = useState<QuoteRequest[]>(mockQuoteRequests);
  const [events, setEvents] = useState<EventItem[]>(mockEvents);
  const [transactions, setTransactions] = useState<Transaction[]>(mockTransactions);
  const [settings, setSettings] = useState<AppSettings>(defaultSettings);

  const notify = useCallback(
    (key: string) => toast({ title: t(key) }),
    [toast, t]
  );

  // Staff
  const addStaff = (s: Omit<StaffMember, 'id'>) => { setStaff((p) => [...p, { ...s, id: genId('stf') }]); notify('toast.added'); };
  const updateStaff = (id: string, s: Partial<StaffMember>) => { setStaff((p) => p.map((x) => (x.id === id ? { ...x, ...s } : x))); notify('toast.updated'); };
  const deleteStaff = (id: string) => { setStaff((p) => p.filter((x) => x.id !== id)); notify('toast.deleted'); };

  // Equipment
  const addEquipment = (e: Omit<Equipment, 'id'>) => { setEquipment((p) => [...p, { ...e, id: genId('eq') }]); notify('toast.added'); };
  const updateEquipment = (id: string, e: Partial<Equipment>) => { setEquipment((p) => p.map((x) => (x.id === id ? { ...x, ...e } : x))); notify('toast.updated'); };
  const deleteEquipment = (id: string) => { setEquipment((p) => p.filter((x) => x.id !== id)); notify('toast.deleted'); };

  // Packs
  const addPack = (p: Omit<Pack, 'id'>) => { setPacks((prev) => [...prev, { ...p, id: genId('pk') }]); notify('toast.added'); };
  const updatePack = (id: string, p: Partial<Pack>) => { setPacks((prev) => prev.map((x) => (x.id === id ? { ...x, ...p } : x))); notify('toast.updated'); };
  const deletePack = (id: string) => { setPacks((prev) => prev.filter((x) => x.id !== id)); notify('toast.deleted'); };

  // Clients
  const addClient = (c: Omit<Client, 'id'>) => { setClients((p) => [...p, { ...c, id: genId('clt') }]); notify('toast.added'); };
  const updateClient = (id: string, c: Partial<Client>) => { setClients((p) => p.map((x) => (x.id === id ? { ...x, ...c } : x))); notify('toast.updated'); };
  const deleteClient = (id: string) => { setClients((p) => p.filter((x) => x.id !== id)); notify('toast.deleted'); };

  // Payments
  const addPayment = (p: Omit<Payment, 'id'>) => { setPayments((prev) => [...prev, { ...p, id: genId('pay') }]); notify('toast.added'); };
  const updatePayment = (id: string, p: Partial<Payment>) => { setPayments((prev) => prev.map((x) => (x.id === id ? { ...x, ...p } : x))); notify('toast.updated'); };
  const deletePayment = (id: string) => { setPayments((prev) => prev.filter((x) => x.id !== id)); notify('toast.deleted'); };

  // Appointments
  const addAppointment = (a: Omit<Appointment, 'id'>) => { setAppointments((p) => [...p, { ...a, id: genId('apt') }]); notify('toast.added'); };
  const updateAppointment = (id: string, a: Partial<Appointment>) => { setAppointments((p) => p.map((x) => (x.id === id ? { ...x, ...a } : x))); notify('toast.updated'); };
  const deleteAppointment = (id: string) => { setAppointments((p) => p.filter((x) => x.id !== id)); notify('toast.deleted'); };

  // Calls
  const addCall = (c: Omit<CallRecord, 'id'>) => { setCalls((p) => [...p, { ...c, id: genId('call') }]); notify('toast.added'); };
  const updateCall = (id: string, c: Partial<CallRecord>) => { setCalls((p) => p.map((x) => (x.id === id ? { ...x, ...c } : x))); notify('toast.updated'); };
  const deleteCall = (id: string) => { setCalls((p) => p.filter((x) => x.id !== id)); notify('toast.deleted'); };

  // Quotes
  const addQuote = (q: Omit<Quote, 'id'>) => { setQuotes((p) => [...p, { ...q, id: genId('qte') }]); notify('toast.added'); };
  const updateQuote = (id: string, q: Partial<Quote>) => { setQuotes((p) => p.map((x) => (x.id === id ? { ...x, ...q } : x))); notify('toast.updated'); };
  const deleteQuote = (id: string) => { setQuotes((p) => p.filter((x) => x.id !== id)); notify('toast.deleted'); };

  // Quote Requests
  const addQuoteRequest = (q: Omit<QuoteRequest, 'id'>) => { setQuoteRequests((p) => [...p, { ...q, id: genId('qr') }]); notify('toast.sent'); };
  const deleteQuoteRequest = (id: string) => { setQuoteRequests((p) => p.filter((x) => x.id !== id)); notify('toast.deleted'); };

  // Events
  const addEvent = (e: Omit<EventItem, 'id'>) => { setEvents((p) => [...p, { ...e, id: genId('evt') }]); notify('toast.added'); };
  const updateEvent = (id: string, e: Partial<EventItem>) => { setEvents((p) => p.map((x) => (x.id === id ? { ...x, ...e } : x))); notify('toast.updated'); };
  const deleteEvent = (id: string) => { setEvents((p) => p.filter((x) => x.id !== id)); notify('toast.deleted'); };

  const addTransaction = (t: Omit<Transaction, 'id'>) => { setTransactions((p) => [...p, { ...t, id: genId('tx') }]); notify('toast.added'); };
  const updateTransaction = (id: string, t: Partial<Transaction>) => { setTransactions((p) => p.map((x) => (x.id === id ? { ...x, ...t } : x))); notify('toast.updated'); };
  const deleteTransaction = (id: string) => { setTransactions((p) => p.filter((x) => x.id !== id)); notify('toast.deleted'); };

  const updateSettings = (s: Partial<AppSettings>) => { setSettings((prev) => ({ ...prev, ...s })); notify('toast.updated'); };

  return (
    <StoreContext.Provider
      value={{
        staff, equipment, packs, clients, payments, appointments, calls, quotes, quoteRequests, events, transactions, settings,
        addStaff, updateStaff, deleteStaff,
        addEquipment, updateEquipment, deleteEquipment,
        addPack, updatePack, deletePack,
        addClient, updateClient, deleteClient,
        addPayment, updatePayment, deletePayment,
        addAppointment, updateAppointment, deleteAppointment,
        addCall, updateCall, deleteCall,
        addQuote, updateQuote, deleteQuote,
        addQuoteRequest, deleteQuoteRequest,
        addEvent, updateEvent, deleteEvent,
        addTransaction, updateTransaction, deleteTransaction,
        updateSettings,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
