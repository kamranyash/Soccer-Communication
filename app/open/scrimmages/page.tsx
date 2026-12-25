import ScrimmagesList, { scrimmagesMetadata } from '@/components/lists/ScrimmagesList';
import { EVERYTHING } from '@/lib/list-params';

/** /scrimmages for signed-out visitors, who only get told it's for coaches. next.config.js sends them here. */
export const dynamic = 'force-static';
export const metadata = scrimmagesMetadata(EVERYTHING);

export default function OpenScrimmages() {
  return <ScrimmagesList {...EVERYTHING} session={null} />;
}
