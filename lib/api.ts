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
} from './types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || '';

export const isApiConfigured = Boolean(API_URL);

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options?.headers || {}) },
    ...options,
  });
  if (!res.ok) throw new Error(`API error ${res.status}`);
  return res.json() as Promise<T>;
}

export const api = {
  // Staff
  getStaff: () => (isApiConfigured ? apiFetch<StaffMember[]>('/staff') : Promise.resolve(mockStaff)),
  // Equipment
  getEquipment: () => (isApiConfigured ? apiFetch<Equipment[]>('/equipment') : Promise.resolve(mockEquipment)),
  // Packs
  getPacks: () => (isApiConfigured ? apiFetch<Pack[]>('/packs') : Promise.resolve(mockPacks)),
  // Clients
  getClients: () => (isApiConfigured ? apiFetch<Client[]>('/clients') : Promise.resolve(mockClients)),
  // Payments
  getPayments: () => (isApiConfigured ? apiFetch<Payment[]>('/payments') : Promise.resolve(mockPayments)),
  // Appointments
  getAppointments: () => (isApiConfigured ? apiFetch<Appointment[]>('/appointments') : Promise.resolve(mockAppointments)),
  // Calls
  getCalls: () => (isApiConfigured ? apiFetch<CallRecord[]>('/calls') : Promise.resolve(mockCalls)),
  // Quotes
  getQuotes: () => (isApiConfigured ? apiFetch<Quote[]>('/quotes') : Promise.resolve(mockQuotes)),
  // Quote Requests
  getQuoteRequests: () => (isApiConfigured ? apiFetch<QuoteRequest[]>('/quote-requests') : Promise.resolve(mockQuoteRequests)),
  // Events
  getEvents: () => (isApiConfigured ? apiFetch<EventItem[]>('/events') : Promise.resolve(mockEvents)),
};
