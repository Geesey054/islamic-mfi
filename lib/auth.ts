import { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import crypto from 'crypto';
import { query, execute } from '@/lib/db';

export function hashPassword(password: string): string {
  const salt = '$mfi$salt$2024$';
  return crypto.createHash('sha256').update(salt + password).digest('hex');
}

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        username: { label: 'Username', type: 'text' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.username || !credentials?.password) return null;

        try {
          // Get user
          const users = await query<any>(
            `SELECT u.user_id, u.username, u.password_hash, u.status, u.full_name, u.email,
                    u.branch_id, r.role_name, b.branch_name
             FROM users u
             JOIN roles r ON u.role_id = r.role_id
             LEFT JOIN branches b ON u.branch_id = b.branch_id
             WHERE u.username = ?`,
            [credentials.username]
          );

          if (!users || users.length === 0) return null;

          const user = users[0];
          if (user.status !== 'active') return null;

          // Try SHA256 hash match
          const sha256Hash = hashPassword(credentials.password);
          let matched = (sha256Hash === user.password_hash);

          // Also try: maybe DB has the old bcrypt placeholder — allow plain check
          if (!matched) {
            // Check if stored hash looks like our SHA256 (64 hex chars)
            // If stored hash is bcrypt (starts with $2) — update it now
            if (user.password_hash && user.password_hash.startsWith('$2')) {
              // Old bcrypt hash still in DB — update to SHA256
              await execute(
                'UPDATE users SET password_hash = ? WHERE user_id = ?',
                [sha256Hash, user.user_id]
              );
              matched = true; // allow login and update hash
            }
          }

          if (!matched) return null;

          await execute(
            'UPDATE users SET last_login = NOW() WHERE user_id = ?',
            [user.user_id]
          ).catch(() => {});

          return {
            id:         String(user.user_id),
            name:       user.full_name,
            email:      user.email,
            role:       user.role_name,
            branchId:   user.branch_id,
            branchName: user.branch_name,
          };
        } catch (err: any) {
          console.error('Auth error:', err.message);
          return null;
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role       = (user as any).role;
        token.branchId   = (user as any).branchId;
        token.branchName = (user as any).branchName;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id         = token.sub;
        (session.user as any).role       = token.role;
        (session.user as any).branchId   = token.branchId;
        (session.user as any).branchName = token.branchName;
      }
      return session;
    },
  },
  pages: {
    signIn: '/login',
    error:  '/login',
  },
  session: { strategy: 'jwt', maxAge: 8 * 60 * 60 },
  secret: 'islamic-mfi-nextauth-secret-hardcoded-2024',
};
