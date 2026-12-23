import { z } from 'zod';
import { PROPERTY_TYPES, TRANSACTION_TYPES, PROPERTY_STATUSES } from '../models/Property.js';

const positive = z.number().finite().positive();
export const agentPropertyBody = z.object({
  title: z.string().trim().min(3).max(140),
  description: z.string().trim().max(5000).default(''),
  transactionType: z.enum(TRANSACTION_TYPES),
  propertyType: z.enum(PROPERTY_TYPES),
  price: positive,
  currency: z.enum(['EUR', 'RON']).default('EUR'),
  rooms: z.number().int().min(1),
  bathrooms: z.number().int().min(0).default(1),
  area: positive,
  yearBuilt: z.number().int().min(1800).max(2100).optional(),
  floor: z.number().int().optional(),
  totalFloors: z.number().int().min(0).optional(),
  address: z.object({ city: z.string().trim().min(1).max(80), neighborhood: z.string().trim().max(80).default(''), street: z.string().trim().max(160).default('') }),
  location: z.object({ type: z.literal('Point'), coordinates: z.tuple([z.number().min(-180).max(180), z.number().min(-90).max(90)]) }),
  images: z.array(z.object({ url: z.string().min(1), publicId: z.string().optional(), alt: z.string().optional() })).max(10).default([]),
  features: z.array(z.string().trim().min(1).max(80)).max(30).default([]),
  status: z.enum(PROPERTY_STATUSES).default('draft'),
});
export const agentPropertyUpdate = agentPropertyBody.partial().extend({
  yearBuilt: z.number().int().min(1800).max(2100).nullable().optional(),
  floor: z.number().int().nullable().optional(),
  totalFloors: z.number().int().min(0).nullable().optional(),
});
