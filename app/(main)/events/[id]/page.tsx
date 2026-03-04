import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const event = await prisma.event.findUnique({ where: { id } });
  return { title: event?.title ?? 'Evento', description: event?.description.slice(0, 160) ?? 'Detalle del evento' };
}

export default async function EventDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const event = await prisma.event.findUnique({ where: { id }, include: { reviews: true } });
  if (!event) return notFound();
  return (
    <article className="space-y-4">
      <h1 className="text-2xl font-bold">{event.title}</h1>
      <p>{event.description}</p>
      <p className="text-sm">{event.address}</p>
      <a className="text-blue-600 underline" href={`https://www.google.com/maps?q=${event.lat},${event.lng}`} target="_blank">
        Cómo llegar
      </a>
      <section>
        <h2 className="font-semibold">Opiniones</h2>
        {event.reviews.map((r) => (
          <p key={r.id} className="text-sm">
            {r.rating}/5 - {r.comment}
          </p>
        ))}
      </section>
    </article>
  );
}
