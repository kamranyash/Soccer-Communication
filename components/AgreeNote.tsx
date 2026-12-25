import Link from 'next/link';
import type { Role } from '@/lib/roles';

/** Sits above the button that creates an account. */
export default function AgreeNote({ role }: { role: Role }) {
  return (
    <p className="text-sm leading-snug text-socal-slate">
      By creating a profile, you agree to our{' '}
      <Link href="/terms" className="link">
        terms
      </Link>{' '}
      and{' '}
      <Link href="/privacy" className="link">
        privacy policy
      </Link>
      {role === 'PARENT' && ' for you and your child, and say you’re their parent or guardian'}.
      {role === 'PLAYER' && ' Under 18, a parent or guardian has to agree too. Under 13, a parent has to sign you up.'}
    </p>
  );
}
