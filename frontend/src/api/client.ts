/**
 * Punte către clientul Axios comun al echipei (services/api.ts): aceeași instanță,
 * același token JWT și aceeași interpretare a erorilor API.
 */
import { api, parseApiError } from '../services/api'

export { api }

/** Mesajul de eroare lizibil din răspunsul API-ului. */
export const getErrorMessage = (error: unknown, fallback = 'A apărut o eroare. Încearcă din nou.') =>
  parseApiError(error, fallback).message

/** Erorile de validare pe câmpuri ({ field: message }). */
export const getFieldErrors = (error: unknown): Record<string, string> =>
  Object.fromEntries(
    Object.entries(parseApiError(error, '').fieldErrors).filter((entry): entry is [string, string] => Boolean(entry[1])),
  )
