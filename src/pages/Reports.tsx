import { useState, useMemo } from 'react';
import { 
  loadProjects, 
  loadInvoices, 
  loadTimeEntries, 
  loadCustomers,
  // loadMaintenanceContracts,
  loadExpenses 
} from '../utils/storage';
import { PACKAGE_PRICES } from '../types';

export default function Reports() {
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [projects] = useState(() => loadProjects());
  const [invoices] = useState(() => loadInvoices());
  const [timeEntries] = useState(() => loadTimeEntries());
  const [customers] = useState(() => loadCustomers());
  // const [maintenanceContracts] = useState(() => loadMaintenanceContracts());
  const [expenses] = useState(() => loadExpenses());

  const yearlyStats = useMemo(() => {
    // Filter data for selected year
    const yearInvoices = invoices.filter(inv => {
      const year = new Date(inv.createdAt).getFullYear();
      return year === selectedYear;
    });

    const yearProjects = projects.filter(proj => {
      const year = new Date(proj.createdAt).getFullYear();
      return year === selectedYear;
    });

    const yearExpenses = expenses.filter(exp => {
      const year = new Date(exp.date).getFullYear();
      return year === selectedYear;
    });

    const yearTimeEntries = timeEntries.filter(entry => {
      const year = new Date(entry.createdAt).getFullYear();
      return year === selectedYear;
    });

    // Calculate totals
    const totalRevenue = yearInvoices
      .filter(inv => inv.status === 'Paid')
      .reduce((sum, inv) => sum + inv.total, 0);

    const totalExpenses = yearExpenses.reduce((sum, exp) => sum + exp.amount, 0);
    const profit = totalRevenue - totalExpenses;

    const totalHours = yearTimeEntries.reduce((sum, entry) => sum + entry.duration, 0) / 60;
    const averageHourlyRate = totalHours > 0 ? totalRevenue / totalHours : 0;

    // Monthly breakdown
    const monthlyData = Array.from({ length: 12 }, (_, monthIndex) => {
      const monthInvoices = yearInvoices.filter(inv => {
        const date = new Date(inv.createdAt);
        return date.getMonth() === monthIndex && inv.status === 'Paid';
      });
      
      const monthExpenses = yearExpenses.filter(exp => {
        const date = new Date(exp.date);
        return date.getMonth() === monthIndex;
      });

      const monthHours = yearTimeEntries
        .filter(entry => new Date(entry.createdAt).getMonth() === monthIndex)
        .reduce((sum, entry) => sum + entry.duration, 0) / 60;

      const revenue = monthInvoices.reduce((sum, inv) => sum + inv.total, 0);
      const expenses = monthExpenses.reduce((sum, exp) => sum + exp.amount, 0);

      return {
        month: monthIndex,
        revenue,
        expenses,
        profit: revenue - expenses,
        hours: monthHours,
      };
    });

    // Project stats
    const completedProjects = yearProjects.filter(p => p.status === 'Abgeschlossen').length;
    const activeProjects = projects.filter(p => p.status === 'Aktiv').length;
    const averageProjectValue = yearProjects.length > 0 ? 
      yearProjects.reduce((sum, p) => sum + PACKAGE_PRICES[p.package], 0) / yearProjects.length : 0;

    // Customer stats
    const newCustomers = customers.filter(c => {
      const year = new Date(c.createdAt).getFullYear();
      return year === selectedYear;
    }).length;

    return {
      totalRevenue,
      totalExpenses,
      profit,
      totalHours,
      averageHourlyRate,
      completedProjects,
      activeProjects,
      averageProjectValue,
      newCustomers,
      monthlyData,
    };
  }, [selectedYear, projects, invoices, timeEntries, customers, expenses]);

  const customerStats = useMemo(() => {
    return customers.map(customer => {
      const customerInvoices = invoices.filter(inv => inv.customerId === customer.id);
      const customerProjects = projects.filter(proj => proj.customerId === customer.id);
      const revenue = customerInvoices
        .filter(inv => inv.status === 'Paid')
        .reduce((sum, inv) => sum + inv.total, 0);
      
      return {
        customer,
        revenue,
        projectCount: customerProjects.length,
        invoiceCount: customerInvoices.length,
      };
    }).sort((a, b) => b.revenue - a.revenue);
  }, [customers, invoices, projects]);

  const formatCurrency = (amount: number) => 
    new Intl.NumberFormat('de-CH', { style: 'currency', currency: 'CHF' }).format(amount);

  const getMonthName = (monthIndex: number) => {
    const months = [
      'Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun',
      'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'
    ];
    return months[monthIndex];
  };

  const availableYears = useMemo(() => {
    const years = new Set<number>();
    
    // Add years from invoices and projects
    invoices.forEach(item => years.add(new Date(item.createdAt).getFullYear()));
    projects.forEach(item => years.add(new Date(item.createdAt).getFullYear()));
    expenses.forEach(item => years.add(new Date(item.date).getFullYear()));
    
    return Array.from(years).sort((a, b) => b - a);
  }, [invoices, projects, expenses]);

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Reports</h1>
        <p className="page-subtitle">Auswertungen und Business Intelligence</p>
      </div>

      {/* Year Selector */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <label>
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginRight: '0.5rem' }}>
              Jahr:
            </span>
            <select 
              className="form-select" 
              value={selectedYear} 
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              style={{ width: '120px' }}
            >
              {availableYears.map(year => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {/* Yearly Overview */}
      <div className="grid grid-4" style={{ marginBottom: '2rem' }}>
        <div className="stat-card">
          <div className="stat-value">{formatCurrency(yearlyStats.totalRevenue)}</div>
          <div className="stat-label">Jahresumsatz</div>
        </div>
        
        <div className="stat-card">
          <div className="stat-value">{formatCurrency(yearlyStats.totalExpenses)}</div>
          <div className="stat-label">Ausgaben</div>
        </div>
        
        <div className="stat-card">
          <div className="stat-value" style={{ 
            color: yearlyStats.profit >= 0 ? 'var(--success)' : 'var(--error)' 
          }}>
            {formatCurrency(yearlyStats.profit)}
          </div>
          <div className="stat-label">Gewinn/Verlust</div>
        </div>
        
        <div className="stat-card">
          <div className="stat-value">{Math.round(yearlyStats.totalHours)}h</div>
          <div className="stat-label">Arbeitsstunden</div>
        </div>
      </div>

      {/* Secondary Stats */}
      <div className="grid grid-4" style={{ marginBottom: '2rem' }}>
        <div className="stat-card">
          <div className="stat-value">{formatCurrency(yearlyStats.averageHourlyRate)}</div>
          <div className="stat-label">Ø Stundensatz</div>
        </div>
        
        <div className="stat-card">
          <div className="stat-value">{yearlyStats.completedProjects}</div>
          <div className="stat-label">Abgeschlossene Projekte</div>
        </div>
        
        <div className="stat-card">
          <div className="stat-value">{formatCurrency(yearlyStats.averageProjectValue)}</div>
          <div className="stat-label">Ø Projektwert</div>
        </div>
        
        <div className="stat-card">
          <div className="stat-value">{yearlyStats.newCustomers}</div>
          <div className="stat-label">Neue Kunden</div>
        </div>
      </div>

      {/* Monthly Breakdown */}
      <div className="card" style={{ marginBottom: '2rem' }}>
        <div className="card-header">
          <h2 className="card-title">Monatliche Entwicklung {selectedYear}</h2>
        </div>
        <div className="card-content">
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Monat</th>
                  <th>Umsatz</th>
                  <th>Ausgaben</th>
                  <th>Gewinn</th>
                  <th>Stunden</th>
                </tr>
              </thead>
              <tbody>
                {yearlyStats.monthlyData.map((month, index) => (
                  <tr key={index}>
                    <td>{getMonthName(month.month)}</td>
                    <td>{formatCurrency(month.revenue)}</td>
                    <td>{formatCurrency(month.expenses)}</td>
                    <td style={{ 
                      color: month.profit >= 0 ? 'var(--success)' : 'var(--error)' 
                    }}>
                      {formatCurrency(month.profit)}
                    </td>
                    <td>{Math.round(month.hours)}h</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr style={{ borderTop: '2px solid var(--border)', fontWeight: 600 }}>
                  <td>Total</td>
                  <td>{formatCurrency(yearlyStats.totalRevenue)}</td>
                  <td>{formatCurrency(yearlyStats.totalExpenses)}</td>
                  <td style={{ 
                    color: yearlyStats.profit >= 0 ? 'var(--success)' : 'var(--error)' 
                  }}>
                    {formatCurrency(yearlyStats.profit)}
                  </td>
                  <td>{Math.round(yearlyStats.totalHours)}h</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </div>

      {/* Customer Analysis */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Top Kunden nach Umsatz</h2>
        </div>
        <div className="card-content">
          {customerStats.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '2rem' }}>
              Noch keine Kundendaten vorhanden
            </p>
          ) : (
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>Kunde</th>
                    <th>Firma</th>
                    <th>Projekte</th>
                    <th>Rechnungen</th>
                    <th>Umsatz</th>
                    <th>Anteil</th>
                  </tr>
                </thead>
                <tbody>
                  {customerStats.slice(0, 10).map(stat => {
                    const percentage = yearlyStats.totalRevenue > 0 ? 
                      (stat.revenue / yearlyStats.totalRevenue) * 100 : 0;
                    
                    return (
                      <tr key={stat.customer.id}>
                        <td>{stat.customer.name}</td>
                        <td>{stat.customer.company}</td>
                        <td>{stat.projectCount}</td>
                        <td>{stat.invoiceCount}</td>
                        <td>{formatCurrency(stat.revenue)}</td>
                        <td>{percentage.toFixed(1)}%</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Package Analysis */}
      <div className="card" style={{ marginTop: '2rem' }}>
        <div className="card-header">
          <h2 className="card-title">Projekt-Pakete Analyse</h2>
        </div>
        <div className="card-content">
          <div className="grid grid-3">
            {(['Starter', 'Business', 'Premium'] as const).map(packageType => {
              const packageProjects = projects.filter(p => p.package === packageType);
              const count = packageProjects.length;
              const revenue = count * PACKAGE_PRICES[packageType];
              
              return (
                <div key={packageType} className="stat-card">
                  <div className="stat-value">{count}</div>
                  <div className="stat-label">{packageType}</div>
                  <div style={{ 
                    fontSize: '0.875rem', 
                    color: 'var(--text-secondary)',
                    marginTop: '0.5rem' 
                  }}>
                    {formatCurrency(revenue)}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Time Analysis */}
      <div className="card" style={{ marginTop: '2rem' }}>
        <div className="card-header">
          <h2 className="card-title">Zeiterfassung Analyse</h2>
        </div>
        <div className="card-content">
          <div className="grid grid-3">
            <div className="stat-card">
              <div className="stat-value">{Math.round(yearlyStats.totalHours)}</div>
              <div className="stat-label">Gesamtstunden</div>
            </div>
            
            <div className="stat-card">
              <div className="stat-value">{Math.round(yearlyStats.totalHours / 12)}</div>
              <div className="stat-label">Stunden/Monat</div>
            </div>
            
            <div className="stat-card">
              <div className="stat-value">{Math.round(yearlyStats.totalHours / 52)}</div>
              <div className="stat-label">Stunden/Woche</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}