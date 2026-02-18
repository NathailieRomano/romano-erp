import { useState, useMemo } from 'react';
import { 
  loadInvoices, 
  loadQuotes, 
  loadExpenses, 
  loadCustomers,
  // createInvoice, 
  // createQuote, 
  // createExpense,
  updateInvoice 
} from '../utils/storage';
import type { InvoiceStatus, QuoteStatus } from '../types';

type FinanceTab = 'invoices' | 'quotes' | 'expenses' | 'overview';

export default function Finance() {
  const [activeTab, setActiveTab] = useState<FinanceTab>('overview');
  const [invoices, setInvoices] = useState(() => loadInvoices());
  const [quotes] = useState(() => loadQuotes());
  const [expenses] = useState(() => loadExpenses());
  const [customers] = useState(() => loadCustomers());

  const financeStats = useMemo(() => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    // Monthly revenue (paid invoices)
    const monthlyRevenue = invoices
      .filter(inv => {
        const date = new Date(inv.createdAt);
        return date.getMonth() === currentMonth && 
               date.getFullYear() === currentYear &&
               inv.status === 'Paid';
      })
      .reduce((sum, inv) => sum + inv.total, 0);

    // Outstanding invoices
    const outstanding = invoices
      .filter(inv => ['Sent', 'Overdue'].includes(inv.status))
      .reduce((sum, inv) => sum + inv.total, 0);

    // Monthly expenses
    const monthlyExpenses = expenses
      .filter(exp => {
        const date = new Date(exp.date);
        return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
      })
      .reduce((sum, exp) => sum + exp.amount, 0);

    // Profit/Loss
    const profit = monthlyRevenue - monthlyExpenses;

    // Pending quotes
    const pendingQuotes = quotes.filter(q => q.status === 'Sent').length;

    return {
      monthlyRevenue,
      outstanding,
      monthlyExpenses,
      profit,
      pendingQuotes,
    };
  }, [invoices, quotes, expenses]);

  const updateInvoiceStatus = (invoiceId: string, status: InvoiceStatus) => {
    const updated = updateInvoice(invoiceId, { status });
    if (updated) {
      setInvoices(invoices.map(inv => inv.id === invoiceId ? updated : inv));
    }
  };

  const formatCurrency = (amount: number) => 
    new Intl.NumberFormat('de-CH', { style: 'currency', currency: 'CHF' }).format(amount);

  const getStatusBadgeClass = (status: InvoiceStatus | QuoteStatus) => {
    switch (status) {
      case 'Paid': return 'badge-success';
      case 'Sent': return 'badge-info';
      case 'Draft': return 'badge-neutral';
      case 'Overdue': return 'badge-error';
      case 'Accepted': return 'badge-success';
      case 'Rejected': return 'badge-error';
      case 'Expired': return 'badge-error';
      case 'Cancelled': return 'badge-error';
      default: return 'badge-neutral';
    }
  };

  const getCustomerName = (customerId: string) => {
    const customer = customers.find(c => c.id === customerId);
    return customer ? customer.name : 'Unbekannt';
  };

  const renderOverview = () => (
    <div>
      {/* Stats Cards */}
      <div className="grid grid-4" style={{ marginBottom: '2rem' }}>
        <div className="stat-card">
          <div className="stat-value">{formatCurrency(financeStats.monthlyRevenue)}</div>
          <div className="stat-label">Monatsumsatz</div>
        </div>
        
        <div className="stat-card">
          <div className="stat-value">{formatCurrency(financeStats.outstanding)}</div>
          <div className="stat-label">Ausstehend</div>
        </div>
        
        <div className="stat-card">
          <div className="stat-value">{formatCurrency(financeStats.monthlyExpenses)}</div>
          <div className="stat-label">Ausgaben</div>
        </div>
        
        <div className="stat-card">
          <div className="stat-value" style={{ 
            color: financeStats.profit >= 0 ? 'var(--success)' : 'var(--error)' 
          }}>
            {formatCurrency(financeStats.profit)}
          </div>
          <div className="stat-label">Gewinn/Verlust</div>
        </div>
      </div>

      {/* Recent Invoices and Quotes */}
      <div className="grid grid-2">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Aktuelle Rechnungen</h3>
          </div>
          <div className="card-content">
            {invoices.slice(0, 5).map(invoice => (
              <div key={invoice.id} style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                padding: '0.75rem 0',
                borderBottom: '1px solid var(--border)'
              }}>
                <div>
                  <div style={{ fontWeight: 500 }}>{invoice.invoiceNumber}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                    {getCustomerName(invoice.customerId)}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div>{formatCurrency(invoice.total)}</div>
                  <span className={`badge ${getStatusBadgeClass(invoice.status)}`}>
                    {invoice.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Offene Angebote</h3>
          </div>
          <div className="card-content">
            {quotes.filter(q => q.status === 'Sent').slice(0, 5).map(quote => (
              <div key={quote.id} style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                padding: '0.75rem 0',
                borderBottom: '1px solid var(--border)'
              }}>
                <div>
                  <div style={{ fontWeight: 500 }}>{quote.quoteNumber}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                    {getCustomerName(quote.customerId)}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div>{formatCurrency(quote.total)}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                    bis {new Date(quote.validUntil).toLocaleDateString('de-CH')}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderInvoices = () => (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem' }}>
        <h2>Rechnungen</h2>
        <button className="btn btn-primary">
          ➕ Neue Rechnung
        </button>
      </div>
      
      <div className="card">
        <div className="card-content">
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Nr.</th>
                  <th>Kunde</th>
                  <th>Datum</th>
                  <th>Fällig</th>
                  <th>Betrag</th>
                  <th>Status</th>
                  <th>Aktionen</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map(invoice => (
                  <tr key={invoice.id}>
                    <td>{invoice.invoiceNumber}</td>
                    <td>{getCustomerName(invoice.customerId)}</td>
                    <td>{new Date(invoice.issueDate).toLocaleDateString('de-CH')}</td>
                    <td>{new Date(invoice.dueDate).toLocaleDateString('de-CH')}</td>
                    <td>{formatCurrency(invoice.total)}</td>
                    <td>
                      <span className={`badge ${getStatusBadgeClass(invoice.status)}`}>
                        {invoice.status}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        {invoice.status === 'Sent' && (
                          <button 
                            className="btn btn-small btn-success"
                            onClick={() => updateInvoiceStatus(invoice.id, 'Paid')}
                          >
                            ✓ Bezahlt
                          </button>
                        )}
                        <button className="btn btn-small btn-secondary">
                          ✏️
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );

  const renderQuotes = () => (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem' }}>
        <h2>Angebote</h2>
        <button className="btn btn-primary">
          ➕ Neues Angebot
        </button>
      </div>
      
      <div className="card">
        <div className="card-content">
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Nr.</th>
                  <th>Kunde</th>
                  <th>Datum</th>
                  <th>Gültig bis</th>
                  <th>Betrag</th>
                  <th>Status</th>
                  <th>Aktionen</th>
                </tr>
              </thead>
              <tbody>
                {quotes.map(quote => (
                  <tr key={quote.id}>
                    <td>{quote.quoteNumber}</td>
                    <td>{getCustomerName(quote.customerId)}</td>
                    <td>{new Date(quote.createdAt).toLocaleDateString('de-CH')}</td>
                    <td>{new Date(quote.validUntil).toLocaleDateString('de-CH')}</td>
                    <td>{formatCurrency(quote.total)}</td>
                    <td>
                      <span className={`badge ${getStatusBadgeClass(quote.status)}`}>
                        {quote.status}
                      </span>
                    </td>
                    <td>
                      <button className="btn btn-small btn-secondary">
                        ✏️
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );

  const renderExpenses = () => (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem' }}>
        <h2>Ausgaben</h2>
        <button className="btn btn-primary">
          ➕ Neue Ausgabe
        </button>
      </div>
      
      <div className="card">
        <div className="card-content">
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Datum</th>
                  <th>Kategorie</th>
                  <th>Beschreibung</th>
                  <th>Betrag</th>
                  <th>Wiederkehrend</th>
                  <th>Aktionen</th>
                </tr>
              </thead>
              <tbody>
                {expenses.map(expense => (
                  <tr key={expense.id}>
                    <td>{new Date(expense.date).toLocaleDateString('de-CH')}</td>
                    <td>{expense.category}</td>
                    <td>{expense.description}</td>
                    <td>{formatCurrency(expense.amount)}</td>
                    <td>{expense.isRecurring ? '✓' : '✗'}</td>
                    <td>
                      <button className="btn btn-small btn-secondary">
                        ✏️
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Finanzen</h1>
        <p className="page-subtitle">Rechnungen, Angebote und Ausgaben verwalten</p>
      </div>

      {/* Tab Navigation */}
      <div style={{ 
        display: 'flex', 
        borderBottom: '1px solid var(--border)', 
        marginBottom: '2rem' 
      }}>
        {[
          { key: 'overview', label: 'Übersicht', icon: '📊' },
          { key: 'invoices', label: 'Rechnungen', icon: '🧾' },
          { key: 'quotes', label: 'Angebote', icon: '💼' },
          { key: 'expenses', label: 'Ausgaben', icon: '💸' },
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key as FinanceTab)}
            style={{
              background: 'none',
              border: 'none',
              padding: '1rem 1.5rem',
              color: activeTab === tab.key ? 'var(--text-primary)' : 'var(--text-secondary)',
              borderBottom: activeTab === tab.key ? '2px solid var(--accent)' : '2px solid transparent',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
            }}
          >
            <span>{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && renderOverview()}
      {activeTab === 'invoices' && renderInvoices()}
      {activeTab === 'quotes' && renderQuotes()}
      {activeTab === 'expenses' && renderExpenses()}
    </div>
  );
}