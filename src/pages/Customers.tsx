import { useState } from 'react';
import { 
  loadCustomers, 
  loadProjects, 
  loadInvoices,
  createCustomer, 
  // updateCustomer, 
  deleteCustomer 
} from '../utils/storage';
import type { Customer } from '../types';

export default function Customers() {
  const [customers, setCustomers] = useState(() => loadCustomers());
  const [projects] = useState(() => loadProjects());
  const [invoices] = useState(() => loadInvoices());
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'details'>('list');

  const handleCreateCustomer = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    const newCustomer = createCustomer({
      name: formData.get('name') as string,
      company: formData.get('company') as string,
      email: formData.get('email') as string,
      phone: formData.get('phone') as string,
      address: formData.get('address') as string,
      notes: formData.get('notes') as string,
    });

    setCustomers([...customers, newCustomer]);
    setIsCreateModalOpen(false);
    e.currentTarget.reset();
  };

  // const handleUpdateCustomer = (customerId: string, updates: Partial<Customer>) => {
  //   const updated = updateCustomer(customerId, updates);
  //   if (updated) {
  //     setCustomers(customers.map(c => c.id === customerId ? updated : c));
  //     if (selectedCustomer?.id === customerId) {
  //       setSelectedCustomer(updated);
  //     }
  //   }
  // };

  const handleDeleteCustomer = (customerId: string) => {
    // Check if customer has projects or invoices
    const customerProjects = projects.filter(p => p.customerId === customerId);
    const customerInvoices = invoices.filter(i => i.customerId === customerId);
    
    if (customerProjects.length > 0 || customerInvoices.length > 0) {
      alert('Kunde kann nicht gelöscht werden: Es existieren noch Projekte oder Rechnungen.');
      return;
    }

    if (confirm('Kunde wirklich löschen?')) {
      if (deleteCustomer(customerId)) {
        setCustomers(customers.filter(c => c.id !== customerId));
        if (selectedCustomer?.id === customerId) {
          setSelectedCustomer(null);
          setViewMode('list');
        }
      }
    }
  };

  const getCustomerStats = (customerId: string) => {
    const customerProjects = projects.filter(p => p.customerId === customerId);
    const customerInvoices = invoices.filter(i => i.customerId === customerId);
    const totalRevenue = customerInvoices
      .filter(i => i.status === 'Paid')
      .reduce((sum, i) => sum + i.total, 0);
    const outstandingAmount = customerInvoices
      .filter(i => ['Sent', 'Overdue'].includes(i.status))
      .reduce((sum, i) => sum + i.total, 0);

    return {
      projectCount: customerProjects.length,
      invoiceCount: customerInvoices.length,
      totalRevenue,
      outstandingAmount,
      activeProjects: customerProjects.filter(p => p.status === 'Aktiv').length,
    };
  };

  const formatCurrency = (amount: number) => 
    new Intl.NumberFormat('de-CH', { style: 'currency', currency: 'CHF' }).format(amount);

  const renderCustomerDetails = (customer: Customer) => {
    const stats = getCustomerStats(customer.id);
    const customerProjects = projects.filter(p => p.customerId === customer.id);
    const customerInvoices = invoices.filter(i => i.customerId === customer.id).slice(0, 10);

    return (
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
          <button 
            className="btn btn-secondary"
            onClick={() => setViewMode('list')}
          >
            ← Zurück
          </button>
          <h2 style={{ margin: 0 }}>{customer.name}</h2>
        </div>

        <div className="grid grid-2" style={{ marginBottom: '2rem' }}>
          {/* Customer Info */}
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Kontaktdaten</h3>
            </div>
            <div className="card-content">
              <div style={{ display: 'grid', gap: '1rem' }}>
                <div>
                  <strong>Firma:</strong> {customer.company}
                </div>
                <div>
                  <strong>E-Mail:</strong> 
                  <a href={`mailto:${customer.email}`} style={{ color: 'var(--accent)', marginLeft: '0.5rem' }}>
                    {customer.email}
                  </a>
                </div>
                <div>
                  <strong>Telefon:</strong> 
                  <a href={`tel:${customer.phone}`} style={{ color: 'var(--accent)', marginLeft: '0.5rem' }}>
                    {customer.phone}
                  </a>
                </div>
                <div>
                  <strong>Adresse:</strong><br />
                  <div style={{ whiteSpace: 'pre-line' }}>{customer.address}</div>
                </div>
                {customer.notes && (
                  <div>
                    <strong>Notizen:</strong><br />
                    <div style={{ whiteSpace: 'pre-line' }}>{customer.notes}</div>
                  </div>
                )}
              </div>
              
              <div style={{ marginTop: '1.5rem', display: 'flex', gap: '0.5rem' }}>
                <button 
                  className="btn btn-primary btn-small"
                  onClick={() => {/* TODO: Edit customer */}}
                >
                  ✏️ Bearbeiten
                </button>
                <button 
                  className="btn btn-danger btn-small"
                  onClick={() => handleDeleteCustomer(customer.id)}
                >
                  🗑️ Löschen
                </button>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Statistiken</h3>
            </div>
            <div className="card-content">
              <div className="grid grid-2" style={{ gap: '1rem' }}>
                <div className="stat-card">
                  <div className="stat-value">{stats.projectCount}</div>
                  <div className="stat-label">Projekte</div>
                </div>
                <div className="stat-card">
                  <div className="stat-value">{stats.activeProjects}</div>
                  <div className="stat-label">Aktiv</div>
                </div>
                <div className="stat-card">
                  <div className="stat-value">{formatCurrency(stats.totalRevenue)}</div>
                  <div className="stat-label">Umsatz</div>
                </div>
                <div className="stat-card">
                  <div className="stat-value">{formatCurrency(stats.outstandingAmount)}</div>
                  <div className="stat-label">Offen</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Projects and Invoices */}
        <div className="grid grid-2">
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Projekte</h3>
            </div>
            <div className="card-content">
              {customerProjects.length === 0 ? (
                <p style={{ color: 'var(--text-secondary)' }}>Noch keine Projekte</p>
              ) : (
                <div className="table-container">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Projekt</th>
                        <th>Status</th>
                        <th>Paket</th>
                      </tr>
                    </thead>
                    <tbody>
                      {customerProjects.map(project => (
                        <tr key={project.id}>
                          <td>{project.name}</td>
                          <td>
                            <span className={`badge ${
                              project.status === 'Aktiv' ? 'badge-success' :
                              project.status === 'Abgeschlossen' ? 'badge-success' :
                              project.status === 'Lead' ? 'badge-info' :
                              project.status === 'Angebot' ? 'badge-warning' :
                              'badge-error'
                            }`}>
                              {project.status}
                            </span>
                          </td>
                          <td>{project.package}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Rechnungen</h3>
            </div>
            <div className="card-content">
              {customerInvoices.length === 0 ? (
                <p style={{ color: 'var(--text-secondary)' }}>Noch keine Rechnungen</p>
              ) : (
                <div className="table-container">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Nr.</th>
                        <th>Datum</th>
                        <th>Betrag</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {customerInvoices.map(invoice => (
                        <tr key={invoice.id}>
                          <td>{invoice.invoiceNumber}</td>
                          <td>{new Date(invoice.issueDate).toLocaleDateString('de-CH')}</td>
                          <td>{formatCurrency(invoice.total)}</td>
                          <td>
                            <span className={`badge ${
                              invoice.status === 'Paid' ? 'badge-success' :
                              invoice.status === 'Sent' ? 'badge-info' :
                              invoice.status === 'Overdue' ? 'badge-error' :
                              'badge-neutral'
                            }`}>
                              {invoice.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderCustomerList = () => (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem' }}>
        <div>
          <h2>Kunden verwalten</h2>
          <p style={{ color: 'var(--text-secondary)', margin: '0.5rem 0 0' }}>
            {customers.length} Kunden insgesamt
          </p>
        </div>
        <button 
          className="btn btn-primary"
          onClick={() => setIsCreateModalOpen(true)}
        >
          ➕ Neuer Kunde
        </button>
      </div>

      <div className="card">
        <div className="card-content">
          {customers.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '2rem' }}>
              Noch keine Kunden vorhanden
            </p>
          ) : (
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Firma</th>
                    <th>E-Mail</th>
                    <th>Projekte</th>
                    <th>Umsatz</th>
                    <th>Aktionen</th>
                  </tr>
                </thead>
                <tbody>
                  {customers.map(customer => {
                    const stats = getCustomerStats(customer.id);
                    return (
                      <tr key={customer.id}>
                        <td>
                          <button
                            style={{ 
                              background: 'none', 
                              border: 'none', 
                              color: 'var(--accent)',
                              cursor: 'pointer',
                              fontWeight: 500 
                            }}
                            onClick={() => {
                              setSelectedCustomer(customer);
                              setViewMode('details');
                            }}
                          >
                            {customer.name}
                          </button>
                        </td>
                        <td>{customer.company}</td>
                        <td>
                          <a href={`mailto:${customer.email}`} style={{ color: 'var(--accent)' }}>
                            {customer.email}
                          </a>
                        </td>
                        <td>
                          <span>{stats.projectCount}</span>
                          {stats.activeProjects > 0 && (
                            <span className="badge badge-success" style={{ marginLeft: '0.5rem' }}>
                              {stats.activeProjects} aktiv
                            </span>
                          )}
                        </td>
                        <td>{formatCurrency(stats.totalRevenue)}</td>
                        <td>
                          <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <button 
                              className="btn btn-small btn-secondary"
                              onClick={() => {
                                setSelectedCustomer(customer);
                                setViewMode('details');
                              }}
                            >
                              👁️
                            </button>
                            <button 
                              className="btn btn-small btn-danger"
                              onClick={() => handleDeleteCustomer(customer.id)}
                            >
                              🗑️
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Kunden (CRM)</h1>
        <p className="page-subtitle">Verwalte deine Kunden und deren Historie</p>
      </div>

      {viewMode === 'list' && renderCustomerList()}
      {viewMode === 'details' && selectedCustomer && renderCustomerDetails(selectedCustomer)}

      {/* Create Customer Modal */}
      {isCreateModalOpen && (
        <div className="modal-overlay" style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.7)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
        }}>
          <div className="modal" style={{
            background: 'var(--bg-secondary)',
            border: '1px solid var(--border)',
            borderRadius: '0.5rem',
            padding: '2rem',
            width: '500px',
            maxWidth: '90vw',
            maxHeight: '90vh',
            overflowY: 'auto',
          }}>
            <h2 style={{ margin: '0 0 1.5rem', color: 'var(--text-primary)' }}>Neuer Kunde</h2>
            
            <form onSubmit={handleCreateCustomer}>
              <div className="form-group">
                <label className="form-label">Name</label>
                <input name="name" className="form-input" required />
              </div>

              <div className="form-group">
                <label className="form-label">Firma</label>
                <input name="company" className="form-input" required />
              </div>

              <div className="grid grid-2">
                <div className="form-group">
                  <label className="form-label">E-Mail</label>
                  <input name="email" type="email" className="form-input" required />
                </div>
                
                <div className="form-group">
                  <label className="form-label">Telefon</label>
                  <input name="phone" className="form-input" />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Adresse</label>
                <textarea name="address" className="form-textarea" />
              </div>

              <div className="form-group">
                <label className="form-label">Notizen</label>
                <textarea name="notes" className="form-textarea" />
              </div>

              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                <button 
                  type="button" 
                  className="btn btn-secondary"
                  onClick={() => setIsCreateModalOpen(false)}
                >
                  Abbrechen
                </button>
                <button type="submit" className="btn btn-primary">
                  Kunde erstellen
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}