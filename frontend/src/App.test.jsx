// AI-generated frontend test cases using ChatGPT.
// Tests verify CyberShield's interface, incident reporting,
// classification, validation, dashboard statistics,
// and investigation tracking.

import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, test, vi } from 'vitest'
import App from './App'
// AI-assisted Firebase authentication mocks for isolated frontend testing.
const { mockUser, mockAuth } = vi.hoisted(() => {
  const mockUser = {
    uid: 'test-analyst',
    email: 'analyst@cybershield.example',
    getIdToken: vi.fn().mockResolvedValue('test-token'),
  }

  return {
    mockUser,
    mockAuth: { currentUser: mockUser },
  }
})

vi.mock('./firebase', () => ({
  auth: mockAuth,
}))

vi.mock('firebase/auth', () => ({
  onAuthStateChanged: vi.fn((auth, callback) => {
    callback(auth.currentUser)
    return () => {}
  }),
  signInWithEmailAndPassword: vi.fn(),
  signOut: vi.fn(),
}))

const sampleIncident = {
  id: 1,
  title: 'Suspicious Login Attempt',
  description: 'Multiple failed authentication attempts.',
  type: 'Unauthorized Access',
  severity: 'High',
  status: 'Open',
  createdAt: '2026-12-14T12:00:00Z',
}

function mockResponse(data, ok = true) {
  return Promise.resolve({
    ok,
    json: async () => data,
  })
}

// AI-assisted role-aware test adapter. Preserve existing queued incident responses.
function renderWithRole(role = 'analyst', profileError = false) {
  const incidentFetch = fetch
  const routedFetch = vi.fn((url, options) => {
    if (url.endsWith('/api/me')) {
      return profileError
        ? mockResponse({ message: 'Access denied: approved user role required' }, false)
        : mockResponse({ uid: mockUser.uid, email: mockUser.email, role })
    }
    return incidentFetch(url, options)
  })
  vi.stubGlobal('fetch', routedFetch)
  return render(<App />)
}

