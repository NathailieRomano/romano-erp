// Romano ERP Types

export interface Customer {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  address: string;
  notes: string;
  createdAt: Date;
  updatedAt: Date;
}

export type ProjectPackage = 'Starter' | 'Business' | 'Premium';
export type ProjectStatus = 'Lead' | 'Angebot' | 'Aktiv' | 'Abgeschlossen' | 'Storniert';
export type TaskStatus = 'Todo' | 'InProgress' | 'Done' | 'Blocked';

export interface ProjectTask {
  id: string;
  name: string;
  description: string;
  status: TaskStatus;
  estimatedHours: number;
  actualHours: number;
  deadline?: Date;
  createdAt: Date;
}

export interface Project {
  id: string;
  name: string;
  customerId: string;
  package: ProjectPackage;
  status: ProjectStatus;
  description: string;
  startDate: Date;
  endDate?: Date;
  estimatedHours: number;
  actualHours: number;
  notes: string;
  tasks: ProjectTask[];
  createdAt: Date;
  updatedAt: Date;
}

export interface TimeEntry {
  id: string;
  projectId: string;
  taskId?: string;
  description: string;
  startTime: Date;
  endTime?: Date;
  duration: number; // in minutes
  isRunning: boolean;
  createdAt: Date;
}

export type InvoiceStatus = 'Draft' | 'Sent' | 'Paid' | 'Overdue' | 'Cancelled';

export interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  rate: number; // CHF per hour or fixed price
  amount: number;
}

export interface Invoice {
  id: string;
  customerId: string;
  projectId?: string;
  invoiceNumber: string;
  status: InvoiceStatus;
  issueDate: Date;
  dueDate: Date;
  items: InvoiceItem[];
  subtotal: number;
  tax: number;
  total: number;
  notes: string;
  createdAt: Date;
  updatedAt: Date;
}

export type QuoteStatus = 'Draft' | 'Sent' | 'Accepted' | 'Rejected' | 'Expired';

export interface Quote {
  id: string;
  customerId: string;
  quoteNumber: string;
  status: QuoteStatus;
  validUntil: Date;
  items: InvoiceItem[];
  subtotal: number;
  tax: number;
  total: number;
  notes: string;
  createdAt: Date;
  updatedAt: Date;
}

export type MaintenanceType = 'Care' | 'Care+';
export type MaintenanceStatus = 'Active' | 'Cancelled';

export interface MaintenanceContract {
  id: string;
  customerId: string;
  type: MaintenanceType;
  status: MaintenanceStatus;
  monthlyRate: number; // CHF 49 or CHF 99
  startDate: Date;
  endDate?: Date;
  notes: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Expense {
  id: string;
  category: string;
  description: string;
  amount: number;
  date: Date;
  isRecurring: boolean;
  notes: string;
  createdAt: Date;
}

// Package pricing
export const PACKAGE_PRICES = {
  Starter: 590,
  Business: 1290,
  Premium: 2490,
} as const;

// Maintenance pricing
export const MAINTENANCE_PRICES = {
  Care: 49,
  'Care+': 99,
} as const;