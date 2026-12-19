import { useEffect, useState } from 'react'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { auth } from './firebase'
import Login from './Login'
import './App.css'

const API_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:8080'

const severities = ['Low', 'Medium', 'High', 'Critical']
const statuses = ['Open', 'Investigating', 'Resolved']

// AI-assisted incident type classification
const incidentTypes = [
  'Phishing',
  'Malware',
  'Unauthorized Access',
  'Data Breach',
  'Denial of Service',
  'Suspicious Network Activity',
  'Other'
]

// AI-assisted authenticated API requests.
// Firebase ID tokens are included in protected requests.

async function apiRequest(path, options = {}) {
  const user = auth.currentUser

  if (!user) {
    throw new Error('Authentication required. Please sign in.')
  }

  const token = await user.getIdToken()

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      ...options.headers,
      Authorization: `Bearer ${token}`
    }
  })

  const data = await response.json()

  if (!response.ok) {
    const error = new Error(data.message || 'Request failed')
    error.status = response.status
    throw error
  }

  return data
}

// AI-assisted investigation findings editor
function FindingsEditor({ incident, onSave }) {
  const [findings, setFindings] = useState(
    incident.findings || ''
  )

  const [saving, setSaving] = useState(false)
  const [feedback, setFeedback] = useState('')
  const [saveError, setSaveError] = useState('')

  async function saveFindings(event) {
    event.preventDefault()
    setSaving(true)
    setFeedback('')
    setSaveError('')

    try {
      const updated = await onSave(
        incident.id,
        findings
      )

      setFindings(updated.findings || '')
      setFeedback('Investigation findings saved successfully.')
    } catch (err) {
      setSaveError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="findings-editor">
      <h3>Investigation Findings</h3>

      <p>
        Document investigation results, evidence,
        and actions taken.
      </p>

      <form onSubmit={saveFindings}>
        <label htmlFor="findings">
          Investigation Notes
        </label>

        <textarea
          id="findings"
          value={findings}
          onChange={e => {
            setFindings(e.target.value)
            setFeedback('')
            setSaveError('')
          }}
          placeholder="Enter investigation findings..."
          rows={5}
          maxLength={5000}
          disabled={saving}
        />

        <span className="character-count">
          {findings.length} / 5000 characters
        </span>

        <button type="submit" disabled={saving}>
          {saving ? 'Saving...' : 'Save Findings'}
        </button>

        {feedback && (
          <p className="success-message" role="status">
            {feedback}
          </p>
        )}

        {saveError && (
          <p className="error-message" role="alert">
            {saveError}
          </p>
        )}
      </form>
    </div>
  )
}

// AI-assisted administrator controls; all mutations are authorized by the API.
function Dashboard({ user, role }) {
  const [users, setUsers] = useState([])
  const [adminBusy, setAdminBusy] = useState(false)
  const [adminError, setAdminError] = useState('')
  const [adminMessage, setAdminMessage] = useState('')

  useEffect(() => {
    if (role !== 'admin') return
    let active = true
    apiRequest('/api/admin/users')
      .then(data => { if (active) setUsers(data) })
      .catch(err => { if (active) setAdminError(err.message) })
    return () => { active = false }
  }, [role])

  async function changeRole(uid, newRole) {
    setAdminBusy(true)
    setAdminError('')
    setAdminMessage('')
    try {
      const updated = await apiRequest(`/api/admin/users/${encodeURIComponent(uid)}`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: newRole })
      })
      setUsers(previous => previous.map(item => item.uid === uid ? updated : item))
      setAdminMessage('User role updated successfully.')
    } catch (err) { setAdminError(err.message) }
    finally { setAdminBusy(false) }
  }

  async function assignIncident(id, assignedTo) {
    setAdminBusy(true)
    setError('')
    setMessage('')
    try {
      const updated = await apiRequest(`/api/admin/incidents/${encodeURIComponent(id)}/assignment`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ assignedTo: assignedTo || null })
      })
      setIncidents(previous => previous.map(item => item.id === id ? updated : item))
      setMessage('Investigation assignment updated successfully.')
    } catch (err) { setError(err.message) }
    finally { setAdminBusy(false) }
  }

  const [incidents, setIncidents] = useState([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [type, setType] = useState('')
  const [severity, setSeverity] = useState('Medium')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [connected, setConnected] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  // AI-assisted individual incident selection
  const [selectedIncidentId, setSelectedIncidentId] = useState(null)

  // AI-assisted client-side filtering of backend-authorized incidents.
  const [severityFilter, setSeverityFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [typeFilter, setTypeFilter] = useState('')

  const filtersActive = Boolean(severityFilter || statusFilter || typeFilter)
  const filteredIncidents = incidents.filter(incident =>
    (!severityFilter || incident.severity === severityFilter) &&
    (!statusFilter || incident.status === statusFilter) &&
    (!typeFilter || (incident.type || 'Unclassified') === typeFilter)
  )

  function clearFilters() {
    setSeverityFilter('')
    setStatusFilter('')
    setTypeFilter('')
  }

  // Keep an open investigation available to avoid discarding unsaved notes.
  const selectedIncident = incidents.find(
    incident => incident.id === selectedIncidentId
  )

  // Load incidents from the backend
  useEffect(() => {
    apiRequest('/api/incidents')
      .then(data => {
        setIncidents(data)
        setConnected(true)
        setError('')
      })
      .catch(err => {
        setConnected(false)
        setError(err.status === 403 ? err.message : 'Unable to connect to the backend.')
      })
  }, [])
  // AI-assisted secure logout and error handling
  async function handleLogout() {
    try {
      await signOut(auth)
    } catch {
      setError('Unable to sign out. Please try again.')
    }
  }
  // Report a new incident
  async function reportIncident(event) {
    event.preventDefault()
    setError('')
    setMessage('')
    setSubmitting(true)

    try {
      const incident = await apiRequest('/api/incidents', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          type,
          severity
        })
      })

      setIncidents(previous => [...previous, incident])
      setTitle('')
      setDescription('')
      setType('')
      setSeverity('Medium')
      setConnected(true)
      setMessage('Incident reported successfully.')
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  // AI-assisted investigation findings persistence
  async function updateFindings(id, findings) {
    const updated = await apiRequest(
      `/api/incidents/${id}`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ findings })
      }
    )

    setIncidents(previous =>
      previous.map(incident =>
        incident.id === id ? updated : incident
      )
    )

    setConnected(true)

    return updated
  }


  // Update investigation status
  async function updateStatus(id, status) {
    setError('')
    setMessage('')

    try {
      const updated = await apiRequest(
        `/api/incidents/${id}`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ status })
        }
      )

      setIncidents(previous =>
        previous.map(incident =>
          incident.id === id ? updated : incident
        )
      )

      setConnected(true)
      setMessage('Incident status updated successfully.')
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <main className="dashboard">

      <header className="dashboard-header">
        <div>
          <span className="brand-label">
            SECURITY OPERATIONS
          </span>

          <h1>CyberShield</h1>

          <p>Cybersecurity Incident Management System</p>
        </div>

        <span className={connected
          ? 'connection online'
          : 'connection offline'}>
          {connected
            ? 'Backend Connected'
            : 'Backend Disconnected'}
        </span>
        <div className="session-controls">
          <span className="session-email">
            {user.email}
          </span>
          <span className="brand-label">{role === 'admin' ? 'Administrator' : 'Security Analyst'}</span>

          <button
            type="button"
            className="logout-button"
            onClick={handleLogout}
          >
            Sign Out
          </button>
        </div>
      </header>

      <section className="stats-grid">

        <article className="stat-card total">
          <h3>Total Incidents</h3>
          <strong>{incidents.length}</strong>
        </article>

        <article className="stat-card open">
          <h3>Open</h3>
          <strong>
            {incidents.filter(
              i => i.status === 'Open'
            ).length}
          </strong>
        </article>

        <article className="stat-card investigating">
          <h3>Investigating</h3>
          <strong>
            {incidents.filter(
              i => i.status === 'Investigating'
            ).length}
          </strong>
        </article>

        <article className="stat-card resolved">
          <h3>Resolved</h3>
          <strong>
            {incidents.filter(
              i => i.status === 'Resolved'
            ).length}
          </strong>
        </article>

      </section>

      {error && (
        <p className="error-message" role="alert">
          {error}
        </p>
      )}

      {message && (
        <p className="success-message" role="status">
          {message}
        </p>
      )}

      {role === 'admin' && (
        <section className="panel" aria-label="Administrator user management">
          <h2>User Management</h2>
          <p>Manage approved user permissions. Your own role cannot be changed here.</p>
          {adminError && <p className="error-message" role="alert">{adminError}</p>}
          {adminMessage && <p className="success-message" role="status">{adminMessage}</p>}
          <div className="table-wrapper">
            <table>
              <thead><tr><th>User</th><th>Role</th></tr></thead>
              <tbody>
                {users.map(account => (
                  <tr key={account.uid}>
                    <td>{account.email || account.uid}</td>
                    <td>
                      <select aria-label={`Role for ${account.email || account.uid}`}
                        value={account.role} disabled={adminBusy || account.uid === user.uid}
                        onChange={e => changeRole(account.uid, e.target.value)}>
                        <option value="admin">Administrator</option>
                        <option value="analyst">Security Analyst</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <section className="panel">
        <h2>Report a Cybersecurity Incident</h2>

        <p>Submit and classify a new security incident.</p>

        <form onSubmit={reportIncident}>

          <label htmlFor="title">Incident Title</label>

          <input
            id="title"
            type="text"
            placeholder="Suspicious Login Attempt"
            value={title}
            onChange={e => setTitle(e.target.value)}
            required
          />

          <label htmlFor="description">Description</label>

          <textarea
            id="description"
            placeholder="Describe the security incident..."
            value={description}
            onChange={e => setDescription(e.target.value)}
            rows={4}
            required
          />

          {/* AI-assisted incident type dropdown */}
          <label htmlFor="type">Incident Type</label>

          <select
            id="type"
            value={type}
            onChange={e => setType(e.target.value)}
            required
          >
            <option value="" disabled>
              Select an incident type
            </option>

            {incidentTypes.map(incidentType => (
              <option
                key={incidentType}
                value={incidentType}
              >
                {incidentType}
              </option>
            ))}
          </select>

          <label htmlFor="severity">Severity Level</label>

          <select
            id="severity"
            value={severity}
            onChange={e => setSeverity(e.target.value)}
          >
            {severities.map(level => (
              <option key={level} value={level}>
                {level}
              </option>
            ))}
          </select>

          <button type="submit" disabled={submitting}>
            {submitting
              ? 'Submitting...'
              : 'Report Incident'}
          </button>

        </form>
      </section>

      <section className="panel">
        <h2>Incident Management</h2>

        <p>Monitor incidents and investigation progress.</p>

        {/* AI-assisted accessible incident filtering controls */}
        <div className="details-grid" role="group" aria-label="Incident filters">
          <div className="detail-item">
            <label htmlFor="filter-severity">Filter by Severity</label>
            <select id="filter-severity" value={severityFilter}
              onChange={e => setSeverityFilter(e.target.value)}>
              <option value="">All severities</option>
              {severities.map(level => <option key={level}>{level}</option>)}
            </select>
          </div>
          <div className="detail-item">
            <label htmlFor="filter-status">Filter by Status</label>
            <select id="filter-status" value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}>
              <option value="">All statuses</option>
              {statuses.map(status => <option key={status}>{status}</option>)}
            </select>
          </div>
          <div className="detail-item">
            <label htmlFor="filter-type">Filter by Incident Type</label>
            <select id="filter-type" value={typeFilter}
              onChange={e => setTypeFilter(e.target.value)}>
              <option value="">All incident types</option>
              {[...incidentTypes, 'Unclassified'].map(item =>
                <option key={item}>{item}</option>)}
            </select>
          </div>
          <div className="detail-item">
            <button type="button" onClick={clearFilters} disabled={!filtersActive}>
              Clear Filters
            </button>
          </div>
        </div>
        <p aria-live="polite">Showing {filteredIncidents.length} of {incidents.length} authorized incidents.</p>

        {filteredIncidents.length === 0 && filtersActive ? (
          <p className="empty-state">No incidents match the selected filters.</p>
        ) : incidents.length === 0 ? (
          <p className="empty-state">
            No incidents reported yet.
          </p>
        ) : (
          <div className="table-wrapper">

            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Incident</th>
                  <th>Incident Type</th>
                  <th>Severity</th>
                  <th>Status</th>
                  <th>Reported</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredIncidents.map(incident => (
                  <tr key={incident.id}>

                    <td>#{incident.id}</td>

                    <td>
                      <strong>{incident.title}</strong>
                      <p>{incident.description}</p>
                    </td>

                    {/* Preserve compatibility with older records */}
                    <td>{incident.type || 'Unclassified'}</td>

                    <td>
                      <span className={
                        `severity ${incident.severity.toLowerCase()}`
                      }>
                        {incident.severity}
                      </span>
                    </td>

                    <td>
                      <select
                        aria-label={`Status for incident ${incident.id}`}
                        value={incident.status}
                        onChange={e =>
                          updateStatus(
                            incident.id,
                            e.target.value
                          )
                        }
                      >
                        {statuses.map(status => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </td>

                    <td>
                      {new Date(
                        incident.createdAt
                      ).toLocaleString()}
                    </td>

                    {/* AI-assisted incident detail controls */}
                    <td>
                      <button
                        type="button"
                        className="details-button"
                        aria-label={`View details for incident ${incident.id}`}
                        aria-expanded={selectedIncidentId === incident.id}
                        onClick={() =>
                          setSelectedIncidentId(previous =>
                            previous === incident.id
                              ? null
                              : incident.id
                          )
                        }
                      >
                        {selectedIncidentId === incident.id
                          ? 'Hide Details'
                          : 'View Details'}
                      </button>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>

          </div>
        )}

        {/* AI-assisted individual incident detail panel */}
        {selectedIncident && (
          <section
            className="incident-details"
            aria-labelledby="incident-details-heading"
          >
            <div className="details-header">
              <h3 id="incident-details-heading">
                Incident Details
              </h3>

              <button
                type="button"
                className="details-button"
                onClick={() => setSelectedIncidentId(null)}
              >
                Close Details
              </button>
            </div>

            <dl className="details-grid">

              <div className="detail-item">
                <dt>Incident ID</dt>
                <dd>#{selectedIncident.id}</dd>
              </div>

              <div className="detail-item">
                <dt>Incident Title</dt>
                <dd>{selectedIncident.title}</dd>
              </div>

              <div className="detail-item">
                <dt>Incident Type</dt>
                <dd>
                  {selectedIncident.type || 'Unclassified'}
                </dd>
              </div>

              <div className="detail-item">
                <dt>Severity Level</dt>
                <dd>
                  <span className={
                    `severity ${selectedIncident.severity.toLowerCase()}`
                  }>
                    {selectedIncident.severity}
                  </span>
                </dd>
              </div>

              <div className="detail-item">
                <dt>Investigation Status</dt>
                <dd>{selectedIncident.status}</dd>
              </div>

              <div className="detail-item">
                <dt>Creation Date</dt>
                <dd>
                  {new Date(
                    selectedIncident.createdAt
                  ).toLocaleString()}
                </dd>
              </div>

              <div className="detail-item full-width">
                <dt>Full Incident Description</dt>
                <dd>{selectedIncident.description}</dd>
              </div>

            </dl>

            {role === 'admin' && (
              <div className="findings-editor">
                <h3>Investigation Assignment</h3>
                <label htmlFor="assigned-analyst">Assigned Analyst</label>
                <select id="assigned-analyst" value={selectedIncident.assignedTo || ''}
                  disabled={adminBusy}
                  onChange={e => assignIncident(selectedIncident.id, e.target.value)}>
                  <option value="">Unassigned</option>
                  {selectedIncident.assignedTo && !users.some(account => account.uid === selectedIncident.assignedTo && account.role === 'analyst') && (
                    <option value={selectedIncident.assignedTo} disabled>Current assignment (not an active analyst)</option>
                  )}
                  {users.filter(account => account.role === 'analyst').map(account => (
                    <option key={account.uid} value={account.uid}>{account.email || account.uid}</option>
                  ))}
                </select>
              </div>
            )}

            {/* AI-assisted investigation findings interface */}
            <FindingsEditor
              key={selectedIncident.id}
              incident={selectedIncident}
              onSave={updateFindings}
            />

          </section>
        )}

      </section>

      <footer>
        CyberShield | Modern Technologies | MVP 2026
      </footer>

    </main>
  )
}

// AI-assisted role verification before mounting protected dashboard content.
function AuthorizedSession({ user }) {
  const [role, setRole] = useState(null)
  const [error, setError] = useState('')
  useEffect(() => {
    let active = true
    apiRequest('/api/me').then(profile => {
      if (!['admin', 'analyst'].includes(profile.role)) throw new Error('Approved user role required.')
      if (active) setRole(profile.role)
    }).catch(err => { if (active) setError(err.message) })
    return () => { active = false }
  }, [user.uid])

  if (!role) return (
    <main className="login-page">
      <section className="login-card">
        <h1>CyberShield</h1>
        {error ? <p role="alert">Unable to verify access: {error}</p> : <p role="status">Verifying your permissions...</p>}
        <button type="button" onClick={() => signOut(auth).catch(err => setError(err.message))}>Sign Out</button>
      </section>
    </main>
  )
  return <Dashboard user={user} role={role} />
}

// AI-assisted authentication state and session management.
// The dashboard is mounted only when a user is authenticated.

function App() {
  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [authError, setAuthError] = useState('')

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth,
      currentUser => {
        setUser(currentUser)
        setAuthError('')
        setAuthLoading(false)
      },
      () => {
        setUser(null)
        setAuthError('Unable to verify your session.')
        setAuthLoading(false)
      }
    )

    return unsubscribe
  }, [])

  if (authLoading) {
    return (
      <main className="login-page">
        <section className="login-card">
          <h1>CyberShield</h1>
          <p role="status">Verifying your session...</p>
        </section>
      </main>
    )
  }

  if (authError) {
    return (
      <main className="login-page">
        <section className="login-card">
          <h1>CyberShield</h1>
          <p role="alert">{authError}</p>
          <button onClick={() => window.location.reload()}>
            Try Again
          </button>
        </section>
      </main>
    )
  }

  if (!user) {
    return <Login />
  }

  return <AuthorizedSession key={user.uid} user={user} />
}

export default App
