/**
 * Hook generic pentru încărcarea datelor: stări explicite loading / error / data,
 * anularea cererii la demontare sau la schimbarea dependențelor (AbortController) și reîncercare.
 *
 * Starea de încărcare este derivată (cheia cererii curente diferă de cea a ultimului răspuns),
 * deci efectul nu setează state sincron.
 */
import { useCallback, useEffect, useState } from 'react'
import { getErrorMessage } from '../api/client'

export interface AsyncState<T> {
  data: T | undefined
  loading: boolean
  error: string | null
  reload: () => void
  setData: React.Dispatch<React.SetStateAction<T | undefined>>
}

interface Snapshot<T> {
  key: string | null
  data: T | undefined
  error: string | null
}

const isCanceled = (err: unknown) => (err as { name?: string } | null)?.name === 'CanceledError'

/** @param deps valori primitive (id-uri, șiruri de query) de care depinde cererea */
export function useAsync<T>(fn: (signal: AbortSignal) => Promise<T>, deps: React.DependencyList): AsyncState<T> {
  const [attempt, setAttempt] = useState(0)
  const [snapshot, setSnapshot] = useState<Snapshot<T>>({ key: null, data: undefined, error: null })
  const key = JSON.stringify([...deps, attempt])

  useEffect(() => {
    const controller = new AbortController()
    fn(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setSnapshot({ key, data, error: null })
      })
      .catch((err: unknown) => {
        if (!controller.signal.aborted && !isCanceled(err)) {
          setSnapshot((prev) => ({ key, data: prev.data, error: getErrorMessage(err) }))
        }
      })
    return () => controller.abort()
    // fn se schimbă la fiecare randare; cererea depinde doar de `key`
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  const reload = useCallback(() => setAttempt((a) => a + 1), [])
  const setData = useCallback<React.Dispatch<React.SetStateAction<T | undefined>>>(
    (update) =>
      setSnapshot((prev) => ({
        ...prev,
        data: typeof update === 'function' ? (update as (p: T | undefined) => T | undefined)(prev.data) : update,
      })),
    [],
  )

  const loading = snapshot.key !== key
  return { data: snapshot.data, loading, error: loading ? null : snapshot.error, reload, setData }
}
