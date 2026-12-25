'use client';

import { SessionProvider } from 'next-auth/react';
import SameChild from '@/components/SameChild';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <SameChild />
      {children}
    </SessionProvider>
  );
}
