import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { checkRateLimit } from '@/lib/rate-limit';
import { sanitizeText } from '@/lib/utils';
import { reportSchema } from '@/lib/validators';
import { getServerSession } from 'next-auth';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const ip = req.headers.get('x-forwarded-for') ?? 'local';
  if (!checkRateLimit(`report:${ip}`, 10, 60000)) return NextResponse.json({ error: 'Rate limit' }, { status: 429 });

  const session = await getServerSession(authOptions);
  const { id } = await params;
  const parsed = reportSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const report = await prisma.report.create({
    data: {
      eventId: id,
      userId: session?.user?.id,
      reason: parsed.data.reason,
      details: parsed.data.details ? sanitizeText(parsed.data.details, 500) : null,
    },
  });

  return NextResponse.json(report, { status: 201 });
}
