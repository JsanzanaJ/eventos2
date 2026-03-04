import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await params;

  const existing = await prisma.favorite.findUnique({ where: { userId_eventId: { userId: session.user.id, eventId: id } } });
  if (existing) {
    await prisma.favorite.delete({ where: { userId_eventId: { userId: session.user.id, eventId: id } } });
    return NextResponse.json({ favorite: false });
  }
  await prisma.favorite.create({ data: { userId: session.user.id, eventId: id } });
  return NextResponse.json({ favorite: true });
}
