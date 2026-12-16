import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AuthLayout } from '../components/auth/AuthLayout'
import { PasswordField } from '../components/auth/PasswordField'
import { Button } from '../components/ui/Button'
import { FormAlert } from '../components/ui/FormAlert'
import { FormField } from '../components/ui/FormField'
import { useAuth } from '../hooks/useAuth'
import { parseApiError } from '../services/api'

interface LoginFormValues {
  email: string
  password: string
}

type LoginFieldErrors = Partial<Record<keyof LoginFormValues, string>>

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validateLoginForm(values: LoginFormValues): LoginFieldErrors {
  const errors: LoginFieldErrors = {}
  const email = values.email.trim()

  if (!email) {
    errors.email = 'Emailul este obligatoriu.'
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = 'Introdu o adresă de email validă.'
  }

  if (!values.password) {
    errors.password = 'Parola este obligatorie.'
  }

  return errors
}

export function LoginPage() {
  const { login, user, initializing } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const locationState = location.state as { from?: string } | null
  const redirectTo =
    typeof locationState?.from === 'string' &&
    locationState.from.startsWith('/')
      ? locationState.from
      : '/'

  const [form, setForm] = useState<LoginFormValues>({
    email: '',
    password: '',
  })
  const [fieldErrors, setFieldErrors] = useState<LoginFieldErrors>({})
  const [serverError, setServerError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!initializing && user) {
      navigate(redirectTo, { replace: true })
    }
  }, [initializing, navigate, redirectTo, user])

  function handleChange(field: keyof LoginFormValues, value: string) {
    setForm((current) => ({ ...current, [field]: value }))

    if (fieldErrors[field]) {
      setFieldErrors((current) => ({ ...current, [field]: undefined }))
    }

    if (serverError) {
      setServerError(null)
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const validationErrors = validateLoginForm(form)
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors)
      setServerError(null)
      return
    }

    setSubmitting(true)
    setServerError(null)
    setFieldErrors({})

    try {
      await login({
        email: form.email.trim().toLowerCase(),
        password: form.password,
      })
      navigate(redirectTo, { replace: true })
    } catch (error) {
      const parsedError = parseApiError(
        error,
        'Autentificarea a eșuat. Verifică datele și încearcă din nou.',
      )
      const nextFieldErrors: LoginFieldErrors = {}

      if (parsedError.fieldErrors.email) {
        nextFieldErrors.email = parsedError.fieldErrors.email
      }
      if (parsedError.fieldErrors.password) {
        nextFieldErrors.password = parsedError.fieldErrors.password
      }

      setFieldErrors(nextFieldErrors)
      setServerError(parsedError.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout
      title="Bine ai revenit"
      subtitle="Intră în contul EstateHub pentru a-ți salva proprietățile preferate și a discuta direct cu agenții."
      footer={
        <>
          Nu ai încă un cont?{' '}
          <Link
            to="/register"
            className="font-semibold text-primary transition hover:text-primary-hover hover:underline"
          >
            Creează un cont
          </Link>
        </>
      }
    >
      <form className="space-y-5" onSubmit={handleSubmit} noValidate>
        {serverError && <FormAlert message={serverError} />}

        <FormField
          label="Adresă de email"
          type="email"
          name="email"
          autoComplete="email"
          placeholder="nume@exemplu.ro"
          value={form.email}
          onChange={(event) => handleChange('email', event.target.value)}
          error={fieldErrors.email}
          disabled={submitting}
          required
        />

        <PasswordField
          label="Parolă"
          name="password"
          autoComplete="current-password"
          placeholder="Introdu parola"
          value={form.password}
          onChange={(event) => handleChange('password', event.target.value)}
          error={fieldErrors.password}
          disabled={submitting}
          required
        />

        <Button
          type="submit"
          isLoading={submitting}
          loadingText="Se verifică datele..."
        >
          Autentificare
        </Button>
      </form>

      <p className="mt-5 text-center text-xs leading-5 text-muted">
        Acces protejat cu JWT. Parola este stocată doar în formă hash-uită.
      </p>
    </AuthLayout>
  )
}
