import { PrismaClient, EventStatus, PriceType, Role } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const categories = ['Música', 'Gastronomía', 'Deportes', 'Arte', 'Familia'];

async function main() {
  await prisma.favorite.deleteMany();
  await prisma.review.deleteMany();
  await prisma.report.deleteMany();
  await prisma.event.deleteMany();
  await prisma.user.deleteMany();

  const adminPass = await bcrypt.hash('Admin123!', 10);
  const userPass = await bcrypt.hash('User123!', 10);

  const admin = await prisma.user.create({
    data: { name: 'Admin', email: 'admin@local.test', passwordHash: adminPass, role: Role.ADMIN },
  });

  const users = await Promise.all([
    prisma.user.create({ data: { name: 'Ana', email: 'ana@local.test', passwordHash: userPass } }),
    prisma.user.create({ data: { name: 'Tomás', email: 'tomas@local.test', passwordHash: userPass } }),
  ]);

  const baseLat = -39.8142;
  const baseLng = -73.2459;
  const now = new Date();

  for (let i = 0; i < 25; i++) {
    const dayOffset = i % 30;
    const startAt = new Date(now.getTime() + dayOffset * 86400000 + (18 + (i % 4)) * 3600000);
    const endAt = new Date(startAt.getTime() + 2 * 3600000);

    await prisma.event.create({
      data: {
        title: `Evento Valdivia #${i + 1}`,
        description: `Panorama imperdible en Valdivia para la categoría ${categories[i % categories.length]}.`,
        category: categories[i % categories.length],
        startAt,
        endAt,
        priceType: i % 3 === 0 ? PriceType.FREE : PriceType.PAID,
        priceAmount: i % 3 === 0 ? null : 5000 + i * 1000,
        address: `Dirección ${i + 1}, Valdivia`,
        lat: baseLat + (Math.random() - 0.5) * 0.2,
        lng: baseLng + (Math.random() - 0.5) * 0.2,
        organizerName: `Organizador ${i + 1}`,
        organizerContact: i % 2 === 0 ? `+56 9 1234 56${String(i).padStart(2, '0')}` : null,
        status: i % 7 === 0 ? EventStatus.PENDING : EventStatus.APPROVED,
        createdById: i % 5 === 0 ? admin.id : users[i % users.length].id,
      },
    });
  }
}

main().finally(async () => prisma.$disconnect());
