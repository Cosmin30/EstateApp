import { beforeEach, describe, expect, it, vi } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { makeProperty, renderWithProviders } from './utils'

// Mock pentru instanța Axios folosită de modulele API
const { get } = vi.hoisted(() => ({ get: vi.fn() }))
vi.mock('../api/client', async (orig) => ({ ...(await orig<typeof import('../api/client')>()), api: { get, post: vi.fn(), patch: vi.fn(), delete: vi.fn() } }))
// Harta (Leaflet) nu este necesară în jsdom
vi.mock('../components/map/LazyMap', () => ({ LazyMap: () => <div data-testid="map" /> }))

import { PropertiesPage } from '../pages/PropertiesPage'

const facets = { data: { data: { cities: [{ city: 'Cluj-Napoca', count: 2, neighborhoods: ['Gheorgheni'] }], ranges: {} } } }
const list = (items: ReturnType<typeof makeProperty>[], total = items.length) => ({
  data: { success: true, data: items, pagination: { page: 1, limit: 12, total, totalPages: Math.ceil(total / 12) || 1 } },
})

describe('<PropertiesPage />', () => {
  beforeEach(() => {
    get.mockReset()
  })

  it('afișează anunțurile, numărul total și trimite filtrele din URL către API', async () => {
    get.mockImplementation((url: string) =>
      Promise.resolve(url.endsWith('/facets') ? facets : list([makeProperty(), makeProperty({ _id: 'p2', title: 'Casă cu grădină' })], 25)),
    )
    renderWithProviders(<PropertiesPage />, { route: '/properties?city=Cluj-Napoca&minRooms=2' })

    expect(await screen.findByText('Casă cu grădină')).toBeInTheDocument()
    expect(screen.getByText('25 rezultate')).toBeInTheDocument()
    expect(screen.getAllByText('2.000 EUR/m²').length).toBeGreaterThan(0)

    const call = get.mock.calls.find(([url]) => url === '/properties')!
    expect(call[1].params).toMatchObject({ city: 'Cluj-Napoca', minRooms: 2, page: 1, limit: 12 })
    expect(screen.getByRole('navigation', { name: 'Paginare' })).toBeInTheDocument()
  })

  it('arată starea goală când nu există rezultate', async () => {
    get.mockImplementation((url: string) => Promise.resolve(url.endsWith('/facets') ? facets : list([])))
    renderWithProviders(<PropertiesPage />, { route: '/properties' })
    expect(await screen.findByText('Nicio proprietate găsită')).toBeInTheDocument()
  })

  it('arată eroarea și reîncearcă la cerere', async () => {
    let fail = true
    get.mockImplementation((url: string) => {
      if (url.endsWith('/facets')) return Promise.resolve(facets)
      if (fail) return Promise.reject(new Error('Serverul nu răspunde'))
      return Promise.resolve(list([makeProperty()]))
    })
    renderWithProviders(<PropertiesPage />, { route: '/properties' })

    expect(await screen.findByRole('alert')).toHaveTextContent('Serverul nu răspunde')
    fail = false
    await userEvent.click(screen.getByRole('button', { name: 'Încearcă din nou' }))
    await waitFor(() => expect(screen.getByText(makeProperty().title)).toBeInTheDocument())
  })

  it('nu trimite cererea când filtrele sunt invalide (validare pe client)', async () => {
    get.mockImplementation((url: string) => Promise.resolve(url.endsWith('/facets') ? facets : list([makeProperty()])))
    renderWithProviders(<PropertiesPage />, { route: '/properties' })
    await screen.findByText(makeProperty().title)
    const callsBefore = get.mock.calls.length

    const [panel] = screen.getAllByRole('form', { name: 'Filtre de căutare' })
    const min = panel.querySelector<HTMLInputElement>('input[placeholder="Minim"]')!
    const max = panel.querySelector<HTMLInputElement>('input[placeholder="Maxim"]')!
    await userEvent.type(min, '500000')
    await userEvent.type(max, '1000')
    await userEvent.click(screen.getAllByRole('button', { name: 'Aplică filtrele' })[0])

    expect(await screen.findByText('Prețul minim nu poate depăși maximul')).toBeInTheDocument()
    expect(get.mock.calls.length).toBe(callsBefore)
  })
})
