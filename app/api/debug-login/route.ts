import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { query } from '@/lib/db';

export async function POST(req: NextRequest) {
  const { username, password } = await req.json();
  const salt      = '$mfi$salt$2024$';
  const inputHash = crypto.createHash('sha256').update(salt + password).digest('hex');

  const users = await query<any>(
    `SELECT username, password_hash, status FROM users WHERE username = ?`,
    [username]
  );

  if (users.length === 0) {
    return NextResponse.json({ error: 'User not found', username });
  }

  const user  = users[0];
  const match = inputHash === user.password_hash;

  return NextResponse.json({
    username:    user.username,
    status:      user.status,
    input_hash:  inputHash,
    stored_hash: user.password_hash,
    match,
  });
}

export async function GET() {
  const users = await query<any>(
    `SELECT username, status, password_hash, LENGTH(password_hash) AS hash_len FROM users`
  );
  const salt     = '$mfi$salt$2024$';
  const expected = crypto.createHash('sha256').update(salt + 'Admin@1234').digest('hex');

  return NextResponse.json({ expected_hash: expected, users });
}
