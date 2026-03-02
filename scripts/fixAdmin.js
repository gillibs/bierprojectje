const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');

function loadEnv() {
  const envPaths = ['.env.local', '.env'];
  for (const p of envPaths) {
    const full = path.join(process.cwd(), p);
    if (fs.existsSync(full)) {
      const content = fs.readFileSync(full, 'utf8');
      content.split(/\r?\n/).forEach(line => {
        const m = line.match(/^([^=]+)=(.*)$/);
        if (m) {
          const key = m[1].trim();
          let val = m[2].trim();
          if (val.startsWith('"') && val.endsWith('"')) val = val.slice(1,-1);
          if (!process.env[key]) process.env[key] = val;
        }
      });
    }
  }
}

async function main() {
  loadEnv();
  const prisma = new PrismaClient();
  const targetName = 'skinny gilly';
  // Find users with ADMIN role
  const admins = await prisma.user.findMany({ where: { role: 'ADMIN' } });
  console.log('Found admin users:', admins.map(u => ({ id: u.id, username: u.username })));

  // If a user with username targetName exists, make them the sole admin
  let target = await prisma.user.findUnique({ where: { username: targetName } });

  if (!target) {
    // Reuse first existing admin if present, otherwise create new user
    if (admins.length > 0) {
      target = admins[0];
      await prisma.user.update({ where: { id: target.id }, data: { username: targetName, role: 'ADMIN' } });
      console.log('Renamed existing admin to', targetName, 'id:', target.id);
    } else {
      const passwordHash = await bcrypt.hash('password', 10);
      target = await prisma.user.create({ data: { username: targetName, passwordHash, role: 'ADMIN' } });
      await prisma.userStats.create({ data: { userId: target.id } });
      console.log('Created admin user', targetName, 'id:', target.id);
    }
  } else {
    // Ensure target is admin
    if (target.role !== 'ADMIN') {
      await prisma.user.update({ where: { id: target.id }, data: { role: 'ADMIN' } });
      console.log('Promoted existing user to admin:', targetName);
    } else {
      console.log('Target already admin:', targetName);
    }
  }

  // Demote other admins (except the target)
  const others = await prisma.user.findMany({ where: { role: 'ADMIN', NOT: { id: target.id } } });
  for (const o of others) {
    await prisma.user.update({ where: { id: o.id }, data: { role: 'USER' } });
    console.log('Demoted user', o.username, 'to USER');
  }

  // Ensure userStats exists for target
  const stats = await prisma.userStats.findUnique({ where: { userId: target.id } });
  if (!stats) {
    await prisma.userStats.create({ data: { userId: target.id } });
    console.log('Created UserStats for', targetName);
  }

  await prisma.$disconnect();
}

main().catch(e => { console.error(e); process.exit(1); });
