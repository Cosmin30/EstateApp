/** Mesaje scurte de confirmare/eroare (toast), anunțate și cititoarelor de ecran. */
import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { CheckCircle2, Info, XCircle } from 'lucide-react'

type ToastKind = 'info' | 'success' | 'error'
interface Toast {
  id: number
  message: string
  kind: ToastKind
}

const ToastContext = createContext<{ show: (message: string, kind?: ToastKind) => void } | null>(null)

const ICONS = { info: Info, success: CheckCircle2, error: XCircle }
const COLORS = { info: 'text-primary', success: 'text-success', error: 'text-danger' }

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])

  const show = useCallback((message: string, kind: ToastKind = 'info') => {
    const id = Date.now() + Math.random()
    setToasts((t) => [...t.slice(-2), { id, message, kind }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3500)
  }, [])

  const value = useMemo(() => ({ show }), [show])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 top-20 z-[1100] flex flex-col items-center gap-2 px-4">
        {toasts.map((t) => {
          const Icon = ICONS[t.kind]
          return (
            <div key={t.id} role="status" className="card motion-dialog pointer-events-auto flex items-center gap-2 px-4 py-3 text-sm shadow-lg">
              <Icon className={`size-4 ${COLORS[t.kind]}`} aria-hidden />
              {t.message}
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast trebuie folosit în <ToastProvider>')
  return ctx
}
