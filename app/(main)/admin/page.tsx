import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';

export default async function AdminPage() {
  const session = await getServerSession(authOptions);
  if (session?.user.role !== 'ADMIN') return <p>No autorizado.</p>;

  const [pending, reports] = await Promise.all([
    prisma.event.findMany({ where: { status: 'PENDING' }, orderBy: { createdAt: 'asc' } }),
    prisma.report.findMany({ include: { event: true }, orderBy: { createdAt: 'desc' }, take: 25 }),
  ]);

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Moderación</h1>
      <section className="space-y-2">
        <h2 className="font-medium">Pendientes</h2>
        {pending.map((event) => (
          <div key={event.id} className="rounded border bg-white p-2">
            <p>{event.title}</p>
          </div>
        ))}
      </section>
      <section>
        <h2 className="font-medium">Reportes</h2>
        {reports.map((r) => (
          <p key={r.id}>{r.reason} · {r.event.title}</p>
        ))}
      </section>
    </div>
  );
}
