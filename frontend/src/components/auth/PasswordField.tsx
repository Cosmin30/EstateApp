import { useState } from 'react'
import { FormField } from '../ui/FormField'
import type { FormFieldProps } from '../ui/FormField'

type PasswordFieldProps = Omit<FormFieldProps, 'type' | 'rightElement'>

export function PasswordField(props: PasswordFieldProps) {
  const [visible, setVisible] = useState(false)

  return (
    <FormField
      {...props}
      type={visible ? 'text' : 'password'}
      rightElement={
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? 'Ascunde parola' : 'Arată parola'}
          aria-pressed={visible}
          disabled={props.disabled}
          className="rounded-md px-2 py-1 text-xs font-semibold text-primary transition hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60"
        >
          {visible ? 'Ascunde' : 'Arată'}
        </button>
      }
    />
  )
}
