import { prisma } from '@/lib/prisma';
import { checkRateLimit } from '@/lib/rate-limit';
import { getBBoxFromCenter, haversineKm, sanitizeText } from '@/lib/utils';
import { eventSchema } from '@/lib/validators';
import { logInfo } from '@/lib/logger';
import { getServerSession } from 'next-auth';
import { NextRequest, NextResponse } from 'next/server';
import { authOptions } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const radius = Number(searchParams.get('radius') ?? 10);
  const centerLat = Number(searchParams.get('centerLat') ?? -39.8142);
  const centerLng = Number(searchParams.get('centerLng') ?? -73.2459);
  const status = (searchParams.get('status') ?? 'APPROVED') as 'APPROVED' | 'PENDING' | 'REJECTED';
  const q = searchParams.get('q')?.trim();
  const categories = searchParams.getAll('categories');

  const bbox = searchParams.get('minLat')
    ? {
        minLat: Number(searchParams.get('minLat')),
        minLng: Number(searchParams.get('minLng')),
        maxLat: Number(searchParams.get('maxLat')),
        maxLng: Number(searchParams.get('maxLng')),
      }
    : getBBoxFromCenter(centerLat, centerLng, radius);

  const items = await prisma.event.findMany({
    where: {
      status,
      lat: { gte: bbox.minLat, lte: bbox.maxLat },
      lng: { gte: bbox.minLng, lte: bbox.maxLng },
      ...(categories.length ? { category: { in: categories } } : {}),
      ...(q
        ? {
            OR: [
              { title: { contains: q, mode: 'insensitive' } },
              { description: { contains: q, mode: 'insensitive' } },
              { organizerName: { contains: q, mode: 'insensitive' } },
            ],
          }
        : {}),
    },
    take: 30,
    orderBy: { createdAt: 'desc' },
  });

  logInfo('events.fetch', { count: items.length, status });

  const enriched = items
    .map((e) => ({ ...e, distanceKm: haversineKm(centerLat, centerLng, e.lat, e.lng) }))
    .sort((a, b) => a.distanceKm - b.distanceKm);

  return NextResponse.json({ items: enriched });
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for') ?? 'local';
  if (!checkRateLimit(`events:${ip}`, 5, 60000)) return NextResponse.json({ error: 'Rate limit' }, { status: 429 });

  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const parsed = eventSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const data = parsed.data;
  const event = await prisma.event.create({
    data: {
      ...data,
      title: sanitizeText(data.title, 120),
      description: sanitizeText(data.description, 3000),
      address: sanitizeText(data.address, 200),
      organizerName: sanitizeText(data.organizerName, 120),
      organizerContact: data.organizerContact ? sanitizeText(data.organizerContact, 120) : null,
      startAt: new Date(data.startAt),
      endAt: new Date(data.endAt),
      createdById: session.user.id,
      status: 'PENDING',
    },
  });

  logInfo('events.create', { eventId: event.id, userId: session.user.id });
  return NextResponse.json(event, { status: 201 });
}
