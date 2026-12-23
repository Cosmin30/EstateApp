import { describe, expect, it, vi } from 'vitest'
import { screen } from '@testing-library/react'
import { makeProperty, renderWithProviders } from './utils'

const { get } = vi.hoisted(() => ({ get: vi.fn() }))
vi.mock('../api/client', async (orig) => ({ ...(await orig<typeof import('../api/client')>()), api: { get, post: vi.fn(), patch: vi.fn(), delete: vi.fn() } }))

import { ComparePage } from '../pages/ComparePage'
import { bestIndexes } from '../utils/compare'

describe('comparare proprietăți', () => {
  it('bestIndexes găsește valoarea cea mai avantajoasă', () => {
    expect(bestIndexes([3, 1, 2], 'min')).toEqual([1])
    expect(bestIndexes([3, 5, 5], 'max')).toEqual([1, 2])
    expect(bestIndexes([4, 4], 'min')).toEqual([]) // egalitate -> nimic evidențiat
  })

  it('cere proprietățile selectate și le afișează una lângă alta', async () => {
    localStorage.setItem('estatehub_compare', JSON.stringify([{ _id: 'a' }, { _id: 'b' }].map((x) => ({ ...x, title: x._id, images: [], price: 1, currency: 'EUR', transactionType: 'sale' }))))
    get.mockResolvedValue({
      data: { data: [makeProperty({ _id: 'a', title: 'Ieftin', price: 90000 }), makeProperty({ _id: 'b', title: 'Scump', price: 150000 })], missing: [] },
    })
    renderWithProviders(<ComparePage />)

    expect(await screen.findByText('Ieftin')).toBeInTheDocument()
    expect(get).toHaveBeenCalledWith('/properties/compare', expect.objectContaining({ params: { ids: 'a,b' } }))
    expect(screen.getByText('90.000 EUR').closest('td')).toHaveClass('text-success')
    expect(screen.getAllByRole('link', { name: '+ Adaugă' })).toHaveLength(1)
  })
})
