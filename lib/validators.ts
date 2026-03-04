import { z } from 'zod';

export const eventSchema = z.object({
  title: z.string().min(5).max(120),
  description: z.string().min(20).max(3000),
  category: z.string().min(2).max(40),
  startAt: z.string().datetime(),
  endAt: z.string().datetime(),
  priceType: z.enum(['FREE', 'PAID']),
  priceAmount: z.number().nonnegative().optional().nullable(),
  currency: z.string().default('CLP'),
  address: z.string().min(5).max(200),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  organizerName: z.string().min(3).max(120),
  organizerContact: z.string().max(120).optional().nullable(),
});

export const reviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().min(5).max(500),
});

export const reportSchema = z.object({
  reason: z.enum(['spam', 'incorrecto', 'ofensivo', 'duplicado']),
  details: z.string().max(500).optional(),
});
