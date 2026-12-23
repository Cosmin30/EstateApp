import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
const { listAgentProperties, changePropertyStatus } = vi.hoisted(() => ({
  listAgentProperties: vi.fn(), changePropertyStatus: vi.fn(),
}))
vi.mock('../api/agent', () => ({ listAgentProperties, changePropertyStatus }))
vi.mock('../hooks/useAuth', () => ({ useAuth: () => ({ user: { role: 'agent' } }) }))
import { AgentDashboardPage } from '../pages/AgentDashboardPage'
import { makeProperty } from './utils'
const show = () => render(<MemoryRouter><AgentDashboardPage /></MemoryRouter>)

describe('Panou agent', () => {
  beforeEach(() => { listAgentProperties.mockReset(); changePropertyStatus.mockReset() })
  it('afișează starea fără anunțuri', async () => {
    listAgentProperties.mockResolvedValue([])
    show()
    expect(await screen.findByText(/Nu ai încă anunțuri/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Adaugă anunț' })).toHaveAttribute('href', '/agent/properties/new')
  })
  it('afișează sumarul și anunțul editabil', async () => {
    listAgentProperties.mockResolvedValue([makeProperty({ status: 'draft' })])
    show()
    expect(await screen.findByText('Apartament 2 camere în Gheorgheni')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Editează' })).toHaveAttribute('href', '/agent/properties/p1/edit')
    expect(screen.getByRole('button', { name: 'Publică' })).toBeInTheDocument()
  })
  it('publică o ciornă și reîncarcă lista', async () => {
    listAgentProperties.mockResolvedValueOnce([makeProperty({ status: 'draft' })])
      .mockResolvedValue([makeProperty({ status: 'published' })])
    changePropertyStatus.mockResolvedValue({})
    show()
    await userEvent.click(await screen.findByRole('button', { name: 'Publică' }))
    expect(changePropertyStatus).toHaveBeenCalledWith('p1', 'published')
    expect(await screen.findByRole('button', { name: 'Arhivează' })).toBeInTheDocument()
  })
  it('permite reîncercarea după o eroare', async () => {
    listAgentProperties.mockRejectedValueOnce(new Error('Server indisponibil')).mockResolvedValue([])
    show()
    await userEvent.click(await screen.findByRole('button', { name: 'Încearcă din nou' }))
    await waitFor(() => expect(screen.getByText(/Nu ai încă anunțuri/)).toBeInTheDocument())
  })
})
