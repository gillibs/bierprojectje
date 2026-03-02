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
    console.log('\n📋 Diagnostic Report\n');
    
    // Get the user
    const user = await prisma.user.findUnique({
      where: { username: 'skinny gilly' }
    });
    
    if (!user) {
      console.log('❌ User "skinny gilly" not found in database!');
      return;
    }
    
    console.log('✓ User found:');
    console.log(`  - ID: ${user.id}`);
    console.log(`  - Username: ${user.username}`);
    console.log(`  - Role: ${user.role}`);
    console.log(`  - Password Hash: ${user.passwordHash}`);
    console.log(`  - Hash Length: ${user.passwordHash.length}`);
    
    console.log('\n🔐 Testing bcrypt.compare():\n');
    
    // Test the password
    const plainPassword = 'password';
    const isValid = await bcrypt.compare(plainPassword, user.passwordHash);
    
    console.log(`Testing: bcrypt.compare('${plainPassword}', hash)`);
    console.log(`Result: ${isValid ? '✓ VALID' : '❌ INVALID'}`);
    
    // Also test hashing a fresh password and comparing
    console.log('\n🏗️ Testing fresh hash creation:\n');
    const freshHash = await bcrypt.hash('password', 10);
    console.log(`Fresh hash: ${freshHash}`);
    console.log(`Fresh hash length: ${freshHash.length}`);
    
    const freshCompare = await bcrypt.compare('password', freshHash);
    console.log(`Fresh compare result: ${freshCompare ? '✓ VALID' : '❌ INVALID'}`);
    
    // Compare the two hashes
    console.log('\n🔍 Hash comparison:\n');
    console.log(`Stored hash matches fresh hash: ${user.passwordHash === freshHash ? 'NO (different hashes)' : 'YES (same hashes)'}`);
    console.log(`Stored hash format valid: ${user.passwordHash.startsWith('$2a$') || user.passwordHash.startsWith('$2b$') || user.passwordHash.startsWith('$2y$') ? '✓ YES' : '❌ NO'}`);
    
  } finally {
    await prisma.$disconnect();
  }
}

main().catch(console.error);
