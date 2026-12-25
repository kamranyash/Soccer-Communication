import { randomUUID } from 'crypto';
import type { NextAuthOptions } from 'next-auth';
import type { Adapter } from 'next-auth/adapters';
import CredentialsProvider from 'next-auth/providers/credentials';
import GoogleProvider from 'next-auth/providers/google';
import { PrismaAdapter } from '@auth/prisma-adapter';
import { prisma } from './db';
import bcrypt from 'bcryptjs';

const secureCookies = process.env.NODE_ENV === 'production';

const googleId = process.env.GOOGLE_CLIENT_ID;
const googleSecret = process.env.GOOGLE_CLIENT_SECRET;
/** The Google button only shows once both keys are set. */
export const googleReady = !!googleId && !!googleSecret;

const sameEmail = (email: string) => ({ email: { equals: email, mode: 'insensitive' as const } });

/** Nobody knows it, so a Google account has no password until its owner resets one. */
const unknownPassword = () => bcrypt.hash(randomUUID() + randomUUID(), 10);

const adapter = {
  ...PrismaAdapter(prisma),
  getUserByEmail: (email: string) => prisma.user.findFirst({ where: sameEmail(email) }),
  // Google users have no role yet. /auth/welcome asks for it and makes their profile.
  createUser: async ({ email, name }: { email: string; name?: string | null }) => {
    const user = await prisma.user.create({
      data: { email, password: await unknownPassword(), emailVerified: new Date() },
    });
    return { ...user, name };
  },
  // Only what's needed to recognize them next time. We never call Google on their behalf.
  linkAccount: async ({ userId, type, provider, providerAccountId }: Record<string, string>) => {
    await prisma.account.create({ data: { userId, type, provider, providerAccountId } });
  },
} as unknown as Adapter;

/**
 * Anyone can start a sign-up with someone else's address. If it was never verified,
 * whoever did that may know the password and still be signed in, so before the real
 * owner gets the account it takes a new id and password, which locks them out.
 */
async function claimUnverified(email: string) {
  const user = await prisma.user.findFirst({
    where: { ...sameEmail(email), emailVerified: null },
    select: { id: true },
  });
  if (!user) return;
  await prisma.verificationToken.deleteMany({ where: { userId: user.id } });
  await prisma.user.update({
    where: { id: user.id },
    data: { id: randomUUID(), password: await unknownPassword(), emailVerified: new Date() },
  });
}

export const authOptions: NextAuthOptions = {
  adapter,
  providers: [
    ...(googleReady
      ? [
          GoogleProvider({
            clientId: googleId!,
            clientSecret: googleSecret!,
            // Safe because signIn below refuses addresses Google hasn't verified.
            allowDangerousEmailAccountLinking: true,
          }),
        ]
      : []),
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email },
        });

        if (!user) {
          return null;
        }

        const isPasswordValid = await bcrypt.compare(
          credentials.password,
          user.password
        );

        if (!isPasswordValid) {
          return null;
        }

        return {
          id: user.id,
          email: user.email,
          role: user.role,
          emailVerified: user.emailVerified,
        };
      },
    }),
  ],
  session: {
    strategy: 'jwt',
  },
  cookies: {
    sessionToken: {
      // Browsers reject the __Secure- prefix on plain http, so local dev can't use it.
      name: `${secureCookies ? '__Secure-' : ''}next-auth.session-token`,
      options: {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        secure: secureCookies,
      },
    },
  },
  callbacks: {
    async signIn({ account, profile }) {
      if (account?.provider !== 'google') return true;
      if (!profile?.email || !(profile as { email_verified?: boolean }).email_verified) return false;
      await claimUnverified(profile.email);
      return true;
    },
    async session({ session, token }) {
      if (token && session.user) {
        (session.user as any).id = (token as any).id;
        (session.user as any).emailVerified = (token as any).emailVerified;
        (session.user as any).role = (token as any).role;
      }

      return session;
    },
    async jwt({ token, user }) {
      if (user) {
        (token as any).id = user.id;
        (token as any).emailVerified = (user as any).emailVerified;
        (token as any).role = (user as any).role;
      } else if ((token as any).id && (!(token as any).emailVerified || (token as any).role === 'VISITOR')) {
        // Pick up a verification or a chosen role that happened after this session
        // started, so people don't have to sign out and back in.
        const fresh = await prisma.user.findUnique({
          where: { id: (token as any).id },
          select: { emailVerified: true, role: true },
        });
        (token as any).emailVerified = fresh?.emailVerified ?? null;
        if (fresh) (token as any).role = fresh.role;
      }
      return token;
    },
  },
  pages: {
    signIn: '/auth/signin',
    error: '/auth/signin',
  },
  secret: process.env.NEXTAUTH_SECRET,
};
