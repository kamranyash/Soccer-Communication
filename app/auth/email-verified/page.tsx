import { permanentRedirect } from 'next/navigation';

export default function EmailVerifiedPage() {
  permanentRedirect('/auth/verified');
}
