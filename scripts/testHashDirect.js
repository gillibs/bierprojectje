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
  const prisma = new PrismaClient({ log: [] }); // Disable all logging
  const log = [];
  
  try {
    log.push('=== PASSWORD HASH TEST ===');
    log.push(`Time: ${new Date().toISOString()}`);
    log.push('');
    
    // Delete existing user
    log.push('Deleting existing "test admin" user...');
    await prisma.user.deleteMany({ where: { username: 'test admin' } });
    log.push('Deleted.');
    log.push('');
    
    // Create with test password
    const testPassword = 'testpass123';
    log.push(`Creating user with password: "${testPassword}"`);
    
    const hash = await bcrypt.hash(testPassword, 10);
    log.push(`Generated hash: ${hash}`);
    log.push('');
    
    const user = await prisma.user.create({
      data: {
        username: 'test admin',
        passwordHash: hash,
        role: 'ADMIN'
      }
    });
    log.push(`User created with ID: ${user.id}`);
    log.push('');
    
    // Immediately query it back
    log.push('Querying user back from database...');
    const dbUser = await prisma.user.findUnique({
      where: { username: 'test admin' }
    });
    
    if (!dbUser) {
      log.push('ERROR: User not found after creation!');
    } else {
      log.push(`User found:`);
      log.push(`  ID: ${dbUser.id}`);
      log.push(`  Username: ${dbUser.username}`);
      log.push(`  Role: ${dbUser.role}`);
      log.push(`  Stored hash: ${dbUser.passwordHash}`);
      log.push(`  Hash matches original: ${dbUser.passwordHash === hash}`);
      log.push('');
      
      // Test password match
      log.push('Testing bcrypt.compare()...');
      const match1 = await bcrypt.compare(testPassword, dbUser.passwordHash);
      log.push(`  bcrypt.compare('${testPassword}', storedHash): ${match1}`);
      
      const match2 = await bcrypt.compare('wrongpassword', dbUser.passwordHash);
      log.push(`  bcrypt.compare('wrongpassword', storedHash): ${match2}`);
    }
    
  } catch (err) {
    log.push(`ERROR: ${err.message}`);
    log.push(err.stack);
  } finally {
    await prisma.$disconnect();
    
    // Write to file
    const output = log.join('\n');
    fs.writeFileSync('test-result.txt', output);
    console.log(output);
  }
}

main();
