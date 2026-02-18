import { useState, useEffect, useMemo } from 'react';
import { 
  loadTimeEntries, 
  loadProjects, 
  createTimeEntry, 
  updateTimeEntry, 
  deleteTimeEntry 
} from '../utils/storage';
import type { TimeEntry } from '../types';

export default function TimeTracking() {
  const [timeEntries, setTimeEntries] = useState(() => loadTimeEntries());
  const [projects] = useState(() => loadProjects());
  const [runningEntry, setRunningEntry] = useState<TimeEntry | null>(
    () => timeEntries.find(entry => entry.isRunning) || null
  );
  const [currentTime, setCurrentTime] = useState(new Date());
  const [selectedWeek, setSelectedWeek] = useState(() => {
    const now = new Date();
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - now.getDay());
    return weekStart.toISOString().split('T')[0];
  });

  // Update current time every second
  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  // Calculate running duration
  const runningDuration = useMemo(() => {
    if (!runningEntry) return 0;
    const startTime = new Date(runningEntry.startTime).getTime();
    const currentTimeMs = currentTime.getTime();
    return Math.floor((currentTimeMs - startTime) / 1000 / 60); // minutes
  }, [runningEntry, currentTime]);

  // Filter entries for selected week
  const weekEntries = useMemo(() => {
    const weekStart = new Date(selectedWeek);
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 7);

    return timeEntries.filter(entry => {
      const entryDate = new Date(entry.createdAt);
      return entryDate >= weekStart && entryDate < weekEnd;
    });
  }, [timeEntries, selectedWeek]);

  // Group entries by day
  const groupedEntries = useMemo(() => {
    const groups: Record<string, TimeEntry[]> = {};
    
    weekEntries.forEach(entry => {
      const date = new Date(entry.createdAt).toDateString();
      if (!groups[date]) groups[date] = [];
      groups[date].push(entry);
    });
    
    return groups;
  }, [weekEntries]);

  const startTimer = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    const entry = createTimeEntry({
      projectId: formData.get('projectId') as string,
      taskId: undefined,
      description: formData.get('description') as string,
      startTime: new Date(),
      endTime: undefined,
      duration: 0,
      isRunning: true,
    });

    setTimeEntries([...timeEntries, entry]);
    setRunningEntry(entry);
    e.currentTarget.reset();
  };

  const stopTimer = () => {
    if (!runningEntry) return;
    
    const endTime = new Date();
    const duration = Math.floor((endTime.getTime() - new Date(runningEntry.startTime).getTime()) / 1000 / 60);
    
    const updated = updateTimeEntry(runningEntry.id, {
      endTime,
      duration,
      isRunning: false,
    });
    
    if (updated) {
      setTimeEntries(timeEntries.map(entry => 
        entry.id === runningEntry.id ? updated : entry
      ));
      setRunningEntry(null);
    }
  };

  const addManualEntry = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    const startTime = new Date(`${formData.get('date')}T${formData.get('startTime')}`);
    const endTime = new Date(`${formData.get('date')}T${formData.get('endTime')}`);
    const duration = Math.floor((endTime.getTime() - startTime.getTime()) / 1000 / 60);
    
    if (duration <= 0) {
      alert('Endzeit muss nach Startzeit liegen!');
      return;
    }
    
    const entry = createTimeEntry({
      projectId: formData.get('projectId') as string,
      taskId: undefined,
      description: formData.get('description') as string,
      startTime,
      endTime,
      duration,
      isRunning: false,
    });

    setTimeEntries([...timeEntries, entry]);
    e.currentTarget.reset();
  };

  const deleteEntry = (entryId: string) => {
    if (confirm('Zeiteintrag wirklich löschen?')) {
      if (deleteTimeEntry(entryId)) {
        setTimeEntries(timeEntries.filter(entry => entry.id !== entryId));
        if (runningEntry?.id === entryId) {
          setRunningEntry(null);
        }
      }
    }
  };

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}:${mins.toString().padStart(2, '0')}`;
  };

  const getProjectName = (projectId: string) => {
    const project = projects.find(p => p.id === projectId);
    return project ? project.name : 'Unbekannt';
  };

  const weekTotal = weekEntries.reduce((sum, entry) => {
    return sum + entry.duration + (entry.id === runningEntry?.id ? runningDuration : 0);
  }, 0);

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Zeiterfassung</h1>
        <p className="page-subtitle">Erfasse deine Arbeitszeit mit Timer oder manuell</p>
      </div>

      {/* Timer Section */}
      <div className="card" style={{ marginBottom: '2rem' }}>
        <div className="card-header">
          <h2 className="card-title">⏱️ Timer</h2>
        </div>
        <div className="card-content">
          {runningEntry ? (
            <div className="timer running">
              <div>
                <div style={{ fontWeight: 500, marginBottom: '0.5rem' }}>
                  {runningEntry.description}
                </div>
                <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                  {getProjectName(runningEntry.projectId)}
                </div>
              </div>
              <div className="timer-display">
                {formatDuration(runningDuration)}
              </div>
              <button onClick={stopTimer} className="btn btn-danger">
                ⏹️ Stop
              </button>
            </div>
          ) : (
            <form onSubmit={startTimer}>
              <div className="grid grid-2" style={{ marginBottom: '1rem' }}>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Projekt</label>
                  <select name="projectId" className="form-select" required>
                    <option value="">Projekt auswählen</option>
                    {projects.filter(p => p.status === 'Aktiv').map(project => (
                      <option key={project.id} value={project.id}>
                        {project.name}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Beschreibung</label>
                  <input name="description" className="form-input" placeholder="Was arbeitest du gerade?" required />
                </div>
              </div>
              
              <button type="submit" className="btn btn-success">
                ▶️ Timer starten
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Manual Entry */}
      <div className="card" style={{ marginBottom: '2rem' }}>
        <div className="card-header">
          <h2 className="card-title">✏️ Manueller Eintrag</h2>
        </div>
        <div className="card-content">
          <form onSubmit={addManualEntry}>
            <div className="grid grid-2" style={{ marginBottom: '1rem' }}>
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Projekt</label>
                <select name="projectId" className="form-select" required>
                  <option value="">Projekt auswählen</option>
                  {projects.map(project => (
                    <option key={project.id} value={project.id}>
                      {project.name}
                    </option>
                  ))}
                </select>
              </div>
              
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Beschreibung</label>
                <input name="description" className="form-input" required />
              </div>
            </div>

            <div className="grid grid-3" style={{ marginBottom: '1rem' }}>
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Datum</label>
                <input name="date" type="date" className="form-input" required />
              </div>
              
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Von</label>
                <input name="startTime" type="time" className="form-input" required />
              </div>
              
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Bis</label>
                <input name="endTime" type="time" className="form-input" required />
              </div>
            </div>
            
            <button type="submit" className="btn btn-primary">
              Eintrag hinzufügen
            </button>
          </form>
        </div>
      </div>

      {/* Week Overview */}
      <div className="card">
        <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 className="card-title">📅 Wochenübersicht</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <span style={{ fontSize: '1.125rem', fontWeight: 500 }}>
              Total: {formatDuration(weekTotal)}h
            </span>
            <input 
              type="date" 
              value={selectedWeek}
              onChange={(e) => setSelectedWeek(e.target.value)}
              className="form-input"
              style={{ width: '150px' }}
            />
          </div>
        </div>
        <div className="card-content">
          {Object.keys(groupedEntries).length === 0 ? (
            <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '2rem' }}>
              Keine Zeiteinträge für diese Woche
            </p>
          ) : (
            Object.entries(groupedEntries)
              .sort(([a], [b]) => new Date(a).getTime() - new Date(b).getTime())
              .map(([date, entries]) => {
                const dayTotal = entries.reduce((sum, entry) => {
                  return sum + entry.duration + (entry.id === runningEntry?.id ? runningDuration : 0);
                }, 0);

                return (
                  <div key={date} style={{ marginBottom: '2rem' }}>
                    <h3 style={{ 
                      fontSize: '1rem', 
                      fontWeight: 600, 
                      color: 'var(--text-primary)', 
                      marginBottom: '1rem',
                      display: 'flex',
                      justifyContent: 'space-between'
                    }}>
                      <span>{new Date(date).toLocaleDateString('de-CH', { 
                        weekday: 'long', 
                        day: 'numeric', 
                        month: 'long' 
                      })}</span>
                      <span>{formatDuration(dayTotal)}h</span>
                    </h3>
                    
                    <div className="table-container">
                      <table className="table">
                        <thead>
                          <tr>
                            <th>Zeit</th>
                            <th>Projekt</th>
                            <th>Beschreibung</th>
                            <th>Dauer</th>
                            <th>Aktionen</th>
                          </tr>
                        </thead>
                        <tbody>
                          {entries.map(entry => (
                            <tr key={entry.id}>
                              <td>
                                {new Date(entry.startTime).toLocaleTimeString('de-CH', { 
                                  hour: '2-digit', 
                                  minute: '2-digit' 
                                })}
                                {entry.endTime && (
                                  <>
                                    {' - '}
                                    {new Date(entry.endTime).toLocaleTimeString('de-CH', { 
                                      hour: '2-digit', 
                                      minute: '2-digit' 
                                    })}
                                  </>
                                )}
                                {entry.isRunning && (
                                  <span className="badge badge-success" style={{ marginLeft: '0.5rem' }}>
                                    Läuft
                                  </span>
                                )}
                              </td>
                              <td>{getProjectName(entry.projectId)}</td>
                              <td>{entry.description}</td>
                              <td>
                                {formatDuration(
                                  entry.duration + (entry.id === runningEntry?.id ? runningDuration : 0)
                                )}h
                              </td>
                              <td>
                                <button 
                                  className="btn btn-small btn-danger"
                                  onClick={() => deleteEntry(entry.id)}
                                >
                                  🗑️
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                );
              })
          )}
        </div>
      </div>
    </div>
  );
}