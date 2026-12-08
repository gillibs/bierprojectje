import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // Create default drinks
  const drinks = [
    { name: 'Pint', emoji: '🍺', points: 1, order: 1 },
    { name: 'Strong Beer', emoji: '🍻', points: 3, order: 2 },
    { name: 'Funnel', emoji: '🕳️', points: 5, order: 3 },
    { name: 'Shoey', emoji: '👟', points: 7, order: 4 },
  ];

  for (const drink of drinks) {
    await prisma.drink.upsert({
      where: { name: drink.name },
      update: {},
      create: drink,
    });
  }

  // Get all drinks to create badges
  const allDrinks = await prisma.drink.findMany();

  // Create drink-specific badges (10 badges per drink: 50, 100, 150, ..., 500)
  const badgeLevels = [50, 100, 150, 200, 250, 300, 350, 400, 450, 500];
  const badgeTitles = [
    'Apprentice', 'Journeyman', 'Expert', 'Master', 'Grandmaster',
    'Legend', 'Myth', 'Deity', 'Immortal', 'God'
  ];

  for (const drink of allDrinks) {
    for (let i = 0; i < badgeLevels.length; i++) {
      const threshold = badgeLevels[i];
      const title = badgeTitles[i];

      await prisma.badge.upsert({
        where: {
          drinkId_threshold: {
            drinkId: drink.id,
            threshold: threshold,
          },
        },
        update: {},
        create: {
          name: `${drink.name} ${title}`,
          description: `${threshold} ${drink.name.toLowerCase()}s drunk`,
          icon: drink.emoji,
          drinkId: drink.id,
          threshold: threshold,
        },
      });
    }
  }

  // Admin account: username + password come from .env (ADMIN_USERNAME / ADMIN_PASSWORD),
  // so the password never ends up in the code or on GitHub.
  const adminUsername = process.env.ADMIN_USERNAME?.trim();
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (adminUsername && adminPassword) {
    // Old default account "admin" -> rename it so its history is kept
    const oldAdmin = await prisma.user.findUnique({ where: { username: 'admin' } });
    const target = await prisma.user.findUnique({ where: { username: adminUsername } });
    if (oldAdmin && !target && adminUsername !== 'admin') {
      await prisma.user.update({ where: { id: oldAdmin.id }, data: { username: adminUsername } });
      console.log(`Renamed "admin" to "${adminUsername}"`);
    }

    const passwordHash = await bcrypt.hash(adminPassword, 10);
    const admin = await prisma.user.upsert({
      where: { username: adminUsername },
      update: { passwordHash, role: 'ADMIN' },
      create: { username: adminUsername, passwordHash, role: 'ADMIN' },
    });
    await prisma.userStats.upsert({
      where: { userId: admin.id },
      update: {},
      create: { userId: admin.id },
    });
    console.log(`Admin account ready: ${adminUsername}`);
  } else {
    console.log('ADMIN_USERNAME / ADMIN_PASSWORD not set in .env, skipping admin account');
  }

  console.log('Seed data created');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });