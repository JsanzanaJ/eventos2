import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export default async function ProfilePage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return <p>Inicia sesión para ver tu perfil.</p>;

  const [events, favorites] = await Promise.all([
    prisma.event.findMany({ where: { createdById: session.user.id }, orderBy: { createdAt: 'desc' } }),
    prisma.favorite.findMany({ where: { userId: session.user.id }, include: { event: true } }),
  ]);

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Mi perfil</h1>
      <section>
        <h2 className="font-medium">Mis eventos</h2>
        {events.map((event) => (
          <p key={event.id}>{event.title} · {event.status}</p>
        ))}
      </section>
      <section>
        <h2 className="font-medium">Favoritos</h2>
        {favorites.map((f) => (
          <p key={f.eventId}>{f.event.title}</p>
        ))}
      </section>
    </div>
  );
}
