import 'next-auth';

declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      email: string;
      role: string;
      emailVerified: Date | null;
      name?: string | null;
    };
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
  }
}

