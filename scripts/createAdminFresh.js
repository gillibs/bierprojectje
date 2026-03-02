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
  
  try {
    // Delete skinny gilly if exists to reset password
    await prisma.user.deleteMany({ where: { username: 'skinny gilly' } });
    
    // Create fresh admin
    const passwordHash = await bcrypt.hash('password', 10);
    const user = await prisma.user.create({
      data: { 
        username: 'skinny gilly', 
        passwordHash, 
        role: 'ADMIN' 
      }
    });
    
    // Create stats
    await prisma.userStats.create({ data: { userId: user.id } });
    
    console.log('✓ Admin created successfully!');
    console.log('Username: skinny gilly');
    console.log('Password: password');
    
  } finally {
    await prisma.$disconnect();
  }
}

main().catch(e => { console.error('Error:', e.message); process.exit(1); });
