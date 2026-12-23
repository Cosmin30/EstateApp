import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AppProviders } from '../context/AppProviders'
import { HomePage } from '../pages/HomePage'
import { makeProperty } from './utils'

// Mock pentru instanța Axios: homepage-ul cere orașele (facets) și proprietățile recomandate
const { get } = vi.hoisted(() => ({ get: vi.fn() }))
vi.mock('../api/client', async (orig) => ({
  ...(await orig<typeof import('../api/client')>()),
  api: { get, post: vi.fn(), patch: vi.fn(), delete: vi.fn() },
}))

const featured = [
  makeProperty({ _id: 'a', title: 'Apartament luminos în Copou' }),
  makeProperty({ _id: 'b', title: 'Vilă contemporană cu piscină', propertyType: 'house', price: 420000 }),
]

beforeEach(() => {
  localStorage.clear()
  Element.prototype.scrollIntoView = vi.fn(() => undefined)
  get.mockReset()
  get.mockImplementation((url: string) =>
    Promise.resolve(
      url.endsWith('/facets')
        ? { data: { data: { cities: [{ city: 'București', count: 13, neighborhoods: [] }, { city: 'Iași', count: 6, neighborhoods: [] }], ranges: { total: 42 } } } }
        : { data: { success: true, data: featured, pagination: { page: 1, limit: 6, total: 42, totalPages: 7 } } },
    ),
  )
})

function LocationProbe() {
  const location = useLocation()
  return <p data-testid="location">{location.pathname + location.search}</p>
}

function renderHomePage() {
  return render(
    <MemoryRouter initialEntries={['/']}>
      <AppProviders>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/properties" element={<LocationProbe />} />
        </Routes>
      </AppProviders>
    </MemoryRouter>,
  )
}

describe('Pagina principală', () => {
  it('prezintă pagina imobiliară și proprietățile recomandate din API', async () => {
    renderHomePage()

    expect(
      screen.getByRole('heading', {
        name: /Găsește locul în care următorul capitol începe/i,
      }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Proprietăți recomandate' }),
    ).toBeInTheDocument()
    expect(await screen.findByText('Vilă contemporană cu piscină')).toBeInTheDocument()
    expect(screen.getByText('Apartament luminos în Copou')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Vezi toate cele 42 proprietăți/ })).toHaveAttribute('href', '/properties')

    const call = get.mock.calls.find(([url]) => url === '/properties')!
    expect(call[1].params).toMatchObject({ featured: true, limit: 6 })
  })

  it('trimite căutarea rapidă către lista de anunțuri, cu filtrele în URL', async () => {
    const user = userEvent.setup()
    renderHomePage()

    await screen.findByRole('option', { name: 'București' })
    await user.click(screen.getByRole('button', { name: 'Închiriere' }))
    await user.selectOptions(screen.getByLabelText('Oraș'), 'București')
    await user.type(screen.getByLabelText(/Buget maxim/), '700')
    await user.click(screen.getByRole('button', { name: 'Caută' }))

    const location = screen.getByTestId('location').textContent ?? ''
    expect(location).toMatch(/^\/properties\?/)
    const params = new URLSearchParams(location.split('?')[1])
    expect(Object.fromEntries(params)).toEqual({ transactionType: 'rent', city: 'București', maxPrice: '700' })
  })
})
