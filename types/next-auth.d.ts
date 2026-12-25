import 'next-auth';

declare module 'next-auth' {
  interface Session {
    user: {
      /** Whose profile this is. For a parent, the child they have open. */
      id: string;
      /** Who signed in, and whose email address it is. The same as `id` unless they're a parent. */
      accountId: string;
      email: string;
      /** PARENT only until they have a child. After that it's the child's, PLAYER. */
      role: string;
      emailVerified: Date | null;
      /** False only for a coach the owner hasn't approved yet. */
      approved: boolean;
      name?: string | null;
      /** A parent's own children, in the order they were added. Nobody else has this. */
      children?: Child[];
    };
  }

  interface Child {
    id: string;
    name: string;
    photoUrl: string | null;
    position: string | null;
    region: string | null;
  }

  interface User {
    id: string;
    email: string;
    role: string;
    emailVerified: Date | null;
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    role: string;
    emailVerified: Date | null;
    approved?: boolean;
  }
}