describe('CyberShield Frontend', () => {
  beforeEach(() => {
    mockAuth.currentUser = mockUser
    vi.stubGlobal('fetch', vi.fn().mockImplementation(() => mockResponse([])))
  })

   test('Renders the CyberShield dashboard', async () => {
    renderWithRole()

    await screen.findByText('Backend Connected')

    expect(
      screen.getByRole('heading', { name: 'CyberShield' })
    ).toBeInTheDocument()

    expect(
      screen.getByRole('heading', {
        name: 'Report a Cybersecurity Incident',
      })
    ).toBeInTheDocument()
  })

  test('Displays successful backend connection', async () => {
    renderWithRole()

    expect(
      await screen.findByText('Backend Connected')
    ).toBeInTheDocument()
  })

  test('Displays previously reported incidents', async () => {
    fetch.mockImplementationOnce(() =>
      mockResponse([sampleIncident])
    )

    renderWithRole()

    expect(
      await screen.findByText(sampleIncident.title)
    ).toBeInTheDocument()

    expect(
      screen.getByText(sampleIncident.description)
    ).toBeInTheDocument()

    expect(
      within(screen.getByRole('table'))
        .getByText(sampleIncident.type)
    ).toBeInTheDocument()
  })

  test('Successfully submits and classifies an incident', async () => {
    const user = userEvent.setup()

    fetch
      .mockImplementationOnce(() => mockResponse([]))
      .mockImplementationOnce(() =>
        mockResponse(sampleIncident)
      )

    renderWithRole()

    await screen.findByText('Backend Connected')

    await user.type(
      screen.getByLabelText('Incident Title'),
      sampleIncident.title
    )

    await user.type(
      screen.getByLabelText('Description'),
      sampleIncident.description
    )

    await user.selectOptions(
      screen.getByLabelText('Incident Type'),
      sampleIncident.type
    )

    await user.selectOptions(
      screen.getByLabelText('Severity Level'),
      'High'
    )

    await user.click(
      screen.getByRole('button', {
        name: 'Report Incident',
      })
    )

    expect(
      await screen.findByText(
        'Incident reported successfully.'
      )
    ).toBeInTheDocument()

    expect(fetch).toHaveBeenLastCalledWith(
      expect.stringContaining('/api/incidents'),
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({
          title: sampleIncident.title,
          description: sampleIncident.description,
          type: sampleIncident.type,
          severity: 'High',
        }),
      })
    )

    expect(
      screen.getByLabelText('Incident Type')
    ).toHaveValue('')

    expect(
      within(screen.getByRole('table'))
        .getByText(sampleIncident.type)
    ).toBeInTheDocument()
  })

  test('Enforces required incident form fields', async () => {
    const user = userEvent.setup()

    renderWithRole()

    await screen.findByText('Backend Connected')

    expect(
      screen.getByLabelText('Incident Title')
    ).toBeRequired()

    expect(
      screen.getByLabelText('Description')
    ).toBeRequired()

    expect(
      screen.getByLabelText('Incident Type')
    ).toBeRequired()

    await user.click(
      screen.getByRole('button', {
        name: 'Report Incident',
      })
    )

    expect(fetch).toHaveBeenCalledTimes(2)
  })

  // AI-assisted incident classification tests.
  test('Displays all supported incident type options', async () => {
    renderWithRole()

    await screen.findByText('Backend Connected')

    const typeSelect = screen.getByLabelText('Incident Type')

    const expectedTypes = [
      'Phishing',
      'Malware',
      'Unauthorized Access',
      'Data Breach',
      'Denial of Service',
      'Suspicious Network Activity',
      'Other',
    ]

    for (const type of expectedTypes) {
      expect(
        within(typeSelect).getByRole('option', {
          name: type,
        })
      ).toBeInTheDocument()
    }

    expect(
      within(typeSelect).getAllByRole('option')
    ).toHaveLength(8)
  })

  test('Prevents submission without an incident type', async () => {
    const user = userEvent.setup()

    renderWithRole()

    await screen.findByText('Backend Connected')

    await user.type(
      screen.getByLabelText('Incident Title'),
      sampleIncident.title
    )

    await user.type(
      screen.getByLabelText('Description'),
      sampleIncident.description
    )

    await user.click(
      screen.getByRole('button', {
        name: 'Report Incident',
      })
    )

    expect(
      screen.getByLabelText('Incident Type')
    ).toBeInvalid()

    expect(fetch).toHaveBeenCalledTimes(2)
  })

  test('Displays older incidents as Unclassified', async () => {
    const legacyIncident = { ...sampleIncident }
    delete legacyIncident.type

    fetch.mockImplementationOnce(() =>
      mockResponse([legacyIncident])
    )

    renderWithRole()

    expect(
      await screen.findByText('Unclassified')
    ).toBeInTheDocument()
  })

  test('Successfully updates investigation status', async () => {
    const user = userEvent.setup()

    fetch
      .mockImplementationOnce(() =>
        mockResponse([sampleIncident])
      )
      .mockImplementationOnce(() =>
        mockResponse({
          ...sampleIncident,
          status: 'Investigating',
        })
      )

    renderWithRole()

    const statusSelect = await screen.findByLabelText(
      'Status for incident 1'
    )

    await user.selectOptions(
      statusSelect,
      'Investigating'
    )

    expect(
      await screen.findByText(
        'Incident status updated successfully.'
      )
    ).toBeInTheDocument()

    expect(statusSelect).toHaveValue('Investigating')

    expect(fetch).toHaveBeenLastCalledWith(
      expect.stringContaining('/api/incidents/1'),
      expect.objectContaining({
        method: 'PATCH',
        body: JSON.stringify({
          status: 'Investigating',
        }),
      })
    )
  })

  test('Displays accurate dashboard statistics', async () => {
    fetch.mockImplementationOnce(() =>
      mockResponse([
        sampleIncident,
        {
          ...sampleIncident,
          id: 2,
          status: 'Investigating',
        },
        {
          ...sampleIncident,
          id: 3,
          status: 'Resolved',
        },
      ])
    )

    renderWithRole()

    await screen.findByText('Backend Connected')

    const expectedStats = [
      ['Total Incidents', '3'],
      ['Open', '1'],
      ['Investigating', '1'],
      ['Resolved', '1'],
    ]

    for (const [heading, count] of expectedStats) {
      const card = screen
        .getByRole('heading', { name: heading })
        .closest('article')

      expect(
        within(card).getByText(count)
      ).toBeInTheDocument()
    }
  })

  test('Displays backend connection errors', async () => {
    fetch.mockRejectedValueOnce(
      new Error('Network error')
    )

    renderWithRole()

    expect(
      await screen.findByRole('alert')
    ).toHaveTextContent(
      'Unable to connect to the backend.'
    )

    expect(
      screen.getByText('Backend Disconnected')
    ).toBeInTheDocument()
  })

  // AI-assisted individual incident detail tests.
  test('Opens and displays individual incident details', async () => {
    const user = userEvent.setup()

    fetch.mockImplementationOnce(() =>
      mockResponse([sampleIncident])
    )

    renderWithRole()

    await user.click(
      await screen.findByRole('button', {
        name: 'View details for incident 1',
      })
    )

    const details = screen.getByRole('region', {
      name: 'Incident Details',
    })

    expect(details).toBeInTheDocument()

    expect(
      within(details).getByText(sampleIncident.title)
    ).toBeInTheDocument()

    expect(
      within(details).getByText(sampleIncident.description)
    ).toBeInTheDocument()

    expect(
      within(details).getByText(sampleIncident.type)
    ).toBeInTheDocument()

    expect(
      within(details).getByText(sampleIncident.severity)
    ).toBeInTheDocument()

    expect(
      within(details).getByText(sampleIncident.status)
    ).toBeInTheDocument()

    expect(
      within(details).getByText('#1')
    ).toBeInTheDocument()

    expect(
      within(details).getByText(
        new Date(sampleIncident.createdAt).toLocaleString()
      )
    ).toBeInTheDocument()
  })

  test('Closes the individual incident detail panel', async () => {
    const user = userEvent.setup()

    fetch.mockImplementationOnce(() =>
      mockResponse([sampleIncident])
    )

    renderWithRole()

    await user.click(
      await screen.findByRole('button', {
        name: 'View details for incident 1',
      })
    )

    await user.click(
      screen.getByRole('button', {
        name: 'Close Details',
      })
    )

    expect(
      screen.queryByRole('region', {
        name: 'Incident Details',
      })
    ).not.toBeInTheDocument()
  })

  test('Switches between individual incident details', async () => {
    const user = userEvent.setup()

    const secondIncident = {
      ...sampleIncident,
      id: 2,
      title: 'Suspected Phishing Email',
      description: 'Suspicious email requesting credentials.',
      type: 'Phishing',
    }

    fetch.mockImplementationOnce(() =>
      mockResponse([sampleIncident, secondIncident])
    )

    renderWithRole()

    await user.click(
      await screen.findByRole('button', {
        name: 'View details for incident 1',
      })
    )

    await user.click(
      screen.getByRole('button', {
        name: 'View details for incident 2',
      })
    )

    const details = screen.getByRole('region', {
      name: 'Incident Details',
    })

    expect(
      within(details).getByText(secondIncident.title)
    ).toBeInTheDocument()

    expect(
      within(details).queryByText(sampleIncident.title)
    ).not.toBeInTheDocument()
  })

  test('Synchronizes incident details after status updates', async () => {
    const user = userEvent.setup()

    fetch
      .mockImplementationOnce(() =>
        mockResponse([sampleIncident])
      )
      .mockImplementationOnce(() =>
        mockResponse({
          ...sampleIncident,
          status: 'Investigating',
        })
      )

    renderWithRole()

    await user.click(
      await screen.findByRole('button', {
        name: 'View details for incident 1',
      })
    )

    await user.selectOptions(
      screen.getByLabelText('Status for incident 1'),
      'Investigating'
    )

    await screen.findByText(
      'Incident status updated successfully.'
    )

    const details = screen.getByRole('region', {
      name: 'Incident Details',
    })

    expect(
      within(details).getByText('Investigating')
    ).toBeInTheDocument()
  })

  // AI-assisted investigation findings tests.

  test('Displays previously saved investigation findings', async () => {
    const user = userEvent.setup()

    const findings = 'Authentication logs reviewed.'

    fetch.mockImplementationOnce(() =>
      mockResponse([
        { ...sampleIncident, findings }
      ])
    )

    renderWithRole()

    await user.click(
      await screen.findByRole('button', {
        name: 'View details for incident 1',
      })
    )

    expect(
      screen.getByLabelText('Investigation Notes')
    ).toHaveValue(findings)
  })

  test('Successfully enters and saves investigation findings', async () => {
    const user = userEvent.setup()

    const findings = 'Suspicious authentication activity confirmed.'

    fetch
      .mockImplementationOnce(() =>
        mockResponse([sampleIncident])
      )
      .mockImplementationOnce(() =>
        mockResponse({
          ...sampleIncident,
          findings,
        })
      )

    renderWithRole()

    await user.click(
      await screen.findByRole('button', {
        name: 'View details for incident 1',
      })
    )

    const notes = screen.getByLabelText(
      'Investigation Notes'
    )

    expect(notes).toHaveValue('')

    await user.type(notes, findings)

    await user.click(
      screen.getByRole('button', {
        name: 'Save Findings',
      })
    )

    expect(
      await screen.findByText(
        'Investigation findings saved successfully.'
      )
    ).toBeInTheDocument()

    expect(fetch).toHaveBeenLastCalledWith(
      expect.stringContaining('/api/incidents/1'),
      expect.objectContaining({
        method: 'PATCH',
        body: JSON.stringify({ findings }),
      })
    )

    await user.click(
      screen.getByRole('button', {
        name: 'Close Details',
      })
    )

    await user.click(
      screen.getByRole('button', {
        name: 'View details for incident 1',
      })
    )

    expect(
      screen.getByLabelText('Investigation Notes')
    ).toHaveValue(findings)
  })

  test('Successfully updates existing investigation findings', async () => {
    const user = userEvent.setup()

    const initialFindings = 'Initial evidence reviewed.'
    const updatedFindings = 'Additional evidence documented.'

    fetch
      .mockImplementationOnce(() =>
        mockResponse([
          {
            ...sampleIncident,
            findings: initialFindings,
          },
        ])
      )
      .mockImplementationOnce(() =>
        mockResponse({
          ...sampleIncident,
          findings: updatedFindings,
        })
      )

    renderWithRole()

    await user.click(
      await screen.findByRole('button', {
        name: 'View details for incident 1',
      })
    )

    const notes = screen.getByLabelText(
      'Investigation Notes'
    )

    expect(notes).toHaveValue(initialFindings)

    await user.clear(notes)
    await user.type(notes, updatedFindings)

    await user.click(
      screen.getByRole('button', {
        name: 'Save Findings',
      })
    )

    expect(
      await screen.findByText(
        'Investigation findings saved successfully.'
      )
    ).toBeInTheDocument()

    expect(notes).toHaveValue(updatedFindings)

    expect(fetch).toHaveBeenLastCalledWith(
      expect.stringContaining('/api/incidents/1'),
      expect.objectContaining({
        method: 'PATCH',
        body: JSON.stringify({
          findings: updatedFindings,
        }),
      })
    )
  })

  test('Displays investigation findings update errors', async () => {
    const user = userEvent.setup()

    fetch
      .mockImplementationOnce(() =>
        mockResponse([sampleIncident])
      )
      .mockImplementationOnce(() =>
        mockResponse({
          message: 'Failed to update incident',
        }, false)
      )

    renderWithRole()

    await user.click(
      await screen.findByRole('button', {
        name: 'View details for incident 1',
      })
    )

    const notes = screen.getByLabelText(
      'Investigation Notes'
    )

    await user.type(
      notes,
      'Investigation notes awaiting confirmation.'
    )

    await user.click(
      screen.getByRole('button', {
        name: 'Save Findings',
      })
    )

    expect(
      await screen.findByRole('alert')
    ).toHaveTextContent(
      'Failed to update incident'
    )

    expect(notes).toHaveValue(
      'Investigation notes awaiting confirmation.'
    )

    expect(
      screen.queryByText(
        'Investigation findings saved successfully.'
      )
    ).not.toBeInTheDocument()
  })

  test('Prevents unsaved findings from transferring between incidents', async () => {
    const user = userEvent.setup()

    const secondIncident = {
      ...sampleIncident,
      id: 2,
      title: 'Suspected Phishing Email',
      type: 'Phishing',
      findings: 'Email headers reviewed.',
    }

    fetch.mockImplementationOnce(() =>
      mockResponse([
        sampleIncident,
        secondIncident,
      ])
    )

    renderWithRole()

    await user.click(
      await screen.findByRole('button', {
        name: 'View details for incident 1',
      })
    )

    await user.type(
      screen.getByLabelText('Investigation Notes'),
      'Unsaved notes for incident one.'
    )

    await user.click(
      screen.getByRole('button', {
        name: 'View details for incident 2',
      })
    )

    expect(
      screen.getByLabelText('Investigation Notes')
    ).toHaveValue(secondIncident.findings)

    await user.click(
      screen.getByRole('button', {
        name: 'View details for incident 1',
      })
    )

    expect(
      screen.getByLabelText('Investigation Notes')
    ).toHaveValue('')

    expect(fetch).toHaveBeenCalledTimes(2)
  })

  test('Enforces findings character limit and updates character counter', async () => {
    const user = userEvent.setup()

    fetch.mockImplementationOnce(() =>
      mockResponse([sampleIncident])
    )

    renderWithRole()

    await user.click(
      await screen.findByRole('button', {
        name: 'View details for incident 1',
      })
    )

    const notes = screen.getByLabelText(
      'Investigation Notes'
    )

    expect(notes).toHaveAttribute(
      'maxlength',
      '5000'
    )

    expect(
      screen.getByText('0 / 5000 characters')
    ).toBeInTheDocument()

    await user.type(notes, 'Evidence')

    expect(
      screen.getByText('8 / 5000 characters')
    ).toBeInTheDocument()
  })
})
// AI-assisted authentication and protected API tests.
describe('CyberShield Authentication', () => {
  beforeEach(() => {
    mockAuth.currentUser = mockUser

    mockAuth.currentUser = mockUser
    vi.stubGlobal('fetch', vi.fn().mockImplementation(() => mockResponse([])))
  })

  test('Displays login for unauthenticated users', async () => {
    mockAuth.currentUser = null

    renderWithRole()

    expect(
      await screen.findByLabelText('Email Address')
    ).toBeInTheDocument()

    expect(
      screen.getByLabelText('Password')
    ).toBeInTheDocument()
  })

  test('Prevents unauthenticated dashboard access', async () => {
    mockAuth.currentUser = null

    renderWithRole()

    await screen.findByLabelText('Email Address')

    expect(
      screen.queryByRole('heading', {
        name: 'Report a Cybersecurity Incident',
      })
    ).not.toBeInTheDocument()

    expect(fetch).not.toHaveBeenCalled()
  })

  test('Displays authenticated user identity', async () => {
    renderWithRole()

    expect(
      await screen.findByText(mockUser.email)
    ).toBeInTheDocument()
  })

   test('Displays sign-out controls for authenticated users', async () => {
    renderWithRole()

    await screen.findByText('Backend Connected')

    expect(
      screen.getByRole('button', {
        name: 'Sign Out',
      })
    ).toBeInTheDocument()
  })

  test('Includes authentication token in API requests', async () => {
    renderWithRole()

    await screen.findByText('Backend Connected')

    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('/api/incidents'),
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: 'Bearer test-token',
        }),
      })
    )
  })
})

