import { z } from 'zod';
import { PROPERTY_TYPES, TRANSACTION_TYPES } from '../models/Property.js';
import { SORT_OPTIONS } from '../utils/propertyQuery.js';
import { blankToUndefined, objectId, optionalNumber, optionalString } from './common.validators.js';

const nonNegative = z.coerce.number({ message: 'Valoare numerică invalidă' }).min(0, 'Valoarea nu poate fi negativă');
const year = z.coerce.number().int().min(1800).max(2100);

/** Filtrele de căutare (refolosite și la căutările salvate). */
export const propertyFiltersShape = {
  transactionType: z.preprocess(blankToUndefined, z.enum(TRANSACTION_TYPES).optional()),
  propertyType: z.preprocess(blankToUndefined, z.enum(PROPERTY_TYPES).optional()),
  city: optionalString(80),
  neighborhood: optionalString(80),
  q: optionalString(100),
  minPrice: optionalNumber(nonNegative),
  maxPrice: optionalNumber(nonNegative),
  minRooms: optionalNumber(z.coerce.number().int().min(1, 'Minimum 1 cameră')),
  maxRooms: optionalNumber(z.coerce.number().int().min(1, 'Minimum 1 cameră')),
  minArea: optionalNumber(nonNegative),
  maxArea: optionalNumber(nonNegative),
  minYear: optionalNumber(year),
  maxYear: optionalNumber(year),
  sort: z.preprocess(blankToUndefined, z.enum(Object.keys(SORT_OPTIONS)).optional()),
};

/** Verifică intervalele min ≤ max. */
const checkRanges = (data, ctx) => {
  for (const key of ['Price', 'Rooms', 'Area', 'Year']) {
    const min = data[`min${key}`];
    const max = data[`max${key}`];
    if (min !== undefined && max !== undefined && min > max) {
      ctx.addIssue({ code: 'custom', path: [`min${key}`], message: `min${key} nu poate fi mai mare decât max${key}` });
    }
  }
};

export const propertyFiltersSchema = z.object(propertyFiltersShape).superRefine(checkRanges);

export const listPropertiesQuery = z
  .object({
    ...propertyFiltersShape,
    west: optionalNumber(z.coerce.number().min(-180).max(180)),
    east: optionalNumber(z.coerce.number().min(-180).max(180)),
    south: optionalNumber(z.coerce.number().min(-90).max(90)),
    north: optionalNumber(z.coerce.number().min(-90).max(90)),
    featured: z.preprocess(
      (v) => (v === 'true' ? true : v === 'false' ? false : undefined),
      z.boolean().optional(),
    ),
    page: z.preprocess(blankToUndefined, z.coerce.number().int().min(1).default(1)),
    limit: z.preprocess(blankToUndefined, z.coerce.number().int().min(1).max(50).default(12)),
  })
  .superRefine(checkRanges)
  .superRefine((q, ctx) => {
    const values = [q.west, q.east, q.south, q.north];
    if (values.every((v) => v === undefined)) return;
    if (values.some((v) => v === undefined) || q.west >= q.east || q.south >= q.north) {
      ctx.addIssue({ code: 'custom', message: 'Limitele hărții sunt invalide.' });
    }
  });

export const compareQuery = z.object({
  ids: z
    .string({ message: 'Parametrul ids este obligatoriu' })
    .transform((s) => [...new Set(s.split(',').map((x) => x.trim()).filter(Boolean))])
    .pipe(z.array(objectId).min(1, 'Selectați cel puțin o proprietate').max(3, 'Se pot compara maximum 3 proprietăți')),
});
