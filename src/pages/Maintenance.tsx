import { useState, useMemo } from 'react';
import { 
  loadMaintenanceContracts, 
  loadCustomers,
  createMaintenanceContract, 
  updateMaintenanceContract 
} from '../utils/storage';
import type { MaintenanceContract, MaintenanceType, MaintenanceStatus } from '../types';
import { MAINTENANCE_PRICES } from '../types';

export default function Maintenance() {
  const [contracts, setContracts] = useState(() => loadMaintenanceContracts());
  const [customers] = useState(() => loadCustomers());
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [filterStatus, setFilterStatus] = useState<MaintenanceStatus | 'All'>('All');

  const stats = useMemo(() => {
    const activeContracts = contracts.filter(c => c.status === 'Active');
    const monthlyRevenue = activeContracts.reduce((sum, c) => sum + c.monthlyRate, 0);
    const careContracts = activeContracts.filter(c => c.type === 'Care').length;
    const carePlusContracts = activeContracts.filter(c => c.type === 'Care+').length;
    const yearlyRevenue = monthlyRevenue * 12;

    return {
      totalActive: activeContracts.length,
      monthlyRevenue,
      yearlyRevenue,
      careContracts,
      carePlusContracts,
    };
  }, [contracts]);

  const filteredContracts = useMemo(() => {
    if (filterStatus === 'All') return contracts;
    return contracts.filter(c => c.status === filterStatus);
  }, [contracts, filterStatus]);

  const handleCreateContract = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    const type = formData.get('type') as MaintenanceType;
    const monthlyRate = MAINTENANCE_PRICES[type];
    
    const newContract = createMaintenanceContract({
      customerId: formData.get('customerId') as string,
      type,
      status: formData.get('status') as MaintenanceStatus,
      monthlyRate,
      startDate: new Date(formData.get('startDate') as string),
      endDate: formData.get('endDate') ? new Date(formData.get('endDate') as string) : undefined,
      notes: formData.get('notes') as string,
    });

    setContracts([...contracts, newContract]);
    setIsCreateModalOpen(false);
    e.currentTarget.reset();
  };

  const handleUpdateContract = (contractId: string, updates: Partial<MaintenanceContract>) => {
    const updated = updateMaintenanceContract(contractId, updates);
    if (updated) {
      setContracts(contracts.map(c => c.id === contractId ? updated : c));
    }
  };

  const formatCurrency = (amount: number) => 
    new Intl.NumberFormat('de-CH', { style: 'currency', currency: 'CHF' }).format(amount);

  const getCustomerName = (customerId: string) => {
    const customer = customers.find(c => c.id === customerId);
    return customer ? `${customer.name} (${customer.company})` : 'Unbekannt';
  };

  const getStatusBadgeClass = (status: MaintenanceStatus) => {
    return status === 'Active' ? 'badge-success' : 'badge-error';
  };

  const getTypeIcon = (type: MaintenanceType) => {
    return type === 'Care+' ? '⭐' : '🔧';
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Wartungsverträge</h1>
        <p className="page-subtitle">Care & Care+ Verträge verwalten</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-4" style={{ marginBottom: '2rem' }}>
        <div className="stat-card">
          <div className="stat-value">{stats.totalActive}</div>
          <div className="stat-label">Aktive Verträge</div>
        </div>
        
        <div className="stat-card">
          <div className="stat-value">{formatCurrency(stats.monthlyRevenue)}</div>
          <div className="stat-label">Monatlich</div>
        </div>
        
        <div className="stat-card">
          <div className="stat-value">{formatCurrency(stats.yearlyRevenue)}</div>
          <div className="stat-label">Jährlich</div>
        </div>
        
        <div className="stat-card">
          <div className="stat-value">
            🔧 {stats.careContracts} • ⭐ {stats.carePlusContracts}
          </div>
          <div className="stat-label">Care / Care+</div>
        </div>
      </div>

      {/* Header Actions */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <label>
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginRight: '0.5rem' }}>
              Filter:
            </span>
            <select 
              className="form-select" 
              value={filterStatus} 
              onChange={(e) => setFilterStatus(e.target.value as MaintenanceStatus | 'All')}
              style={{ width: '150px' }}
            >
              <option value="All">Alle</option>
              <option value="Active">Aktiv</option>
              <option value="Cancelled">Gekündigt</option>
            </select>
          </label>
        </div>
        
        <button 
          className="btn btn-primary"
          onClick={() => setIsCreateModalOpen(true)}
        >
          ➕ Neuer Vertrag
        </button>
      </div>

      {/* Contracts Table */}
      <div className="card">
        <div className="card-content">
          {filteredContracts.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '2rem' }}>
              {filterStatus === 'All' ? 'Noch keine Wartungsverträge vorhanden' : `Keine ${filterStatus === 'Active' ? 'aktiven' : 'gekündigten'} Verträge gefunden`}
            </p>
          ) : (
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>Kunde</th>
                    <th>Typ</th>
                    <th>Status</th>
                    <th>Monatlich</th>
                    <th>Start</th>
                    <th>Ende</th>
                    <th>Aktionen</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredContracts.map(contract => (
                    <tr key={contract.id}>
                      <td>{getCustomerName(contract.customerId)}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <span>{getTypeIcon(contract.type)}</span>
                          <span>{contract.type}</span>
                        </div>
                      </td>
                      <td>
                        <span className={`badge ${getStatusBadgeClass(contract.status)}`}>
                          {contract.status === 'Active' ? 'Aktiv' : 'Gekündigt'}
                        </span>
                      </td>
                      <td>{formatCurrency(contract.monthlyRate)}</td>
                      <td>{new Date(contract.startDate).toLocaleDateString('de-CH')}</td>
                      <td>
                        {contract.endDate ? 
                          new Date(contract.endDate).toLocaleDateString('de-CH') : 
                          '—'
                        }
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          {contract.status === 'Active' && (
                            <button 
                              className="btn btn-small btn-warning"
                              onClick={() => handleUpdateContract(contract.id, { 
                                status: 'Cancelled', 
                                endDate: new Date() 
                              })}
                            >
                              🚫 Kündigen
                            </button>
                          )}
                          {contract.status === 'Cancelled' && (
                            <button 
                              className="btn btn-small btn-success"
                              onClick={() => handleUpdateContract(contract.id, { 
                                status: 'Active', 
                                endDate: undefined 
                              })}
                            >
                              ✅ Reaktivieren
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
          )}
        </div>
      </div>

      {/* Pricing Info */}
      <div className="card" style={{ marginTop: '2rem' }}>
        <div className="card-header">
          <h3 className="card-title">Wartungsverträge</h3>
        </div>
        <div className="card-content">
          <div className="grid grid-2">
            <div style={{ 
              padding: '1.5rem', 
              background: 'var(--bg-tertiary)', 
              borderRadius: '0.5rem',
              border: '1px solid var(--border)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                <span style={{ fontSize: '1.5rem' }}>🔧</span>
                <h4 style={{ margin: 0, fontSize: '1.125rem' }}>Care</h4>
              </div>
              <div style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '0.5rem' }}>
                {formatCurrency(MAINTENANCE_PRICES.Care)} <span style={{ fontSize: '1rem', fontWeight: 400 }}>/Monat</span>
              </div>
              <ul style={{ color: 'var(--text-secondary)', margin: 0, paddingLeft: '1.5rem' }}>
                <li>Regelmäßige Updates</li>
                <li>Backup-Monitoring</li>
                <li>Basis-Support</li>
                <li>Monatlicher Check</li>
              </ul>
            </div>

            <div style={{ 
              padding: '1.5rem', 
              background: 'var(--bg-tertiary)', 
              borderRadius: '0.5rem',
              border: '1px solid var(--accent)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                <span style={{ fontSize: '1.5rem' }}>⭐</span>
                <h4 style={{ margin: 0, fontSize: '1.125rem' }}>Care+</h4>
                <span className="badge badge-info">Empfohlen</span>
              </div>
              <div style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '0.5rem' }}>
                {formatCurrency(MAINTENANCE_PRICES['Care+'])} <span style={{ fontSize: '1rem', fontWeight: 400 }}>/Monat</span>
              </div>
              <ul style={{ color: 'var(--text-secondary)', margin: 0, paddingLeft: '1.5rem' }}>
                <li>Alles von Care</li>
                <li>Erweiterte Sicherheit</li>
                <li>Performance-Optimierung</li>
                <li>Priority-Support</li>
                <li>Kleine Anpassungen inklusive</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Create Contract Modal */}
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
            <h2 style={{ margin: '0 0 1.5rem', color: 'var(--text-primary)' }}>Neuer Wartungsvertrag</h2>
            
            <form onSubmit={handleCreateContract}>
              <div className="form-group">
                <label className="form-label">Kunde</label>
                <select name="customerId" className="form-select" required>
                  <option value="">Kunde auswählen</option>
                  {customers.map(customer => (
                    <option key={customer.id} value={customer.id}>
                      {customer.name} ({customer.company})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-2">
                <div className="form-group">
                  <label className="form-label">Wartungstyp</label>
                  <select name="type" className="form-select" required>
                    <option value="Care">🔧 Care (CHF {MAINTENANCE_PRICES.Care}/Mt)</option>
                    <option value="Care+">⭐ Care+ (CHF {MAINTENANCE_PRICES['Care+']}/Mt)</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Status</label>
                  <select name="status" className="form-select" required>
                    <option value="Active">Aktiv</option>
                    <option value="Cancelled">Gekündigt</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-2">
                <div className="form-group">
                  <label className="form-label">Startdatum</label>
                  <input name="startDate" type="date" className="form-input" required />
                </div>

                <div className="form-group">
                  <label className="form-label">Enddatum (optional)</label>
                  <input name="endDate" type="date" className="form-input" />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Notizen</label>
                <textarea name="notes" className="form-textarea" placeholder="Besondere Vereinbarungen, etc."></textarea>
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
                  Vertrag erstellen
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}