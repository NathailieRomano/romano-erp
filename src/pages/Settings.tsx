import { useState } from 'react';
import { exportData, importData } from '../utils/storage';

export default function Settings() {
  const [importStatus, setImportStatus] = useState<'idle' | 'importing' | 'success' | 'error'>('idle');
  const [importMessage, setImportMessage] = useState('');

  const handleExport = () => {
    try {
      const data = exportData();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      
      const a = document.createElement('a');
      a.href = url;
      a.download = `romano-erp-backup-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      
      URL.revokeObjectURL(url);
    } catch (error) {
      alert('Fehler beim Exportieren der Daten: ' + (error as Error).message);
    }
  };

  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setImportStatus('importing');
    setImportMessage('');

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string);
        
        // Validate data structure
        if (!data || typeof data !== 'object') {
          throw new Error('Ungültiges Datenformat');
        }

        // Import data
        importData(data);
        
        setImportStatus('success');
        setImportMessage('Daten erfolgreich importiert! Lade die Seite neu um die Änderungen zu sehen.');
        
        // Reset file input
        event.target.value = '';
        
        // Auto-reload after 3 seconds
        setTimeout(() => {
          window.location.reload();
        }, 3000);
        
      } catch (error) {
        setImportStatus('error');
        setImportMessage('Fehler beim Importieren: ' + (error as Error).message);
        event.target.value = '';
      }
    };

    reader.onerror = () => {
      setImportStatus('error');
      setImportMessage('Fehler beim Lesen der Datei');
      event.target.value = '';
    };

    reader.readAsText(file);
  };

  const clearAllData = () => {
    const confirmation = prompt(
      'ACHTUNG: Dies löscht alle Daten unwiderruflich!\n\n' +
      'Tippe "ALLES LÖSCHEN" um zu bestätigen:'
    );
    
    if (confirmation === 'ALLES LÖSCHEN') {
      // Clear all localStorage data
      const keys = [
        'romano-erp-customers',
        'romano-erp-projects',
        'romano-erp-time-entries',
        'romano-erp-invoices',
        'romano-erp-quotes',
        'romano-erp-maintenance',
        'romano-erp-expenses',
      ];
      
      keys.forEach(key => localStorage.removeItem(key));
      
      alert('Alle Daten wurden gelöscht. Die Seite wird neu geladen.');
      window.location.reload();
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Einstellungen</h1>
        <p className="page-subtitle">Daten exportieren, importieren und konfigurieren</p>
      </div>

      {/* Data Backup */}
      <div className="card" style={{ marginBottom: '2rem' }}>
        <div className="card-header">
          <h2 className="card-title">💾 Datensicherung</h2>
        </div>
        <div className="card-content">
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
            Erstelle regelmäßig Backups deiner ERP-Daten. Die exportierte JSON-Datei 
            enthält alle Projekte, Kunden, Rechnungen und Zeiteinträge.
          </p>
          
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <button onClick={handleExport} className="btn btn-primary">
              📤 Daten exportieren
            </button>
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
              Erstellt eine JSON-Datei mit allen deinen Daten
            </span>
          </div>
        </div>
      </div>

      {/* Data Import */}
      <div className="card" style={{ marginBottom: '2rem' }}>
        <div className="card-header">
          <h2 className="card-title">📥 Daten importieren</h2>
        </div>
        <div className="card-content">
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
            Importiere Daten aus einer zuvor exportierten JSON-Datei. 
            <strong style={{ color: 'var(--warning)' }}> Achtung:</strong> Dies überschreibt alle vorhandenen Daten!
          </p>
          
          <div style={{ marginBottom: '1rem' }}>
            <input
              type="file"
              accept=".json"
              onChange={handleImport}
              className="form-input"
              disabled={importStatus === 'importing'}
            />
          </div>

          {importStatus === 'importing' && (
            <div style={{ 
              padding: '1rem', 
              background: 'rgba(79, 70, 229, 0.1)', 
              borderRadius: '0.375rem',
              color: 'var(--accent)'
            }}>
              ⏳ Importiere Daten...
            </div>
          )}

          {importStatus === 'success' && (
            <div style={{ 
              padding: '1rem', 
              background: 'rgba(16, 185, 129, 0.1)', 
              borderRadius: '0.375rem',
              color: 'var(--success)'
            }}>
              ✅ {importMessage}
            </div>
          )}

          {importStatus === 'error' && (
            <div style={{ 
              padding: '1rem', 
              background: 'rgba(239, 68, 68, 0.1)', 
              borderRadius: '0.375rem',
              color: 'var(--error)'
            }}>
              ❌ {importMessage}
            </div>
          )}
        </div>
      </div>

      {/* System Information */}
      <div className="card" style={{ marginBottom: '2rem' }}>
        <div className="card-header">
          <h2 className="card-title">ℹ️ System-Information</h2>
        </div>
        <div className="card-content">
          <div className="table-container">
            <table className="table">
              <tbody>
                <tr>
                  <td style={{ fontWeight: 500 }}>Version</td>
                  <td>1.0.0</td>
                </tr>
                <tr>
                  <td style={{ fontWeight: 500 }}>Speicher</td>
                  <td>LocalStorage (Browser)</td>
                </tr>
                <tr>
                  <td style={{ fontWeight: 500 }}>Plattform</td>
                  <td>React 19 + TypeScript + Vite</td>
                </tr>
                <tr>
                  <td style={{ fontWeight: 500 }}>Erstellt</td>
                  <td>{new Date().toLocaleDateString('de-CH')}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Feature Overview */}
      <div className="card" style={{ marginBottom: '2rem' }}>
        <div className="card-header">
          <h2 className="card-title">🚀 Features</h2>
        </div>
        <div className="card-content">
          <div className="grid grid-2">
            <div>
              <h3 style={{ fontSize: '1rem', marginBottom: '1rem', color: 'var(--text-primary)' }}>
                ✅ Implementiert
              </h3>
              <ul style={{ color: 'var(--text-secondary)', margin: 0, paddingLeft: '1.5rem' }}>
                <li>Dashboard mit Kennzahlen</li>
                <li>Projektmanagement (CRUD)</li>
                <li>Zeiterfassung mit Timer</li>
                <li>Rechnungs- & Angebotsmanagement</li>
                <li>Kunden-CRM</li>
                <li>Wartungsverträge (Care/Care+)</li>
                <li>Reports & Analysen</li>
                <li>Export/Import (JSON)</li>
                <li>Responsive Design</li>
                <li>LocalStorage Persistierung</li>
              </ul>
            </div>
            
            <div>
              <h3 style={{ fontSize: '1rem', marginBottom: '1rem', color: 'var(--text-primary)' }}>
                🔮 Geplant für v2.0
              </h3>
              <ul style={{ color: 'var(--text-secondary)', margin: 0, paddingLeft: '1.5rem' }}>
                <li>PDF-Generierung für Rechnungen</li>
                <li>E-Mail Integration</li>
                <li>Cloud-Backup (Supabase)</li>
                <li>Erweiterte Zeiterfassung</li>
                <li>Automatische Erinnerungen</li>
                <li>Team-Funktionen</li>
                <li>API für Integrationen</li>
                <li>Mobile App</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="card" style={{ border: '1px solid var(--error)' }}>
        <div className="card-header" style={{ borderColor: 'var(--error)' }}>
          <h2 className="card-title" style={{ color: 'var(--error)' }}>⚠️ Danger Zone</h2>
        </div>
        <div className="card-content">
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
            <strong>Warnung:</strong> Diese Aktionen sind unwiderruflich und können nicht rückgängig gemacht werden!
          </p>
          
          <button 
            onClick={clearAllData}
            className="btn btn-danger"
            style={{ background: 'var(--error)' }}
          >
            🗑️ Alle Daten löschen
          </button>
          
          <p style={{ 
            fontSize: '0.75rem', 
            color: 'var(--text-muted)', 
            marginTop: '0.5rem',
            fontStyle: 'italic'
          }}>
            Du musst "ALLES LÖSCHEN" eintippen um zu bestätigen
          </p>
        </div>
      </div>

      {/* Footer */}
      <div style={{ 
        textAlign: 'center', 
        padding: '2rem 0', 
        color: 'var(--text-muted)',
        fontSize: '0.875rem',
        borderTop: '1px solid var(--border)',
        marginTop: '2rem'
      }}>
        <p>Romano ERP v1.0.0 — Built with ❤️ by Romano.Studio</p>
        <p>Alle Daten werden lokal im Browser gespeichert.</p>
      </div>
    </div>
  );
}