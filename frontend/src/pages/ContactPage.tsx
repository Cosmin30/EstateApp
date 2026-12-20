/** Formular general de contact al platformei (POST /api/contact). */
import { useState } from 'react'
import { CheckCircle2, Clock, Mail, MapPin, Phone } from 'lucide-react'
import { sendContactMessage } from '../api/user'
import { getErrorMessage, getFieldErrors } from '../api/client'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { PageHeader } from '../components/ui/PageHeader'
import { ActionButton } from '../components/ui/ActionButton'

type Fields = { name: string; email: string; subject: string; message: string }
type Errors = Partial<Record<keyof Fields, string>>

const validate = (f: Fields): Errors => {
  const e: Errors = {}
  if (f.name.trim().length < 2) e.name = 'Numele este obligatoriu'
  if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) e.email = 'Adresă de e-mail invalidă'
  if (f.subject.trim().length < 3) e.subject = 'Subiectul este obligatoriu'
  if (f.message.trim().length < 10) e.message = 'Mesajul trebuie să aibă minimum 10 caractere'
  return e
}

export function ContactPage() {
  useDocumentTitle('Contact')
  const [fields, setFields] = useState<Fields>({ name: '', email: '', subject: '', message: '' })
  const [errors, setErrors] = useState<Errors>({})
  const [sending, setSending] = useState(false)
  const [done, setDone] = useState<string | null>(null)
  const [serverError, setServerError] = useState<string | null>(null)

  const set = (k: keyof Fields) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setFields((f) => ({ ...f, [k]: e.target.value }))

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    const found = validate(fields)
    setErrors(found)
    if (Object.keys(found).length) return
    setSending(true)
    setServerError(null)
    try {
      const res = await sendContactMessage(fields)
      setDone(res.message)
    } catch (err) {
      setErrors(getFieldErrors(err))
      setServerError(getErrorMessage(err))
    } finally {
      setSending(false)
    }
  }

  const input = (k: keyof Fields, label: string, type = 'text', autoComplete?: string) => (
    <div>
      <label htmlFor={`c-${k}`} className="label">
        {label} <span className="text-danger">*</span>
      </label>
      <input id={`c-${k}`} type={type} className="input" value={fields[k]} onChange={set(k)} autoComplete={autoComplete} aria-invalid={Boolean(errors[k])} aria-describedby={errors[k] ? `c-${k}-err` : undefined} />
      {errors[k] && (
        <p id={`c-${k}-err`} className="field-error">
          {errors[k]}
        </p>
      )}
    </div>
  )

  return (
    <div className="container-page py-8">
      <PageHeader title="Contact" subtitle="Aveți o întrebare despre platformă? Scrieți-ne și vă răspundem în cel mult o zi lucrătoare." />
      <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
        <div className="card p-6">
          {done ? (
            <div role="status" className="flex flex-col items-center gap-3 py-12 text-center">
              <CheckCircle2 className="size-12 text-success" aria-hidden />
              <p className="text-lg font-semibold">Mesaj trimis</p>
              <p className="text-muted">{done}</p>
              <ActionButton variant="secondary" onClick={() => { setDone(null); setFields({ name: '', email: '', subject: '', message: '' }) }}>
                Trimite alt mesaj
              </ActionButton>
            </div>
          ) : (
            <form onSubmit={submit} noValidate className="space-y-4" aria-label="Formular de contact">
              <div className="grid gap-4 sm:grid-cols-2">
                {input('name', 'Nume', 'text', 'name')}
                {input('email', 'E-mail', 'email', 'email')}
              </div>
              {input('subject', 'Subiect')}
              <div>
                <label htmlFor="c-message" className="label">
                  Mesaj <span className="text-danger">*</span>
                </label>
                <textarea id="c-message" rows={6} className="input resize-y" value={fields.message} onChange={set('message')} aria-invalid={Boolean(errors.message)} aria-describedby={errors.message ? 'c-message-err' : undefined} />
                {errors.message && (
                  <p id="c-message-err" className="field-error">
                    {errors.message}
                  </p>
                )}
              </div>
              {serverError && (
                <p role="alert" className="text-sm text-danger">
                  {serverError}
                </p>
              )}
              <ActionButton type="submit" loading={sending}>
                Trimite mesajul
              </ActionButton>
            </form>
          )}
        </div>
        <aside className="card h-fit space-y-4 p-6 text-sm">
          {[
            [Mail, 'contact@estatehub.ro'],
            [Phone, '+40 21 000 0000'],
            [MapPin, 'București, România'],
            [Clock, 'Luni–Vineri, 09:00–18:00'],
          ].map(([Icon, text]) => {
            const I = Icon as typeof Mail
            return (
              <p key={text as string} className="flex items-center gap-3">
                <span className="rounded-control bg-accent p-2">
                  <I className="size-4 text-primary" aria-hidden />
                </span>
                {text as string}
              </p>
            )
          })}
        </aside>
      </div>
    </div>
  )
}
