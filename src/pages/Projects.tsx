import { useState, useMemo } from 'react';
import { 
  loadProjects, 
  loadCustomers, 
  createProject, 
  // updateProject, 
  deleteProject 
} from '../utils/storage';
import type { ProjectStatus, ProjectPackage } from '../types';
import { PACKAGE_PRICES } from '../types';

export default function Projects() {
  const [projects, setProjects] = useState(() => loadProjects());
  const [customers] = useState(() => loadCustomers());
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  // const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [filterStatus, setFilterStatus] = useState<ProjectStatus | 'All'>('All');

  const filteredProjects = useMemo(() => {
    if (filterStatus === 'All') return projects;
    return projects.filter(p => p.status === filterStatus);
  }, [projects, filterStatus]);

  const handleCreateProject = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    const newProject = createProject({
      name: formData.get('name') as string,
      customerId: formData.get('customerId') as string,
      package: formData.get('package') as ProjectPackage,
      status: formData.get('status') as ProjectStatus,
      description: formData.get('description') as string,
      startDate: new Date(formData.get('startDate') as string),
      endDate: formData.get('endDate') ? new Date(formData.get('endDate') as string) : undefined,
      estimatedHours: Number(formData.get('estimatedHours')),
      notes: formData.get('notes') as string,
    });

    setProjects([...projects, newProject]);
    setIsCreateModalOpen(false);
    e.currentTarget.reset();
  };

  // const handleUpdateProject = (projectId: string, updates: Partial<Project>) => {
  //   const updated = updateProject(projectId, updates);
  //   if (updated) {
  //     setProjects(projects.map(p => p.id === projectId ? updated : p));
  //   }
  // };

  const handleDeleteProject = (projectId: string) => {
    if (confirm('Projekt wirklich löschen?')) {
      if (deleteProject(projectId)) {
        setProjects(projects.filter(p => p.id !== projectId));
      }
    }
  };

  const getStatusBadgeClass = (status: ProjectStatus) => {
    switch (status) {
      case 'Aktiv': return 'badge-success';
      case 'Lead': return 'badge-info';
      case 'Angebot': return 'badge-warning';
      case 'Abgeschlossen': return 'badge-success';
      case 'Storniert': return 'badge-error';
      default: return 'badge-neutral';
    }
  };

  const formatCurrency = (amount: number) => 
    new Intl.NumberFormat('de-CH', { style: 'currency', currency: 'CHF' }).format(amount);

  const getCustomerName = (customerId: string) => {
    const customer = customers.find(c => c.id === customerId);
    return customer ? customer.name : 'Unbekannt';
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Projekte</h1>
        <p className="page-subtitle">Verwalte deine Projekte und Aufträge</p>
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
              onChange={(e) => setFilterStatus(e.target.value as ProjectStatus | 'All')}
              style={{ width: '150px' }}
            >
              <option value="All">Alle</option>
              <option value="Lead">Lead</option>
              <option value="Angebot">Angebot</option>
              <option value="Aktiv">Aktiv</option>
              <option value="Abgeschlossen">Abgeschlossen</option>
              <option value="Storniert">Storniert</option>
            </select>
          </label>
        </div>
        
        <button 
          className="btn btn-primary"
          onClick={() => setIsCreateModalOpen(true)}
        >
          ➕ Neues Projekt
        </button>
      </div>

      {/* Projects Table */}
      <div className="card">
        <div className="card-content">
          {filteredProjects.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '2rem' }}>
              {filterStatus === 'All' ? 'Noch keine Projekte vorhanden' : `Keine Projekte mit Status "${filterStatus}" gefunden`}
            </p>
          ) : (
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>Projekt</th>
                    <th>Kunde</th>
                    <th>Paket</th>
                    <th>Status</th>
                    <th>Stunden</th>
                    <th>Start</th>
                    <th>Aktionen</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProjects.map(project => (
                    <tr key={project.id}>
                      <td>
                        <div style={{ fontWeight: 500 }}>{project.name}</div>
                        {project.description && (
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                            {project.description.slice(0, 50)}{project.description.length > 50 ? '...' : ''}
                          </div>
                        )}
                      </td>
                      <td>{getCustomerName(project.customerId)}</td>
                      <td>
                        <div>{project.package}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          {formatCurrency(PACKAGE_PRICES[project.package])}
                        </div>
                      </td>
                      <td>
                        <span className={`badge ${getStatusBadgeClass(project.status)}`}>
                          {project.status}
                        </span>
                      </td>
                      <td>
                        <div>{project.actualHours}h / {project.estimatedHours}h</div>
                        <div style={{ 
                          fontSize: '0.75rem', 
                          color: project.actualHours > project.estimatedHours ? 'var(--error)' : 'var(--text-muted)' 
                        }}>
                          {project.actualHours > project.estimatedHours ? 'Überschritten' : 'Im Plan'}
                        </div>
                      </td>
                      <td>{new Date(project.startDate).toLocaleDateString('de-CH')}</td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <button 
                            className="btn btn-small btn-secondary"
                            onClick={() => {/* TODO: Edit project */}}
                          >
                            ✏️
                          </button>
                          <button 
                            className="btn btn-small btn-danger"
                            onClick={() => handleDeleteProject(project.id)}
                          >
                            🗑️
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

      {/* Create Project Modal */}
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
            <h2 style={{ margin: '0 0 1.5rem', color: 'var(--text-primary)' }}>Neues Projekt erstellen</h2>
            
            <form onSubmit={handleCreateProject}>
              <div className="form-group">
                <label className="form-label">Projektname</label>
                <input name="name" className="form-input" required />
              </div>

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
                  <label className="form-label">Paket</label>
                  <select name="package" className="form-select" required>
                    <option value="Starter">Starter (CHF 590)</option>
                    <option value="Business">Business (CHF 1'290)</option>
                    <option value="Premium">Premium (CHF 2'490)</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Status</label>
                  <select name="status" className="form-select" required>
                    <option value="Lead">Lead</option>
                    <option value="Angebot">Angebot</option>
                    <option value="Aktiv">Aktiv</option>
                    <option value="Abgeschlossen">Abgeschlossen</option>
                    <option value="Storniert">Storniert</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Beschreibung</label>
                <textarea name="description" className="form-textarea" />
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
                <label className="form-label">Geschätzte Stunden</label>
                <input name="estimatedHours" type="number" min="0" step="0.5" className="form-input" required />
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
                  Projekt erstellen
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}