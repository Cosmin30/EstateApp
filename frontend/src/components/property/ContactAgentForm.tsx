/** Formularul de contact pentru agent (pagina de detalii). Validarea reflectă regulile API-ului. */
import { useId, useState } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { sendContactRequest } from '../../api/properties'
import { getErrorMessage, getFieldErrors } from '../../api/client'
import { useAuth } from '../../hooks/useAuth'
import { ActionButton } from '../ui/ActionButton'

type Fields = { name: string; email: string; phone: string; message: string }
type Errors = Partial<Record<keyof Fields, string>>

function validateContact(f: Fields): Errors {
  const e: Errors = {}
  if (f.name.trim().length < 2) e.name = 'Numele este obligatoriu'
  if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) e.email = 'Adresă de e-mail invalidă'
  if (f.phone.trim() && !/^[+0-9 ()-]{7,20}$/.test(f.phone.trim())) e.phone = 'Număr de telefon invalid'
  if (f.message.trim().length < 10) e.message = 'Mesajul trebuie să aibă minimum 10 caractere'
  return e
}

export function ContactAgentForm({ propertyId, propertyTitle }: { propertyId: string; propertyTitle: string }) {
  const { user } = useAuth()
  const uid = useId()
  const [fields, setFields] = useState<Fields>({
    name: user?.name ?? '',
    email: user?.email ?? '',
    phone: '',
    message: `Bună ziua, sunt interesat(ă) de „${propertyTitle}”. Aș dori mai multe detalii și o vizionare.`,
  })
  const [errors, setErrors] = useState<Errors>({})
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle')
  const [serverError, setServerError] = useState<string | null>(null)

  const set = (k: keyof Fields) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setFields((f) => ({ ...f, [k]: e.target.value }))

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    const found = validateContact(fields)
    setErrors(found)
    if (Object.keys(found).length) return
    setStatus('sending')
    setServerError(null)
    try {
      await sendContactRequest(propertyId, { ...fields, phone: fields.phone || undefined })
      setStatus('sent')
    } catch (err) {
      setErrors(getFieldErrors(err))
      setServerError(getErrorMessage(err))
      setStatus('idle')
    }
  }

  if (status === 'sent') {
    return (
      <div role="status" className="flex flex-col items-center gap-2 py-6 text-center">
        <CheckCircle2 className="size-10 text-success" aria-hidden />
        <p className="font-semibold">Mesaj trimis!</p>
        <p className="text-sm text-muted">Agentul vă va contacta în curând.</p>
      </div>
    )
  }

  const field = (k: keyof Fields, label: string, type = 'text', required = true) => (
    <div>
      <label htmlFor={`${uid}-${k}`} className="label">
        {label} {required && <span className="text-danger">*</span>}
      </label>
      <input
        id={`${uid}-${k}`}
        type={type}
        className="input"
        value={fields[k]}
        onChange={set(k)}
        aria-invalid={Boolean(errors[k])}
        aria-describedby={errors[k] ? `${uid}-${k}-err` : undefined}
        autoComplete={k === 'name' ? 'name' : k === 'email' ? 'email' : k === 'phone' ? 'tel' : undefined}
      />
      {errors[k] && (
        <p id={`${uid}-${k}-err`} className="field-error">
          {errors[k]}
        </p>
      )}
    </div>
  )

  return (
    <form onSubmit={submit} noValidate className="space-y-3" aria-label="Contactează agentul">
      {field('name', 'Nume')}
      {field('email', 'E-mail', 'email')}
      {field('phone', 'Telefon', 'tel', false)}
      <div>
        <label htmlFor={`${uid}-message`} className="label">
          Mesaj <span className="text-danger">*</span>
        </label>
        <textarea
          id={`${uid}-message`}
          rows={4}
          className="input resize-y"
          value={fields.message}
          onChange={set('message')}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? `${uid}-message-err` : undefined}
        />
        {errors.message && (
          <p id={`${uid}-message-err`} className="field-error">
            {errors.message}
          </p>
        )}
      </div>
      {serverError && (
        <p role="alert" className="text-sm text-danger">
          {serverError}
        </p>
      )}
      <ActionButton type="submit" className="w-full" loading={status === 'sending'}>
        Trimite mesajul
      </ActionButton>
    </form>
  )
}
