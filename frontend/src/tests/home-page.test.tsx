import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthProvider } from '../context/AuthContext'
import { HomePage } from '../pages/HomePage'

beforeEach(() => {
  localStorage.clear()
  Element.prototype.scrollIntoView = vi.fn(() => undefined)
})

function renderHomePage() {
  return render(
    <MemoryRouter>
      <AuthProvider>
        <HomePage />
      </AuthProvider>
    </MemoryRouter>,
  )
}

describe('Pagina principală', () => {
  it('prezintă pagina imobiliară și proprietățile recomandate', () => {
    renderHomePage()

    expect(
      screen.getByRole('heading', {
        name: /Găsește locul în care următorul capitol începe/i,
      }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Proprietăți recomandate' }),
    ).toBeInTheDocument()
    expect(
      screen.getByText('Apartament modern cu 3 camere', {
        selector: 'h3',
      }),
    ).toBeInTheDocument()
    expect(
      screen.getByText('Vilă contemporană cu piscină'),
    ).toBeInTheDocument()
    expect(screen.getByText('6 proprietăți disponibile')).toBeInTheDocument()
  })

  it('filtrează proprietățile din căutare și resetează filtrele', async () => {
    const user = userEvent.setup()
    renderHomePage()

    await user.click(screen.getByRole('button', { name: 'Închiriere' }))
    await user.selectOptions(screen.getByLabelText('Oraș'), 'București')
    await user.click(screen.getByRole('button', { name: 'Caută' }))

    expect(screen.getByText('Apartament luminos în centru')).toBeInTheDocument()
    expect(
      screen.queryByText('Garsonieră premium, complet mobilată'),
    ).not.toBeInTheDocument()

    await user.click(
      screen.getByRole('button', { name: 'Resetează filtrele' }),
    )

    expect(
      screen.getByText('Garsonieră premium, complet mobilată'),
    ).toBeInTheDocument()
    expect(screen.getByText('6 proprietăți disponibile')).toBeInTheDocument()
  })
})
