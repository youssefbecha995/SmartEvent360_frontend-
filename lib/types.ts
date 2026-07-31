export type Language = 'fr' | 'en';

export type StaffStatus = 'interne' | 'externe' | 'freelance';
export type StaffAvailability = 'available' | 'busy' | 'unavailable';

export type StaffRole =
  | 'sound_engineer'
  | 'dj'
  | 'photographer'
  | 'electrician'
  | 'security'
  | 'lighting'
  | 'stage_manager'
  | 'decorator'
  | 'host';

export interface StaffMember {
  id: string;
  firstName: string;
  lastName: string;
  photo: string;
  role: StaffRole;
  status: StaffStatus;
  phone: string;
  email: string;
  secondaryPhone?: string;
  secondaryEmail?: string;
  cin: string; // CIN / Passeport
  street: string;
  city: string;
  postalCode: string;
  country: string;
  rate: number; // DT per day
  rateType: 'hourly' | 'daily';
  availability: StaffAvailability;
  assignedEventIds: string[];
  assignedQuoteIds: string[];
}

export type EquipmentCategory =
  | 'sound'
  | 'lighting'
  | 'stage'
  | 'video'
  | 'decoration'
  | 'tent'
  | 'power'
  | 'transport';

export type EquipmentPricingType = 'rental' | 'sale';

export interface Equipment {
  id: string;
  name: string;
  image: string;
  category: EquipmentCategory;
  description: string;
  pricingType: EquipmentPricingType;
  price: number; // DT
}

export type PackTag = 'wedding' | 'corporate' | 'birthday' | 'festival' | 'concert' | 'vip';

export interface Pack {
  id: string;
  name: string;
  description: string;
  equipmentIds: string[];
  promoPrice?: number; // optional promotional price (DT / night)
  tag: PackTag;
  profit?: number; // profit in DT
  profitPercent?: number; // profit percentage
  isPopular?: boolean; // POPULAR badge
  included?: string[]; // list of included items description
}

export type ClientStatus = 'active' | 'vip' | 'prospect';

export interface Client {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  secondaryEmail?: string;
  phone: string;
  secondaryPhone?: string;
  street: string;
  city: string;
  postalCode: string;
  country: string;
  cin: string; // N° CIN / piece d'identite
  company?: string;
  occupation?: string; // profession / metier
  notes?: string;
  status: ClientStatus;
}

export type PaymentStatus = 'paid' | 'pending' | 'late';
export type PaymentMethod = 'cash' | 'card' | 'transfer' | 'check';

export interface Payment {
  id: string;
  clientId: string;
  date: string; // ISO
  amount: number; // DT
  method: PaymentMethod;
  status: PaymentStatus;
  quoteId?: string;
  receipt?: string; // receipt / invoice ref
}

export type AppointmentStatus = 'scheduled' | 'completed' | 'cancelled';

export interface Appointment {
  id: string;
  clientId: string;
  date: string; // ISO date
  time: string; // HH:mm
  subject: string;
  notes?: string;
  status: AppointmentStatus;
}

export interface CallRecord {
  id: string;
  clientId: string;
  date: string; // ISO
  time: string; // HH:mm
  duration: number; // minutes
  subject: string;
  notes?: string;
  audioUrl?: string; // .mp3 / .wav
}

export type QuoteStatus = 'pending' | 'sent' | 'approved' | 'refused';

export interface Quote {
  id: string;
  clientId: string;
  title: string;
  amount: number; // DT
  status: QuoteStatus;
  date: string; // ISO
  packIds: string[];
  staffIds: string[];
}

export interface QuoteRequest {
  id: string;
  clientName: string;
  email: string;
  phone: string;
  eventDate?: string;
  message: string;
  attachmentName?: string;
  submittedAt: string; // ISO
}

export type TransactionType = 'income' | 'expense';
export type TransactionCategory =
  | 'event_revenue'
  | 'equipment_rental'
  | 'staff_payment'
  | 'logistics'
  | 'deposit'
  | 'refund'
  | 'other';

export interface Transaction {
  id: string;
  date: string; // ISO date
  type: TransactionType;
  amount: number; // DT
  category: TransactionCategory;
  party: string; // client or provider name
  method: PaymentMethod;
  status: PaymentStatus;
  receipt?: string; // justificatif
}

export interface AppSettings {
  companyName: string;
  companyAddress: string;
  companyContact: string;
  taxId: string; // matricule fiscal
  signatureUrl?: string; // signature image URL
  currency: string; // e.g. DT
  vatRate: number; // percentage e.g. 19
  emailNotifications: boolean;
  eventReminders: boolean;
}

export type EventStatus = 'pending' | 'confirmed' | 'ongoing' | 'completed' | 'cancelled';

export interface EventItem {
  id: string;
  name: string;
  date: string; // ISO date
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  location: string;
  clientId?: string;
  status: EventStatus;
  staffIds: string[];
  packIds: string[];
  amount?: number; // contract amount in DT
}
