import type { PhotoId } from '@/lib/photos';
import Photo from './Photo';

/** Page title on navy, with a photo beside it. A FilterBar placed after it overlaps the bottom edge. */
export default function PageHeader({
  title,
  above,
  children,
  actions,
  photo = 'corner',
  flat = false,
}: {
  title: string;
  above?: React.ReactNode;
  children?: React.ReactNode;
  actions?: React.ReactNode;
  photo?: PhotoId;
  /** Nothing overlaps the bottom edge. */
  flat?: boolean;
}) {
  return (
    <div className="on-dark relative overflow-hidden bg-socal-night text-white">
      <div className="absolute inset-y-0 right-0 hidden w-[42%] md:block">
        <Photo id={photo} sizes="42vw" eager />
      </div>
      <div className={`page relative pt-9 sm:pt-14 ${flat ? 'pb-10 sm:pb-16' : 'pb-24 sm:pb-28'}`}>
        <div className="md:w-[56%] md:pr-8">
          {above && <div className="mb-6 sm:mb-8">{above}</div>}
          <h1 className="text-title">{title}</h1>
          {children && <div className="mt-4 max-w-[52ch] text-lg leading-normal text-white/90">{children}</div>}
          {actions && <div className="mt-6 flex flex-wrap gap-3">{actions}</div>}
        </div>
      </div>
    </div>
  );
}
