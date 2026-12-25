import Link from 'next/link';

/** Sits above the button that creates an account. */
export default function AgreeNote() {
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
      . If you’re under 18, a parent or guardian has to agree too.
    </p>
  );
}
