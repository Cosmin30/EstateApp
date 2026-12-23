import { z } from 'zod';
import mongoose from 'mongoose';

/** Transformă șirurile goale / null în undefined (parametri de query lăsați necompletați). */
export const blankToUndefined = (v) => (v === '' || v === null ? undefined : v);

export const optionalNumber = (schema = z.coerce.number()) => z.preprocess(blankToUndefined, schema.optional());

export const optionalString = (max = 100) => z.preprocess(blankToUndefined, z.string().trim().max(max).optional());

export const objectId = z
  .string()
  .refine((v) => mongoose.isValidObjectId(v), { message: 'Identificator invalid' });

export const idParams = z.object({ id: objectId });
