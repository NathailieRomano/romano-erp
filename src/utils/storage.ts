import type { 
  Customer, 
  Project, 
  TimeEntry, 
  Invoice, 
  Quote, 
  MaintenanceContract, 
  Expense 
} from '../types';
import { v4 as uuidv4 } from 'uuid';

// Storage keys
const STORAGE_KEYS = {
  CUSTOMERS: 'romano-erp-customers',
  PROJECTS: 'romano-erp-projects',
  TIME_ENTRIES: 'romano-erp-time-entries',
  INVOICES: 'romano-erp-invoices',
  QUOTES: 'romano-erp-quotes',
  MAINTENANCE: 'romano-erp-maintenance',
  EXPENSES: 'romano-erp-expenses',
} as const;

// Generic storage functions
function saveToStorage<T>(key: string, data: T[]): void {
  localStorage.setItem(key, JSON.stringify(data));
}

function loadFromStorage<T>(key: string): T[] {
  const data = localStorage.getItem(key);
  if (!data) return [];
  
  try {
    return JSON.parse(data);
  } catch {
    return [];
  }
}

// Customers
export function saveCustomers(customers: Customer[]): void {
  saveToStorage(STORAGE_KEYS.CUSTOMERS, customers);
}

export function loadCustomers(): Customer[] {
  return loadFromStorage<Customer>(STORAGE_KEYS.CUSTOMERS);
}

