import { Property } from '../models/Property.js';
import { z } from 'zod';
import { parseOrThrow } from '../validators/validate.js';

const querySchema = z.object({
  city: z.string().trim().min(1).max(80),
  transactionType: z.enum(['sale', 'rent']).default('sale'),
  currency: z.enum(['EUR', 'RON']).default('EUR'),
});
export async function marketInsights(req, res) {
  const { city, transactionType, currency } = parseOrThrow(querySchema, req.query);
  const items = await Property.aggregate([
    { $match: { status: 'published', 'address.city': city, transactionType, currency, pricePerSqm: { $gt: 0 }, 'address.neighborhood': { $nin: ['', null] } } },
    { $group: {
      _id: '$address.neighborhood', average: { $avg: '$pricePerSqm' }, count: { $sum: 1 },
      lng: { $avg: { $arrayElemAt: ['$location.coordinates', 0] } },
      lat: { $avg: { $arrayElemAt: ['$location.coordinates', 1] } },
    } },
    { $sort: { average: -1 } },
  ]);
  res.json({ success: true, data: items.map(({ _id, average, count, lng, lat }) => ({
    neighborhood: _id, average: Math.round(average), count, coordinates: [lng, lat],
  })) });
}