// AI-assisted RBAC interface tests using isolated API responses.
describe('CyberShield Role-Based Access Control', () => {
  beforeEach(() => {
    mockAuth.currentUser = mockUser
    vi.stubGlobal('fetch', vi.fn().mockImplementation(() => mockResponse([])))
  })

  const analyst = { uid: 'other-analyst', email: 'other@cybershield.example', role: 'analyst' }
  function adminSession() {
    fetch.mockImplementation((url, options) => {
      if (url.endsWith('/assignment')) return mockResponse({ ...sampleIncident, assignedTo: analyst.uid })
      if (url.endsWith('/api/admin/users/' + analyst.uid)) return mockResponse({ ...analyst, role: 'admin' })
      if (url.endsWith('/api/admin/users')) return mockResponse([{ uid: mockUser.uid, email: mockUser.email, role: 'admin' }, analyst])
      return mockResponse([sampleIncident])
    })
    renderWithRole('admin')
  }

  test('Displays analyst role without administrator controls', async () => {
    renderWithRole()
    await screen.findByText('Backend Connected')
    expect(screen.getByText('Security Analyst')).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'User Management' })).not.toBeInTheDocument()
    expect(fetch.mock.calls.some(([url]) => url.includes('/api/admin/'))).toBe(false)
  })

  test('Hides investigation assignment controls from analysts', async () => {
    fetch.mockImplementationOnce(() => mockResponse([sampleIncident]))
    renderWithRole()
    await userEvent.click(await screen.findByRole('button', { name: 'View details for incident 1' }))
    expect(screen.queryByLabelText('Assigned Analyst')).not.toBeInTheDocument()
  })

  test('Denies dashboard access to unapproved users', async () => {
    renderWithRole('analyst', true)
    expect(await screen.findByRole('alert')).toHaveTextContent('Access denied')
    expect(screen.queryByRole('heading', { name: 'Incident Management' })).not.toBeInTheDocument()
    expect(fetch).toHaveBeenCalledTimes(1)
  })

  test('Displays administrator management and prevents self-role changes', async () => {
    adminSession()
    expect(await screen.findByRole('heading', { name: 'User Management' })).toBeInTheDocument()
    expect(await screen.findByLabelText('Role for ' + mockUser.email)).toBeDisabled()
  })

  test('Allows administrators to update approved user roles', async () => {
    adminSession()
    await userEvent.selectOptions(await screen.findByLabelText('Role for ' + analyst.email), 'admin')
    expect(await screen.findByText('User role updated successfully.')).toBeInTheDocument()
    expect(fetch).toHaveBeenCalledWith(expect.stringContaining('/api/admin/users/' + analyst.uid), expect.objectContaining({ method: 'PATCH', body: JSON.stringify({ role: 'admin' }) }))
  })

  test('Allows administrators to assign investigations', async () => {
    adminSession()
    await screen.findByLabelText('Role for ' + analyst.email)
    await userEvent.click(await screen.findByRole('button', { name: 'View details for incident 1' }))
    await userEvent.selectOptions(screen.getByLabelText('Assigned Analyst'), analyst.uid)
    expect(await screen.findByText('Investigation assignment updated successfully.')).toBeInTheDocument()
    expect(fetch).toHaveBeenCalledWith(expect.stringContaining('/api/admin/incidents/1/assignment'), expect.objectContaining({ method: 'PATCH', body: JSON.stringify({ assignedTo: analyst.uid }) }))
  })
})