export function createCustomer(customer: Omit<Customer, 'id' | 'createdAt' | 'updatedAt'>): Customer {
  const newCustomer: Customer = {
    ...customer,
    id: uuidv4(),
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  
  const customers = loadCustomers();
  customers.push(newCustomer);
  saveCustomers(customers);
  
  return newCustomer;
}

export function updateCustomer(id: string, updates: Partial<Customer>): Customer | null {
  const customers = loadCustomers();
  const index = customers.findIndex(c => c.id === id);
  
  if (index === -1) return null;
  
  customers[index] = {
    ...customers[index],
    ...updates,
    updatedAt: new Date(),
  };
  
  saveCustomers(customers);
  return customers[index];
}

export function deleteCustomer(id: string): boolean {
  const customers = loadCustomers();
  const index = customers.findIndex(c => c.id === id);
  
  if (index === -1) return false;
  
  customers.splice(index, 1);
  saveCustomers(customers);
  return true;
}

// Projects
export function saveProjects(projects: Project[]): void {
  saveToStorage(STORAGE_KEYS.PROJECTS, projects);
}

export function loadProjects(): Project[] {
  return loadFromStorage<Project>(STORAGE_KEYS.PROJECTS);
}

export function createProject(project: Omit<Project, 'id' | 'actualHours' | 'tasks' | 'createdAt' | 'updatedAt'>): Project {
  const newProject: Project = {
    ...project,
    id: uuidv4(),
    actualHours: 0,
    tasks: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  
  const projects = loadProjects();
  projects.push(newProject);
  saveProjects(projects);
  
  return newProject;
}

export function updateProject(id: string, updates: Partial<Project>): Project | null {
  const projects = loadProjects();
  const index = projects.findIndex(p => p.id === id);
  
  if (index === -1) return null;
  
  projects[index] = {
    ...projects[index],
    ...updates,
    updatedAt: new Date(),
  };
  
  saveProjects(projects);
  return projects[index];
}

export function deleteProject(id: string): boolean {
  const projects = loadProjects();
  const index = projects.findIndex(p => p.id === id);
  
  if (index === -1) return false;
  
  projects.splice(index, 1);
  saveProjects(projects);
  return true;
}

// Time Entries
export function saveTimeEntries(entries: TimeEntry[]): void {
  saveToStorage(STORAGE_KEYS.TIME_ENTRIES, entries);
}

export function loadTimeEntries(): TimeEntry[] {
  return loadFromStorage<TimeEntry>(STORAGE_KEYS.TIME_ENTRIES);
}

export function createTimeEntry(entry: Omit<TimeEntry, 'id' | 'createdAt'>): TimeEntry {
  const newEntry: TimeEntry = {
    ...entry,
    id: uuidv4(),
    createdAt: new Date(),
  };
  
  const entries = loadTimeEntries();
  entries.push(newEntry);
  saveTimeEntries(entries);
  
  return newEntry;
}

export function updateTimeEntry(id: string, updates: Partial<TimeEntry>): TimeEntry | null {
  const entries = loadTimeEntries();
  const index = entries.findIndex(e => e.id === id);
  
  if (index === -1) return null;
  
  entries[index] = {
    ...entries[index],
    ...updates,
  };
  
  saveTimeEntries(entries);
  return entries[index];
}

export function deleteTimeEntry(id: string): boolean {
  const entries = loadTimeEntries();
  const index = entries.findIndex(e => e.id === id);
  
  if (index === -1) return false;
  
  entries.splice(index, 1);
  saveTimeEntries(entries);
  return true;
}

// Invoices
export function saveInvoices(invoices: Invoice[]): void {
  saveToStorage(STORAGE_KEYS.INVOICES, invoices);
}

export function loadInvoices(): Invoice[] {
  return loadFromStorage<Invoice>(STORAGE_KEYS.INVOICES);
}

export function createInvoice(invoice: Omit<Invoice, 'id' | 'createdAt' | 'updatedAt'>): Invoice {
  const newInvoice: Invoice = {
    ...invoice,
    id: uuidv4(),
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  
  const invoices = loadInvoices();
  invoices.push(newInvoice);
  saveInvoices(invoices);
  
  return newInvoice;
}

export function updateInvoice(id: string, updates: Partial<Invoice>): Invoice | null {
  const invoices = loadInvoices();
  const index = invoices.findIndex(i => i.id === id);
  
  if (index === -1) return null;
  
  invoices[index] = {
    ...invoices[index],
    ...updates,
    updatedAt: new Date(),
  };
  
  saveInvoices(invoices);
  return invoices[index];
}

// Quotes
export function saveQuotes(quotes: Quote[]): void {
  saveToStorage(STORAGE_KEYS.QUOTES, quotes);
}

export function loadQuotes(): Quote[] {
  return loadFromStorage<Quote>(STORAGE_KEYS.QUOTES);
}

export function createQuote(quote: Omit<Quote, 'id' | 'createdAt' | 'updatedAt'>): Quote {
  const newQuote: Quote = {
    ...quote,
    id: uuidv4(),
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  
  const quotes = loadQuotes();
  quotes.push(newQuote);
  saveQuotes(quotes);
  
  return newQuote;
}

// Maintenance Contracts
export function saveMaintenanceContracts(contracts: MaintenanceContract[]): void {
  saveToStorage(STORAGE_KEYS.MAINTENANCE, contracts);
}

export function loadMaintenanceContracts(): MaintenanceContract[] {
  return loadFromStorage<MaintenanceContract>(STORAGE_KEYS.MAINTENANCE);
}

export function createMaintenanceContract(contract: Omit<MaintenanceContract, 'id' | 'createdAt' | 'updatedAt'>): MaintenanceContract {
  const newContract: MaintenanceContract = {
    ...contract,
    id: uuidv4(),
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  
  const contracts = loadMaintenanceContracts();
  contracts.push(newContract);
  saveMaintenanceContracts(contracts);
  
  return newContract;
}

export function updateMaintenanceContract(id: string, updates: Partial<MaintenanceContract>): MaintenanceContract | null {
  const contracts = loadMaintenanceContracts();
  const index = contracts.findIndex(c => c.id === id);
  
  if (index === -1) return null;
  
  contracts[index] = {
    ...contracts[index],
    ...updates,
    updatedAt: new Date(),
  };
  
  saveMaintenanceContracts(contracts);
  return contracts[index];
}

// Expenses
export function saveExpenses(expenses: Expense[]): void {
  saveToStorage(STORAGE_KEYS.EXPENSES, expenses);
}

export function loadExpenses(): Expense[] {
  return loadFromStorage<Expense>(STORAGE_KEYS.EXPENSES);
}

export function createExpense(expense: Omit<Expense, 'id' | 'createdAt'>): Expense {
  const newExpense: Expense = {
    ...expense,
    id: uuidv4(),
    createdAt: new Date(),
  };
  
  const expenses = loadExpenses();
  expenses.push(newExpense);
  saveExpenses(expenses);
  
  return newExpense;
}

// Export/Import functionality
export function exportData() {
  return {
    customers: loadCustomers(),
    projects: loadProjects(),
    timeEntries: loadTimeEntries(),
    invoices: loadInvoices(),
    quotes: loadQuotes(),
    maintenance: loadMaintenanceContracts(),
    expenses: loadExpenses(),
    exportDate: new Date(),
  };
}

export function importData(data: ReturnType<typeof exportData>) {
  if (data.customers) saveCustomers(data.customers);
  if (data.projects) saveProjects(data.projects);
  if (data.timeEntries) saveTimeEntries(data.timeEntries);
  if (data.invoices) saveInvoices(data.invoices);
  if (data.quotes) saveQuotes(data.quotes);
  if (data.maintenance) saveMaintenanceContracts(data.maintenance);
  if (data.expenses) saveExpenses(data.expenses);
}