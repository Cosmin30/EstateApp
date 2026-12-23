import { AppError } from '../utils/AppError.js';

/**
 * Validează o valoare cu o schemă zod și aruncă AppError 400 în formatul comun
 * { success:false, message, errors:[{ field, message }] }.
 */
export function parseOrThrow(schema, value, message = 'Datele trimise nu sunt valide.') {
  const result = schema.safeParse(value ?? {});
  if (!result.success) {
    const errors = result.error.issues.map((issue) => ({
      field: issue.path.join('.') || 'request',
      message: issue.message,
    }));
    throw new AppError(400, errors.length === 1 ? errors[0].message : message, errors);
  }
  return result.data;
}
