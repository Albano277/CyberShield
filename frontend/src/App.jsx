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
    throw new Error(data.message || 'Request failed')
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

function Dashboard({ user }) {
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
      .catch(() => {
        setConnected(false)
        setError('Unable to connect to the backend.')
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

        {incidents.length === 0 ? (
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
                {incidents.map(incident => (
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

  return <Dashboard key={user.uid} user={user} />
}

export default App
