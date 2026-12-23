import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
const { requestViewing, useAuth } = vi.hoisted(() => ({ requestViewing: vi.fn(), useAuth: vi.fn() }))
vi.mock('../api/viewings', () => ({ requestViewing }))
vi.mock('../hooks/useAuth', () => ({ useAuth }))
import { RequestViewing } from '../components/property/RequestViewing'

describe('Solicitare vizionare', () => {
  beforeEach(() => { requestViewing.mockReset(); useAuth.mockReset() })
  it('afișează accesul la autentificare pentru vizitatori', () => {
    useAuth.mockReturnValue({ user: null })
    render(<MemoryRouter><RequestViewing propertyId="p1" /></MemoryRouter>)
    expect(screen.getByRole('link', { name: /Autentifică-te/ })).toHaveAttribute('href', '/login')
  })
  it('trimite data selectată și confirmă cererea', async () => {
    useAuth.mockReturnValue({ user: { id: 'u1' } })
    requestViewing.mockResolvedValue({})
    render(<MemoryRouter><RequestViewing propertyId="p1" /></MemoryRouter>)
    await userEvent.type(screen.getByLabelText('Data și ora preferate'), '2030-06-20T14:30')
    await userEvent.click(screen.getByRole('button', { name: 'Trimite cererea' }))
    expect(await screen.findByText('Cererea a fost trimisă agentului.')).toBeInTheDocument()
    expect(requestViewing).toHaveBeenCalledWith('p1', expect.any(String), '')
  })
})
