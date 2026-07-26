const mysql = require('mysql2/promise');
const fs    = require('fs');
const path  = require('path');

// Read .env.local manually — no dotenv needed
function loadEnv() {
  const envPath = path.join(__dirname, '../.env.local');
  if (!fs.existsSync(envPath)) {
    console.log('⚠️  .env.local not found, using defaults');
    return;
  }
  const lines = fs.readFileSync(envPath, 'utf8').split('\n');
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const [key, ...rest] = trimmed.split('=');
    if (key) process.env[key.trim()] = rest.join('=').trim();
  }
}

loadEnv();

async function migrate() {
  const conn = await mysql.createConnection({
    host:               process.env.DB_HOST     || 'localhost',
    port:               parseInt(process.env.DB_PORT || '3306'),
    user:               process.env.DB_USER     || 'root',
    password:           process.env.DB_PASSWORD || '',
    multipleStatements: true,
  });

  console.log('✅ Connected to MySQL');

  const sql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');

  console.log('🔄 Running migrations...');
  await conn.query(sql);

  console.log('');
  console.log('════════════════════════════════════════');
  console.log('✅ Database created successfully!');
  console.log('════════════════════════════════════════');
  console.log('');
  console.log('👤 LOGIN CREDENTIALS:');
  console.log('');
  console.log('   Username : admin');
  console.log('   Password : Admin@1234');
  console.log('   Role     : Administrator');
  console.log('');
  console.log('   Username : ahmed.manager');
  console.log('   Password : Admin@1234');
  console.log('   Role     : Branch Manager');
  console.log('');
  console.log('   Username : faadumo.co');
  console.log('   Password : Admin@1234');
  console.log('   Role     : Credit Officer');
  console.log('');
  console.log('   Username : axmed.teller');
  console.log('   Password : Admin@1234');
  console.log('   Role     : Teller');
  console.log('════════════════════════════════════════');
  console.log('');
  await conn.end();
}

migrate().catch((err) => {
  console.error('❌ Migration failed:', err.message);
  process.exit(1);
});
