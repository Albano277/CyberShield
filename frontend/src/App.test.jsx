// AI-generated frontend test cases using ChatGPT.
// Tests verify CyberShield's interface, incident reporting,
// validation, dashboard statistics, and investigation tracking.

import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, test, vi } from 'vitest'
import App from './App'

const sampleIncident = {
  id: 1,
  title: 'Suspicious Login Attempt',
  description: 'Multiple failed authentication attempts.',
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

describe('CyberShield Frontend', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation(() => mockResponse([]))
    )
  })

  test('Renders the CyberShield dashboard', async () => {
    render(<App />)

    expect(
      screen.getByRole('heading', { name: 'CyberShield' })
    ).toBeInTheDocument()

    expect(
      screen.getByRole('heading', {
        name: 'Report a Cybersecurity Incident',
      })
    ).toBeInTheDocument()

    await screen.findByText('Backend Connected')
  })

  test('Displays successful backend connection', async () => {
    render(<App />)

    expect(
      await screen.findByText('Backend Connected')
    ).toBeInTheDocument()
  })

  test('Displays previously reported incidents', async () => {
    fetch.mockImplementationOnce(() =>
      mockResponse([sampleIncident])
    )

    render(<App />)

    expect(
      await screen.findByText(sampleIncident.title)
    ).toBeInTheDocument()

    expect(
      screen.getByText(sampleIncident.description)
    ).toBeInTheDocument()
  })

  test('Successfully submits and classifies an incident', async () => {
    const user = userEvent.setup()

    fetch
      .mockImplementationOnce(() => mockResponse([]))
      .mockImplementationOnce(() =>
        mockResponse(sampleIncident)
      )

    render(<App />)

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
          severity: 'High',
        }),
      })
    )
  })

  test('Enforces required incident form fields', async () => {
    const user = userEvent.setup()

    render(<App />)

    await screen.findByText('Backend Connected')

    expect(
      screen.getByLabelText('Incident Title')
    ).toBeRequired()

    expect(
      screen.getByLabelText('Description')
    ).toBeRequired()

    await user.click(
      screen.getByRole('button', {
        name: 'Report Incident',
      })
    )

    expect(fetch).toHaveBeenCalledTimes(1)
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

    render(<App />)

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

    render(<App />)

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

    render(<App />)

    expect(
      await screen.findByRole('alert')
    ).toHaveTextContent(
      'Unable to connect to the backend.'
    )

    expect(
      screen.getByText('Backend Disconnected')
    ).toBeInTheDocument()
  })
})

// Temporary CI/CD failure simulation for Jira CS-50.
// Remove before merging into main.
test('Simulated failure verifies CI/CD deployment protection', () => {
  expect(true).toBe(false)
})