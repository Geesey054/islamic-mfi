/**
 * Run this script to reset admin password:
 * node scripts/reset-password.js
 */
const mysql  = require('mysql2/promise');
const crypto = require('crypto');
const fs     = require('fs');
const path   = require('path');

function loadEnv() {
  const envPath = path.join(__dirname, '../.env.local');
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf8').split('\n');
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const [key, ...rest] = trimmed.split('=');
    if (key) process.env[key.trim()] = rest.join('=').trim();
  }
}

function hashPassword(password) {
  const salt = '$mfi$salt$2024$';
  return crypto.createHash('sha256').update(salt + password).digest('hex');
}

loadEnv();

async function reset() {
  const conn = await mysql.createConnection({
    host:     process.env.DB_HOST     || 'localhost',
    port:     parseInt(process.env.DB_PORT || '3306'),
    user:     process.env.DB_USER     || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME     || 'islamic_mfi',
  });

  const newPassword = 'Admin@1234';
  const newHash     = hashPassword(newPassword);

  console.log('');
  console.log('🔐 Hash being set:', newHash);
  console.log('');

  // Check current users
  const [users] = await conn.execute('SELECT user_id, username, password_hash FROM users');
  console.log('📋 Current users in DB:');
  users.forEach(u => {
    console.log(`   ${u.username} => ${u.password_hash}`);
  });

  // Update all passwords
  await conn.execute(
    `UPDATE users SET password_hash = ? WHERE username IN ('admin','ahmed.manager','faadumo.co','axmed.teller')`,
    [newHash]
  );

  console.log('');
  console.log('✅ Passwords reset!');
  console.log('');

  // Verify
  const [updated] = await conn.execute('SELECT username, password_hash FROM users');
  console.log('📋 After update:');
  updated.forEach(u => {
    const match = u.password_hash === newHash;
    console.log(`   ${u.username} => ${match ? '✅ Correct' : '❌ Wrong'}`);
  });

  console.log('');
  console.log('════════════════════════════');
  console.log('Login: admin / Admin@1234');
  console.log('════════════════════════════');
  await conn.end();
}

reset().catch(err => {
  console.error('❌ Error:', err.message);
  process.exit(1);
});
