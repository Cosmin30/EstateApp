import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import MockAdapter from 'axios-mock-adapter'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '../context/AuthContext'
import { LoginPage } from '../pages/LoginPage'
import { RegisterPage } from '../pages/RegisterPage'
import { api, TOKEN_STORAGE_KEY } from '../services/api'
import type { User } from '../types/auth'

const testUser: User = {
  id: '66f1a2b3c4d5e6f7a8b9c0d1',
  name: 'Cosmin Popescu',
  email: 'cosmin@example.com',
  role: 'agent',
}

let mock: MockAdapter

beforeEach(() => {
  localStorage.clear()
  mock = new MockAdapter(api)
})

afterEach(() => {
  mock.restore()
})

function renderAuthPage(initialPath: '/login' | '/register') {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/" element={<div>Pagina principală</div>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  )
}

describe('Pagina de autentificare', () => {
  it('afișează erori de validare pentru câmpuri goale', async () => {
    const user = userEvent.setup()
    renderAuthPage('/login')

    await user.click(screen.getByRole('button', { name: 'Autentificare' }))

    expect(
      await screen.findByText('Emailul este obligatoriu.'),
    ).toBeInTheDocument()
    expect(screen.getByText('Parola este obligatorie.')).toBeInTheDocument()
    expect(mock.history.post).toHaveLength(0)
  })

  it('trimite credențialele și redirecționează după autentificare', async () => {
    mock.onPost('/auth/login').reply(200, {
      success: true,
      data: { token: 'jwt-de-test', user: testUser },
    })

    const user = userEvent.setup()
    renderAuthPage('/login')

    await user.type(
      screen.getByLabelText('Adresă de email'),
      'cosmin@example.com',
    )
    await user.type(screen.getByLabelText('Parolă'), 'Parola123')
    await user.click(screen.getByRole('button', { name: 'Autentificare' }))

    expect(await screen.findByText('Pagina principală')).toBeInTheDocument()
    expect(localStorage.getItem(TOKEN_STORAGE_KEY)).toBe('jwt-de-test')
    expect(mock.history.post[0]?.url).toBe('/auth/login')
    expect(JSON.parse(mock.history.post[0]?.data as string)).toEqual({
      email: 'cosmin@example.com',
      password: 'Parola123',
    })
  })

  it('afișează mesajul de eroare venit de la API', async () => {
    mock.onPost('/auth/login').reply(401, {
      success: false,
      message: 'Email sau parolă incorectă.',
    })

    const user = userEvent.setup()
    renderAuthPage('/login')

    await user.type(
      screen.getByLabelText('Adresă de email'),
      'cosmin@example.com',
    )
    await user.type(screen.getByLabelText('Parolă'), 'ParolaGresita1')
    await user.click(screen.getByRole('button', { name: 'Autentificare' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Email sau parolă incorectă.',
    )
    expect(localStorage.getItem(TOKEN_STORAGE_KEY)).toBeNull()
  })
})

describe('Pagina de înregistrare', () => {
  it('nu trimite formularul când parolele nu coincid', async () => {
    const user = userEvent.setup()
    renderAuthPage('/register')

    await user.type(screen.getByLabelText('Nume complet'), 'Cosmin Popescu')
    await user.type(
      screen.getByLabelText('Adresă de email'),
      'cosmin@example.com',
    )
    await user.type(screen.getByLabelText('Parolă'), 'Parola123')
    await user.type(screen.getByLabelText('Confirmă parola'), 'Parola124')
    await user.click(screen.getByRole('button', { name: 'Creează contul' }))

    expect(await screen.findByText('Parolele nu coincid.')).toBeInTheDocument()
    expect(mock.history.post).toHaveLength(0)
  })

  it('creează contul de agent și autentifică utilizatorul', async () => {
    mock.onPost('/auth/register').reply(201, {
      success: true,
      data: { token: 'jwt-agent', user: testUser },
    })

    const user = userEvent.setup()
    renderAuthPage('/register')

    await user.type(screen.getByLabelText('Nume complet'), testUser.name)
    await user.type(screen.getByLabelText('Adresă de email'), testUser.email)
    await user.type(screen.getByLabelText('Parolă'), 'Parola123')
    await user.type(screen.getByLabelText('Confirmă parola'), 'Parola123')
    await user.click(
      screen.getByRole('radio', { name: /Sunt agent imobiliar/i }),
    )
    await user.click(screen.getByRole('button', { name: 'Creează contul' }))

    expect(await screen.findByText('Pagina principală')).toBeInTheDocument()
    expect(localStorage.getItem(TOKEN_STORAGE_KEY)).toBe('jwt-agent')
    expect(mock.history.post[0]?.url).toBe('/auth/register')
    expect(JSON.parse(mock.history.post[0]?.data as string)).toEqual({
      name: testUser.name,
      email: testUser.email,
      password: 'Parola123',
      role: 'agent',
    })
  })
})
