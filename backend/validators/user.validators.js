import { z } from 'zod';
import { objectId } from './common.validators.js';
import { propertyFiltersSchema } from './property.validators.js';

export const favoriteBody = z.object({ propertyId: objectId });
export const favoriteParams = z.object({ propertyId: objectId });

export const savedSearchBody = z.object({
  name: z.string().trim().min(2, 'Numele trebuie să aibă minimum 2 caractere').max(80),
  filters: propertyFiltersSchema.default({}),
  alertsEnabled: z.boolean().default(true),
});

export const savedSearchPatch = z
  .object({
    name: z.string().trim().min(2).max(80).optional(),
    filters: propertyFiltersSchema.optional(),
    alertsEnabled: z.boolean().optional(),
  })
  .refine((d) => Object.keys(d).length > 0, { message: 'Nu există câmpuri de actualizat' });

const email = z.string().trim().toLowerCase().email('Adresă de e-mail invalidă');
const phone = z
  .string()
  .trim()
  .regex(/^[+0-9 ()-]{7,20}$/, 'Număr de telefon invalid')
  .optional()
  .or(z.literal('').transform(() => undefined));

export const contactRequestBody = z.object({
  name: z.string().trim().min(2, 'Numele este obligatoriu').max(80),
  email,
  phone,
  message: z.string().trim().min(10, 'Mesajul trebuie să aibă minimum 10 caractere').max(2000),
});

export const contactMessageBody = z.object({
  name: z.string().trim().min(2, 'Numele este obligatoriu').max(80),
  email,
  subject: z.string().trim().min(3, 'Subiectul este obligatoriu').max(120),
  message: z.string().trim().min(10, 'Mesajul trebuie să aibă minimum 10 caractere').max(4000),
});

export const contactStatusBody = z.object({ status: z.enum(['new', 'read', 'answered']) });
