import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthLayout } from '../components/auth/AuthLayout'
import { PasswordField } from '../components/auth/PasswordField'
import { Button } from '../components/ui/Button'
import { FormAlert } from '../components/ui/FormAlert'
import { FormField } from '../components/ui/FormField'
import { useAuth } from '../hooks/useAuth'
import { parseApiError } from '../services/api'
import type { UserRole } from '../types/auth'

interface RegisterFormValues {
  name: string
  email: string
  password: string
  confirmPassword: string
  role: UserRole
}

type RegisterFieldErrors = Partial<Record<keyof RegisterFormValues, string>>

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PASSWORD_PATTERN = /^(?=.*[A-Za-z])(?=.*\d).{8,72}$/

function validateRegisterForm(
  values: RegisterFormValues,
): RegisterFieldErrors {
  const errors: RegisterFieldErrors = {}
  const name = values.name.trim()
  const email = values.email.trim()

  if (name.length < 2) {
    errors.name = 'Introdu numele complet (minimum 2 caractere).'
  } else if (name.length > 80) {
    errors.name = 'Numele poate avea cel mult 80 de caractere.'
  }

  if (!email) {
    errors.email = 'Emailul este obligatoriu.'
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = 'Introdu o adresă de email validă.'
  }

  if (!values.password) {
    errors.password = 'Parola este obligatorie.'
  } else if (!PASSWORD_PATTERN.test(values.password)) {
    errors.password =
      'Parola trebuie să aibă între 8 și 72 de caractere, cel puțin o literă și o cifră.'
  }

  if (!values.confirmPassword) {
    errors.confirmPassword = 'Confirmă parola.'
  } else if (values.confirmPassword !== values.password) {
    errors.confirmPassword = 'Parolele nu coincid.'
  }

  return errors
}

export function RegisterPage() {
  const { register, user, initializing } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState<RegisterFormValues>({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'user',
  })
  const [fieldErrors, setFieldErrors] = useState<RegisterFieldErrors>({})
  const [serverError, setServerError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!initializing && user) {
      navigate('/', { replace: true })
    }
  }, [initializing, navigate, user])

  function clearFieldError(field: keyof RegisterFormValues) {
    if (fieldErrors[field]) {
      setFieldErrors((current) => ({ ...current, [field]: undefined }))
    }
    if (serverError) {
      setServerError(null)
    }
  }

  function handleChange(field: keyof RegisterFormValues, value: string) {
    setForm((current) => ({ ...current, [field]: value }))
    clearFieldError(field)
  }

  function handleRoleChange(role: UserRole) {
    setForm((current) => ({ ...current, role }))
    clearFieldError('role')
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const validationErrors = validateRegisterForm(form)
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors)
      setServerError(null)
      return
    }

    setSubmitting(true)
    setServerError(null)
    setFieldErrors({})

    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
        role: form.role,
      })
      navigate('/', { replace: true })
    } catch (error) {
      const parsedError = parseApiError(
        error,
        'Contul nu a putut fi creat. Verifică datele și încearcă din nou.',
      )
      const nextFieldErrors: RegisterFieldErrors = {}
      const fields: Array<keyof RegisterFormValues> = [
        'name',
        'email',
        'password',
        'confirmPassword',
        'role',
      ]

      for (const field of fields) {
        const message = parsedError.fieldErrors[field]
        if (message) {
          nextFieldErrors[field] = message
        }
      }

      setFieldErrors(nextFieldErrors)
      setServerError(parsedError.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout
      title="Creează-ți contul"
      subtitle="Salvează proprietățile preferate, păstrează căutările și publică anunțuri dacă ești agent imobiliar."
      footer={
        <>
          Ai deja un cont?{' '}
          <Link
            to="/login"
            className="font-semibold text-primary transition hover:text-primary-hover hover:underline"
          >
            Intră în cont
          </Link>
        </>
      }
    >
      <form className="space-y-5" onSubmit={handleSubmit} noValidate>
        {serverError && <FormAlert message={serverError} />}

        <FormField
          label="Nume complet"
          type="text"
          name="name"
          autoComplete="name"
          placeholder="Ex: Cosmin Popescu"
          value={form.name}
          onChange={(event) => handleChange('name', event.target.value)}
          error={fieldErrors.name}
          disabled={submitting}
          required
        />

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
          autoComplete="new-password"
          placeholder="Alege o parolă"
          value={form.password}
          onChange={(event) => handleChange('password', event.target.value)}
          error={fieldErrors.password}
          hint="Minimum 8 caractere, cel puțin o literă și o cifră."
          disabled={submitting}
          required
        />

        <PasswordField
          label="Confirmă parola"
          name="confirmPassword"
          autoComplete="new-password"
          placeholder="Repetă parola"
          value={form.confirmPassword}
          onChange={(event) =>
            handleChange('confirmPassword', event.target.value)
          }
          error={fieldErrors.confirmPassword}
          disabled={submitting}
          required
        />

        <fieldset
          aria-describedby={fieldErrors.role ? 'register-role-error' : undefined}
        >
          <legend className="mb-2 block text-sm font-medium text-heading">
            Ce tip de cont vrei?
          </legend>
          <div className="grid gap-3 sm:grid-cols-2">
            <label
              className={`flex cursor-pointer items-start gap-3 rounded-control border p-3.5 transition ${
                form.role === 'user'
                  ? 'border-primary bg-accent/40 ring-1 ring-primary/20'
                  : 'border-line bg-white hover:border-slate-300'
              } ${submitting ? 'cursor-not-allowed opacity-70' : ''}`}
            >
              <input
                type="radio"
                name="role"
                value="user"
                checked={form.role === 'user'}
                onChange={() => handleRoleChange('user')}
                disabled={submitting}
                className="mt-0.5 h-4 w-4 accent-primary"
              />
              <span>
                <span className="block text-sm font-semibold text-heading">
                  Caut o proprietate
                </span>
                <span className="mt-0.5 block text-xs leading-5 text-muted">
                  Salvezi favorite și căutări.
                </span>
              </span>
            </label>

            <label
              className={`flex cursor-pointer items-start gap-3 rounded-control border p-3.5 transition ${
                form.role === 'agent'
                  ? 'border-primary bg-accent/40 ring-1 ring-primary/20'
                  : 'border-line bg-white hover:border-slate-300'
              } ${submitting ? 'cursor-not-allowed opacity-70' : ''}`}
            >
              <input
                type="radio"
                name="role"
                value="agent"
                checked={form.role === 'agent'}
                onChange={() => handleRoleChange('agent')}
                disabled={submitting}
                className="mt-0.5 h-4 w-4 accent-primary"
              />
              <span>
                <span className="block text-sm font-semibold text-heading">
                  Sunt agent imobiliar
                </span>
                <span className="mt-0.5 block text-xs leading-5 text-muted">
                  Publici și administrezi anunțuri.
                </span>
              </span>
            </label>
          </div>
          {fieldErrors.role && (
            <p
              id="register-role-error"
              role="alert"
              className="mt-1.5 text-xs font-medium text-danger"
            >
              {fieldErrors.role}
            </p>
          )}
        </fieldset>

        <Button
          type="submit"
          isLoading={submitting}
          loadingText="Se creează contul..."
        >
          Creează contul
        </Button>
      </form>

      <p className="mt-5 text-center text-xs leading-5 text-muted">
        Prin crearea contului confirmi că datele introduse sunt reale.
      </p>
    </AuthLayout>
  )
}
