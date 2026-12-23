import { describe, expect, it } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { makeProperty, renderWithProviders } from './utils'
import { PropertyCard } from '../components/property/PropertyCard'

describe('<PropertyCard />', () => {
  it('afișează prețul, prețul pe m² și reducerea de preț', () => {
    renderWithProviders(
      <PropertyCard property={makeProperty({ priceChange: { previousPrice: 130000, changedAt: '2026-12-01', direction: 'down', percent: 7.7 } })} />,
    )
    expect(screen.getByText('120.000 EUR')).toBeInTheDocument()
    expect(screen.getByText('2.000 EUR/m²')).toBeInTheDocument()
    expect(screen.getByText('130.000 EUR')).toHaveClass('line-through')
    expect(screen.getByText(/−7.7%/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: makeProperty().title })).toHaveAttribute('href', '/properties/p1')
  })

  it('adaugă în comparare cel mult 3 proprietăți', async () => {
    renderWithProviders(
      <>
        {['a', 'b', 'c', 'd'].map((id) => (
          <PropertyCard key={id} property={makeProperty({ _id: id, title: `Proprietatea ${id}` })} />
        ))}
      </>,
    )
    const buttons = screen.getAllByRole('button', { name: 'Compară' })
    for (const b of buttons) await userEvent.click(b)

    expect(screen.getAllByRole('button', { name: 'În comparare' })).toHaveLength(3)
    expect(await screen.findByText('Puteți compara maximum 3 proprietăți')).toBeInTheDocument()
    expect(JSON.parse(localStorage.getItem('estatehub_compare')!)).toHaveLength(3)
  })
})
