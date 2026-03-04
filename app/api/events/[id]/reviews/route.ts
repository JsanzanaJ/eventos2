import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { checkRateLimit } from '@/lib/rate-limit';
import { sanitizeText } from '@/lib/utils';
import { reviewSchema } from '@/lib/validators';
import { getServerSession } from 'next-auth';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const ip = req.headers.get('x-forwarded-for') ?? 'local';
  if (!checkRateLimit(`reviews:${ip}`, 10, 60000)) return NextResponse.json({ error: 'Rate limit' }, { status: 429 });

  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await params;
  const parsed = reviewSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const review = await prisma.review.upsert({
    where: { eventId_userId: { eventId: id, userId: session.user.id } },
    create: { eventId: id, userId: session.user.id, rating: parsed.data.rating, comment: sanitizeText(parsed.data.comment, 500) },
    update: { rating: parsed.data.rating, comment: sanitizeText(parsed.data.comment, 500) },
  });

  return NextResponse.json(review);
}
