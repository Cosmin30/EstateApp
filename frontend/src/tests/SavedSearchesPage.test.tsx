import { describe, expect, it, vi } from 'vitest'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithProviders } from './utils'

const { get, del, patch } = vi.hoisted(() => ({ get: vi.fn(), del: vi.fn(), patch: vi.fn() }))
vi.mock('../api/client', async (orig) => ({ ...(await orig<typeof import('../api/client')>()), api: { get, post: vi.fn().mockResolvedValue({ data: {} }), patch, delete: del } }))

import { SavedSearchesPage } from '../pages/SavedSearchesPage'

const searches = [
  { _id: 's1', name: 'Cluj 2 camere', filters: { city: 'Cluj-Napoca', minRooms: 2 }, alertsEnabled: true, resultCount: 4, createdAt: '2026-12-01' },
  { _id: 's2', name: 'Chirii Iași', filters: { transactionType: 'rent', city: 'Iași' }, alertsEnabled: false, resultCount: 0, createdAt: '2026-12-02' },
]

describe('<SavedSearchesPage />', () => {
  it('listează căutările, schimbă alertele și șterge după confirmare', async () => {
    get.mockResolvedValue({ data: { data: searches } })
    patch.mockResolvedValue({ data: { data: { ...searches[1], alertsEnabled: true } } })
    del.mockResolvedValue({ status: 204 })
    renderWithProviders(<SavedSearchesPage />)

    expect(await screen.findByText('Cluj 2 camere')).toBeInTheDocument()
    expect(screen.getByText('4 rezultate')).toBeInTheDocument()
    expect(screen.getByText('Camere min. 2')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Alerte oprite' }))
    expect(patch).toHaveBeenCalledWith('/saved-searches/s2', { alertsEnabled: true })
    expect(screen.getAllByRole('button', { name: 'Alerte active' })).toHaveLength(2)

    await userEvent.click(screen.getByRole('button', { name: 'Șterge căutarea Chirii Iași' }))
    const dialog = screen.getByRole('dialog')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Șterge' }))
    expect(del).toHaveBeenCalledWith('/saved-searches/s2')
    await waitFor(() => expect(screen.queryByText('Chirii Iași')).not.toBeInTheDocument())
  })
})
