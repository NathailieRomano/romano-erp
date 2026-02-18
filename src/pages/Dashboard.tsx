import { useMemo } from 'react';
import { loadProjects, loadInvoices, loadTimeEntries, loadMaintenanceContracts } from '../utils/storage';
import { PACKAGE_PRICES } from '../types';

export default function Dashboard() {
  const projects = loadProjects();
  const invoices = loadInvoices();
  const timeEntries = loadTimeEntries();
  const maintenanceContracts = loadMaintenanceContracts();

  const stats = useMemo(() => {
    // Open projects
    const openProjects = projects.filter(p => ['Lead', 'Angebot', 'Aktiv'].includes(p.status));
    
    // Outstanding invoices
    const outstandingInvoices = invoices.filter(i => ['Sent', 'Overdue'].includes(i.status));
    const outstandingAmount = outstandingInvoices.reduce((sum, inv) => sum + inv.total, 0);
    
    // Monthly revenue (current month)
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    const monthlyRevenue = invoices
      .filter(inv => {
        const invoiceDate = new Date(inv.createdAt);
        return invoiceDate.getMonth() === currentMonth && 
               invoiceDate.getFullYear() === currentYear &&
               inv.status === 'Paid';
      })
      .reduce((sum, inv) => sum + inv.total, 0);
    
    // Weekly hours (current week)
    const now = new Date();
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - now.getDay());
    weekStart.setHours(0, 0, 0, 0);
    
    const weeklyHours = timeEntries
      .filter(entry => new Date(entry.createdAt) >= weekStart)
      .reduce((sum, entry) => sum + entry.duration, 0) / 60; // Convert minutes to hours

    // Active maintenance revenue
    const monthlyMaintenance = maintenanceContracts
      .filter(contract => contract.status === 'Active')
      .reduce((sum, contract) => sum + contract.monthlyRate, 0);

    return {
      openProjects: openProjects.length,
      outstandingAmount,
      monthlyRevenue,
      weeklyHours: Math.round(weeklyHours * 10) / 10,
      monthlyMaintenance,
    };
  }, [projects, invoices, timeEntries, maintenanceContracts]);

  const recentProjects = projects
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 5);

  const recentTimeEntries = timeEntries
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  const formatCurrency = (amount: number) => 
    new Intl.NumberFormat('de-CH', { style: 'currency', currency: 'CHF' }).format(amount);

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'Aktiv': return 'badge-success';
      case 'Lead': return 'badge-info';
      case 'Angebot': return 'badge-warning';
      case 'Abgeschlossen': return 'badge-success';
      case 'Storniert': return 'badge-error';
      default: return 'badge-neutral';
    }
  };

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}:${mins.toString().padStart(2, '0')}h`;
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Dashboard</h1>
        <p className="page-subtitle">Übersicht über dein Business</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-4" style={{ marginBottom: '2rem' }}>
        <div className="stat-card">
          <div className="stat-value">{stats.openProjects}</div>
          <div className="stat-label">Offene Projekte</div>
        </div>
        
        <div className="stat-card">
          <div className="stat-value">{formatCurrency(stats.outstandingAmount)}</div>
          <div className="stat-label">Ausstehende Rechnungen</div>
        </div>
        
        <div className="stat-card">
          <div className="stat-value">{formatCurrency(stats.monthlyRevenue)}</div>
          <div className="stat-label">Monatsumsatz</div>
        </div>
        
        <div className="stat-card">
          <div className="stat-value">{stats.weeklyHours}h</div>
          <div className="stat-label">Stunden diese Woche</div>
        </div>
      </div>

      <div className="grid grid-2">
        {/* Recent Projects */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Aktuelle Projekte</h2>
          </div>
          <div className="card-content">
            {recentProjects.length === 0 ? (
              <p style={{ color: 'var(--text-secondary)' }}>Noch keine Projekte vorhanden</p>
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
                    {recentProjects.map(project => (
                      <tr key={project.id}>
                        <td>{project.name}</td>
                        <td>
                          <span className={`badge ${getStatusBadgeClass(project.status)}`}>
                            {project.status}
                          </span>
                        </td>
                        <td>{formatCurrency(PACKAGE_PRICES[project.package])}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Recent Time Entries */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Letzte Zeiteinträge</h2>
          </div>
          <div className="card-content">
            {recentTimeEntries.length === 0 ? (
              <p style={{ color: 'var(--text-secondary)' }}>Noch keine Zeiteinträge vorhanden</p>
            ) : (
              <div className="table-container">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Beschreibung</th>
                      <th>Dauer</th>
                      <th>Datum</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentTimeEntries.map(entry => {
                      const project = projects.find(p => p.id === entry.projectId);
                      return (
                        <tr key={entry.id}>
                          <td>
                            <div>{entry.description}</div>
                            {project && (
                              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                {project.name}
                              </div>
                            )}
                          </td>
                          <td>{formatDuration(entry.duration)}</td>
                          <td>{new Date(entry.createdAt).toLocaleDateString('de-CH')}</td>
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
    </div>
  );
}