import { beforeEach, describe, expect, it, vi } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithProviders } from './utils'

const { post } = vi.hoisted(() => ({ post: vi.fn() }))
vi.mock('../api/client', async (orig) => ({ ...(await orig<typeof import('../api/client')>()), api: { get: vi.fn(), post, patch: vi.fn(), delete: vi.fn() } }))

import { ContactAgentForm } from '../components/property/ContactAgentForm'

describe('<ContactAgentForm />', () => {
  beforeEach(() => {
    post.mockReset()
  })

  it('blochează trimiterea și afișează erorile de validare', async () => {
    renderWithProviders(<ContactAgentForm propertyId="p1" propertyTitle="Apartament" />)
    await userEvent.click(screen.getByRole('button', { name: 'Trimite mesajul' }))
    expect(screen.getByText('Numele este obligatoriu')).toBeInTheDocument()
    expect(screen.getByText('Adresă de e-mail invalidă')).toBeInTheDocument()
    expect(screen.getByLabelText(/Nume/)).toHaveAttribute('aria-invalid', 'true')
    expect(post).not.toHaveBeenCalled()
  })

  it('trimite solicitarea către API și confirmă', async () => {
    post.mockResolvedValue({ data: { success: true, message: 'Mesajul a fost trimis agentului' } })
    renderWithProviders(<ContactAgentForm propertyId="p1" propertyTitle="Apartament" />)
    await userEvent.type(screen.getByLabelText(/Nume/), 'Ion Popescu')
    await userEvent.type(screen.getByLabelText(/E-mail/), 'ion@test.ro')
    await userEvent.click(screen.getByRole('button', { name: 'Trimite mesajul' }))

    expect(await screen.findByText('Mesaj trimis!')).toBeInTheDocument()
    expect(post).toHaveBeenCalledWith('/properties/p1/contact', expect.objectContaining({ name: 'Ion Popescu', email: 'ion@test.ro' }))
  })
})
