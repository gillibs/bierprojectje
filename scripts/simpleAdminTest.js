const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');

// Load environment variables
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
  console.log('=== ADMIN USER CREATION AND LOGIN TEST ===\n');
  
  loadEnv();
  const prisma = new PrismaClient({ log: [] });
  
  try {
    // Step 1: Delete any existing admin user
    console.log('Step 1: Deleting existing "admin" user...');
    const deleted = await prisma.user.deleteMany({ where: { username: 'admin' } });
    console.log(`  Deleted ${deleted.count} user(s)\n`);
    
    // Step 2: Create fresh admin with known password
    const PASSWORD = 'admin123';
    console.log(`Step 2: Creating new "admin" user with password: "${PASSWORD}"`);
    const passwordHash = await bcrypt.hash(PASSWORD, 10);
    console.log(`  Generated bcrypt hash: ${passwordHash}`);
    console.log(`  Hash length: ${passwordHash.length}`);
    console.log(`  Hash starts with $2a: ${passwordHash.startsWith('$2a')}\n`);
    
    const user = await prisma.user.create({
      data: {
        username: 'admin',
        passwordHash: passwordHash,
        role: 'ADMIN'
      }
    });
    console.log(`  User created successfully`);
    console.log(`  User ID: ${user.id}`);
    console.log(`  User role: ${user.role}\n`);
    
    // Step 3: Query it back and verify
    console.log('Step 3: Querying user back from database...');
    const dbUser = await prisma.user.findUnique({
      where: { username: 'admin' }
    });
    
    if (!dbUser) {
      console.log('  ERROR: User not found!\n');
      return;
    }
    
    console.log(`  User found: ${dbUser.username}`);
    console.log(`  Stored hash: ${dbUser.passwordHash}`);
    console.log(`  Hashes match: ${dbUser.passwordHash === passwordHash}\n`);
    
    // Step 4: Test bcrypt.compare with the stored hash
    console.log('Step 4: Testing bcrypt.compare()...');
    console.log(`  Input password: "${PASSWORD}"`);
    console.log(`  Stored hash: ${dbUser.passwordHash}`);
    
    const isValidCorrect = await bcrypt.compare(PASSWORD, dbUser.passwordHash);
    console.log(`  bcrypt.compare result: ${isValidCorrect}`);
    
    const isValidWrong = await bcrypt.compare('wrongpass', dbUser.passwordHash);
    console.log(`  bcrypt.compare with wrong password: ${isValidWrong}\n`);
    
    // Step 5: Simulate what the login endpoint does
    console.log('Step 5: Simulating login endpoint logic...');
    const loginPassword = PASSWORD;
console.log(`  Looking up user: "admin"`);
    const loginUser = await prisma.user.findUnique({
      where: { username: 'admin' }
    });
    
    if (!loginUser) {
      console.log('  User not found - would return 401');
      return;
    }
    
    console.log(`  User found with password hash: ${loginUser.passwordHash}`);
    
    const compareResult = await bcrypt.compare(loginPassword, loginUser.passwordHash);
    console.log(`  bcrypt.compare('${loginPassword}', hash) = ${compareResult}`);
    
    if (compareResult) {
      console.log('  ✓ Login would SUCCEED\n');
    } else {
      console.log('  ✗ Login would FAIL with 401\n');
    }
    
  } catch (err) {
    console.error('Error:', err.message);
    console.error(err.stack);
  } finally {
    await prisma.$disconnect();
  }
}

main();
