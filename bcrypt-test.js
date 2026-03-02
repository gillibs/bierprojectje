// Direct bcrypt test - no Prisma
const bcrypt = require('bcryptjs');

async function test() {
  console.log('\n============ BCRYPT TEST ============\n');
  
  const password = 'testpass';
  const hash = await bcrypt.hash(password, 10);
  
  console.log('Password:', password);
  console.log('Hash:', hash);
  console.log('Hash length:', hash.length);
  
  const valid = await bcrypt.compare(password, hash);
  console.log('Valid:', valid);
  
  console.log('\n====================================\n');
  
  process.exit(0);
}

test().catch(e => {
  console.error('ERROR:', e.message);
  process.exit(1);
});
