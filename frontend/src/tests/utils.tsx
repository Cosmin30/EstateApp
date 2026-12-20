/** Randare cu router în memorie și toți providerii aplicației. */
import { render } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { AppProviders } from '../context/AppProviders'
import type { Property } from '../types/property'

export function renderWithProviders(ui: React.ReactElement, { route = '/', path = '*' }: { route?: string; path?: string } = {}) {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <AppProviders>
        <Routes>
          <Route path={path} element={ui} />
        </Routes>
      </AppProviders>
    </MemoryRouter>,
  )
}

export const makeProperty = (overrides: Partial<Property> = {}): Property => ({
  _id: 'p1',
  title: 'Apartament 2 camere în Gheorgheni',
  transactionType: 'sale',
  propertyType: 'apartment',
  price: 120000,
  currency: 'EUR',
  rooms: 2,
  bathrooms: 1,
  area: 60,
  pricePerSqm: 2000,
  yearBuilt: 2015,
  address: { city: 'Cluj-Napoca', neighborhood: 'Gheorgheni', street: 'Str. Test 1' },
  location: { type: 'Point', coordinates: [23.6, 46.77] },
  images: [{ url: 'https://example.com/1.jpg' }],
  features: ['Balcon'],
  priceChange: null,
  ...overrides,
})
