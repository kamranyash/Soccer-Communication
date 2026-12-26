import { randomUUID } from 'crypto';
import type { NextAuthOptions } from 'next-auth';
import type { Adapter } from 'next-auth/adapters';
import CredentialsProvider from 'next-auth/providers/credentials';
import GoogleProvider from 'next-auth/providers/google';
import { PrismaAdapter } from '@auth/prisma-adapter';
import { tellAboutCoach } from './admin-email';
import { prisma } from './db';
import { APPROVAL, isApproved } from './approval';
import { openChild } from './family';
import { callerPlace, giveBack, startOver, tooMany } from './rate-limit';
import bcrypt from 'bcryptjs';

/** What the sign-in form gets back instead of "wrong password". */
const TOO_MANY_TRIES = 'TooManyTries';

const secureCookies = process.env.NODE_ENV === 'production';

/** Not a secret: it's in the address of every "Continue with Google" page. */
const googleId = process.env.GOOGLE_CLIENT_ID || '1087307337659-4tqds0e4220uesc1get24pur760nturh.apps.googleusercontent.com';
const googleSecret = process.env.GOOGLE_CLIENT_SECRET;

/**
 * With no secret, Google posts a signed ID token straight back instead of a code to
 * trade in. next-auth checks its signature, that it was made for this site, and that
 * its nonce matches the one in this browser's cookie.
 */
const byIdToken = {
  idToken: true,
  checks: ['nonce', 'state'] as ('nonce' | 'state')[],
  authorization: { params: { scope: 'openid email profile', response_type: 'id_token', response_mode: 'form_post' } },
};

/** That post comes from Google's site, and browsers leave "lax" cookies out of those. */
const sentFromGoogle = (name: string, maxAge?: number) => ({
  name: `${secureCookies ? '__Secure-' : ''}next-auth.${name}`,
  options: {
    httpOnly: true,
    sameSite: (secureCookies ? 'none' : 'lax') as 'none' | 'lax',
    path: '/',
    secure: secureCookies,
    ...(maxAge && { maxAge }),
  },
});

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
  const emailVerified = new Date();
  const { id } = await prisma.user.update({
    where: { id: user.id },
    data: {
      id: randomUUID(),
      password: await unknownPassword(),
      emailVerified,
      children: { updateMany: { where: {}, data: { emailVerified } } },
    },
  });
  await tellAboutCoach(id);
}

export const authOptions: NextAuthOptions = {
  adapter,
  providers: [
    GoogleProvider({
      clientId: googleId,
      clientSecret: googleSecret ?? '',
      ...(!googleSecret && byIdToken),
      // Safe because signIn below refuses addresses Google hasn't verified.
      allowDangerousEmailAccountLinking: true,
    }),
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

        // Counted before the password is checked, so guessing many at once doesn't help.
        const place = await callerPlace();
        const over = await Promise.all([tooMany('signInEmail', credentials.email), tooMany('signInPlace', place)]);
        if (over.includes(true)) throw new Error(TOO_MANY_TRIES);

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

        // Only wrong passwords count.
        await Promise.all([startOver('signInEmail', credentials.email), giveBack('signInPlace', place)]);
        return {
          id: user.id,
          email: credentials.email,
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
    ...(!googleSecret && {
      state: sentFromGoogle('state', 15 * 60),
      nonce: sentFromGoogle('nonce', 15 * 60),
      callbackUrl: sentFromGoogle('callback-url'),
    }),
  },
  callbacks: {
    async signIn({ account, profile }) {
      if (account?.provider !== 'google') return true;
      if (!profile?.email || !(profile as { email_verified?: boolean }).email_verified) return false;
      await claimUnverified(profile.email);
      return true;
    },
    async session({ session, token }) {
      // An empty answer means signed out.
      if (!(token as any)?.id) return {} as typeof session;
      if (token && session.user) {
        session.user.id = session.user.accountId = (token as any).id;
        session.user.emailVerified = token.emailVerified;
        session.user.role = token.role;
        session.user.approved = !!token.approved;
        if (token.role === 'PARENT') await openChild(session.user);
      }

      return session;
    },
    async jwt({ token, user }) {
      if (user) {
        (token as any).id = user.id;
        (token as any).emailVerified = (user as any).emailVerified;
        (token as any).role = (user as any).role;
        return token;
      }
      // A sign-in lasts for weeks, so ask every time. The account may be gone, which has to end it on every
      // device, or its email verified, role chosen or coach approved since, without signing out and back in.
      const id = (token as any).id;
      if (!id) return {} as typeof token;
      const fresh = await prisma.user
        .findUnique({ where: { id }, select: { emailVerified: true, ...APPROVAL } })
        .catch((error) => {
          // A database hiccup shouldn't sign anyone out.
          console.error('Could not check a sign-in:', error);
          return undefined;
        });
      if (fresh === null) return {} as typeof token;
      // The one thing that doesn't go by last time. If we can't tell, nobody gets to see players.
      token.approved = !!fresh && isApproved(fresh);
      if (fresh) {
        (token as any).emailVerified = fresh.emailVerified;
        (token as any).role = fresh.role;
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
