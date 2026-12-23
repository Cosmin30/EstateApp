/**
 * Clopoțelul de notificări (provocare: notificare la scăderea prețului).
 * Interoghează periodic API-ul cât timp utilizatorul este autentificat.
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bell, TrendingDown } from 'lucide-react'
import { fetchNotifications, markAllNotificationsRead, markNotificationRead } from '../../api/user'
import type { AppNotification } from '../../types/property'
import { formatDate } from '../../utils/format'

const POLL_MS = 60_000

export function NotificationBell() {
  const [open, setOpen] = useState(false)
  const [items, setItems] = useState<AppNotification[]>([])
  const [unread, setUnread] = useState(0)
  const ref = useRef<HTMLDivElement>(null)

  const load = useCallback(() => {
    fetchNotifications()
      .then((r) => {
        setItems(r.data)
        setUnread(r.unread)
      })
      .catch(() => undefined)
  }, [])

  useEffect(() => {
    load()
    const timer = setInterval(load, POLL_MS)
    return () => clearInterval(timer)
  }, [load])

  useEffect(() => {
    if (!open) return
    const onClick = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const markRead = (n: AppNotification) => {
    if (n.read) return
    setItems((list) => list.map((x) => (x._id === n._id ? { ...x, read: true } : x)))
    setUnread((u) => Math.max(0, u - 1))
    markNotificationRead(n._id).catch(load)
  }

  const markAll = () => {
    setItems((list) => list.map((x) => ({ ...x, read: true })))
    setUnread(0)
    markAllNotificationsRead().catch(load)
  }

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="relative rounded-control p-2 text-heading hover:bg-accent"
        aria-label={unread ? `Notificări (${unread} necitite)` : 'Notificări'}
        aria-expanded={open}
      >
        <Bell className="size-5" />
        {unread > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex min-w-5 items-center justify-center rounded-full bg-danger px-1 text-[11px] font-semibold text-white">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>
      {open && (
        <div className="card motion-menu absolute right-0 z-[1100] mt-2 w-[min(22rem,calc(100vw-2rem))] overflow-hidden shadow-xl">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <p className="font-semibold">Notificări</p>
            {unread > 0 && (
              <button onClick={markAll} className="text-sm text-primary hover:underline">
                Marchează toate ca citite
              </button>
            )}
          </div>
          {items.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-muted">
              Nicio notificare. Vă anunțăm aici când scade prețul unei proprietăți urmărite.
            </p>
          ) : (
            <ul className="max-h-96 divide-y divide-line overflow-y-auto">
              {items.map((n) => (
                <li key={n._id}>
                  <Link
                    to={n.property ? `/properties/${n.property._id}` : '#'}
                    onClick={() => {
                      markRead(n)
                      setOpen(false)
                    }}
                    className={`flex gap-3 px-4 py-3 hover:bg-background ${n.read ? '' : 'bg-accent/40'}`}
                  >
                    <TrendingDown className="mt-0.5 size-5 shrink-0 text-success" aria-hidden />
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold">{n.title}</span>
                      <span className="block text-sm text-muted">{n.message}</span>
                      <span className="mt-1 block text-xs text-muted">
                        {formatDate(n.createdAt)} · {n.data?.reason === 'saved_search' ? 'din căutările salvate' : 'din favorite'}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
