import { prisma } from '@/lib/prisma';
import { checkRateLimit } from '@/lib/rate-limit';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for') ?? 'local';
  if (!checkRateLimit(`geocode:${ip}`, 3, 60000)) return NextResponse.json({ error: 'Rate limit' }, { status: 429 });

  const q = new URL(req.url).searchParams.get('q')?.trim();
  if (!q) return NextResponse.json({ error: 'q requerido' }, { status: 400 });

  const cached = await prisma.geocodeCache.findUnique({ where: { query: q } });
  if (cached && cached.expiresAt > new Date()) return NextResponse.json(cached);

  const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(q)}`;
  const res = await fetch(url, { headers: { 'User-Agent': 'CercaEventos/1.0' } });
  const data = (await res.json()) as Array<{ lat: string; lon: string; display_name: string }>;
  if (!data[0]) return NextResponse.json({ error: 'No encontrado' }, { status: 404 });

  const payload = {
    query: q,
    lat: Number(data[0].lat),
    lng: Number(data[0].lon),
    address: data[0].display_name,
    expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7),
  };

  await prisma.geocodeCache.upsert({ where: { query: q }, create: payload, update: payload });
  return NextResponse.json(payload);
}