// AI-assisted incident filtering tests for CS-5 acceptance criteria.
describe('CyberShield Incident Filtering', () => {
  const records = [
    { ...sampleIncident, assignedTo: mockUser.uid },
    { ...sampleIncident, id: 2, title: 'Phishing Investigation', type: 'Phishing', severity: 'High', status: 'Resolved', assignedTo: mockUser.uid },
    { ...sampleIncident, id: 3, title: 'Malware Investigation', type: 'Malware', severity: 'Low', status: 'Open', assignedTo: mockUser.uid },
    { ...sampleIncident, id: 4, title: 'Legacy Investigation', type: undefined, severity: 'Medium', status: 'Investigating', assignedTo: mockUser.uid },
  ]

  beforeEach(() => {
    mockAuth.currentUser = mockUser
    vi.stubGlobal('fetch', vi.fn().mockImplementation(() => mockResponse(records)))
  })

  async function startFiltering() {
    renderWithRole()
    await screen.findByText('Backend Connected')
    return userEvent.setup()
  }

  function expectVisibleIncidents(ids) {
    for (const incident of records) {
      const button = screen.queryByRole('button', { name: `View details for incident ${incident.id}` })
      if (ids.includes(incident.id)) expect(button).toBeInTheDocument()
      else expect(button).not.toBeInTheDocument()
    }
  }

  test('Filters incidents by severity', async () => {
    const user = await startFiltering()
    await user.selectOptions(screen.getByLabelText('Filter by Severity'), 'High')
    expectVisibleIncidents([1, 2])
  })

  test('Filters incidents by investigation status', async () => {
    const user = await startFiltering()
    await user.selectOptions(screen.getByLabelText('Filter by Status'), 'Open')
    expectVisibleIncidents([1, 3])
  })

  test('Filters incidents by incident type', async () => {
    const user = await startFiltering()
    await user.selectOptions(screen.getByLabelText('Filter by Incident Type'), 'Phishing')
    expectVisibleIncidents([2])
  })

  test('Applies multiple incident filters simultaneously', async () => {
    const user = await startFiltering()
    await user.selectOptions(screen.getByLabelText('Filter by Severity'), 'High')
    await user.selectOptions(screen.getByLabelText('Filter by Status'), 'Resolved')
    await user.selectOptions(screen.getByLabelText('Filter by Incident Type'), 'Phishing')
    expectVisibleIncidents([2])
    expect(screen.getByText('Showing 1 of 4 authorized incidents.')).toBeInTheDocument()
    await user.selectOptions(screen.getByLabelText('Filter by Incident Type'), 'Malware')
    expectVisibleIncidents([])
  })

  test('Clears all filters and restores authorized incidents', async () => {
    const user = await startFiltering()
    await user.selectOptions(screen.getByLabelText('Filter by Severity'), 'High')
    await user.selectOptions(screen.getByLabelText('Filter by Status'), 'Resolved')
    await user.selectOptions(screen.getByLabelText('Filter by Incident Type'), 'Phishing')
    await user.click(screen.getByRole('button', { name: 'Clear Filters' }))
    expectVisibleIncidents([1, 2, 3, 4])
    for (const label of ['Filter by Severity', 'Filter by Status', 'Filter by Incident Type']) {
      expect(screen.getByLabelText(label)).toHaveValue('')
    }
  })

  test('Displays a message when no incidents match', async () => {
    const user = await startFiltering()
    await user.selectOptions(screen.getByLabelText('Filter by Severity'), 'Critical')
    expectVisibleIncidents([])
    expect(screen.getByText('No incidents match the selected filters.')).toBeInTheDocument()
  })

  test('Filtering does not mutate records or send API updates', async () => {
    const original = JSON.stringify(records)
    const user = await startFiltering()
    const requestCount = fetch.mock.calls.length
    await user.selectOptions(screen.getByLabelText('Filter by Severity'), 'Low')
    expectVisibleIncidents([3])
    const totalCard = screen.getByRole('heading', { name: 'Total Incidents' }).closest('article')
    expect(within(totalCard).getByText('4')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Clear Filters' }))
    expectVisibleIncidents([1, 2, 3, 4])
    expect(fetch).toHaveBeenCalledTimes(requestCount)
    expect(JSON.stringify(records)).toBe(original)
  })

  test('Filters older incidents classified as Unclassified', async () => {
    const user = await startFiltering()
    await user.selectOptions(screen.getByLabelText('Filter by Incident Type'), 'Unclassified')
    expectVisibleIncidents([4])
  })
})
