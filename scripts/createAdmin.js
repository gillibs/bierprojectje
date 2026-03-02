const { PrismaClient } = require('@prisma/client');
const jwt = require('jsonwebtoken');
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
  const JWT_SECRET = process.env.JWT_SECRET;
  if (!JWT_SECRET) {
    console.error('JWT_SECRET not set in .env or environment');
    process.exit(1);
  }

  const prisma = new PrismaClient();

  const username = 'dev-admin';
  const password = 'password';

  let user = await prisma.user.findUnique({ where: { username } });
  if (!user) {
    const passwordHash = await bcrypt.hash(password, 10);
    user = await prisma.user.create({
      data: { username, passwordHash, role: 'ADMIN' }
    });
    await prisma.userStats.create({ data: { userId: user.id } });
    console.log('Created admin user:', user.id);
  } else {
    if (user.role !== 'ADMIN') {
      user = await prisma.user.update({ where: { id: user.id }, data: { role: 'ADMIN' } });
      console.log('Promoted user to admin:', user.id);
    } else {
      console.log('Admin user exists:', user.id);
    }
  }

  const payload = { userId: user.id, username: user.username, role: 'ADMIN' };
  const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
  console.log('\nUse this cookie header for requests:');
  console.log(`Cookie: bierlegends_token=${token}`);

  await prisma.$disconnect();
}

main().catch(e => { console.error(e); process.exit(1); });
