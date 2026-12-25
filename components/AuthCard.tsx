import type { PhotoId } from '@/lib/photos';
import AuthBear from './AuthBear';
import Photo from './Photo';

/** Signing in, signing up and everything around it: a photo on one side, the form on the other, a face on top. */
export default function AuthCard({
  title,
  intro,
  children,
  photo = 'cleats',
  line = 'Good to have you back.',
  face,
}: {
  title: string;
  intro?: React.ReactNode;
  children?: React.ReactNode;
  photo?: PhotoId;
  /** Over the photo, on wide screens. */
  line?: string;
  /** Goes in the circle in place of the bear. */
  face?: React.ReactNode;
}) {
  return (
    <div data-auth className="lg:grid lg:min-h-[calc(100svh-var(--header))] lg:grid-cols-[1.15fr_1fr]">
      <div className="on-dark relative h-36 overflow-hidden bg-socal-night text-white sm:h-52 lg:sticky lg:top-[var(--header)] lg:h-[calc(100svh-var(--header))]">
        <Photo key={photo} id={photo} eager sizes="(min-width: 1024px) max(54vw, 150vh), 100vw" className="absolute inset-0" />
        <div className="absolute inset-0 hidden bg-gradient-to-t from-socal-night/90 to-transparent to-55% lg:block" />
        <p className="absolute inset-x-12 bottom-12 hidden max-w-[13ch] font-display text-[clamp(2.5rem,4vw,3.75rem)] font-extrabold leading-none tracking-[-0.04em] lg:block">
          {line}
        </p>
      </div>
      <div className="relative flex flex-col justify-center px-5 pb-14 sm:pb-20 lg:py-14">
        <div className="mx-auto w-full max-w-[25rem]">
          <div className="-mt-16 mb-5 flex justify-center lg:mt-0">
            <div className="h-32 w-32 overflow-hidden rounded-full border-4 border-white bg-socal-night lg:h-36 lg:w-36 lg:border-0">
              {face ?? <AuthBear />}
            </div>
          </div>
          <div className="text-center">
            <h1 className="text-title lg:text-[2.75rem]">{title}</h1>
            {intro && <div className="mt-3 text-socal-slate">{intro}</div>}
          </div>
          {children && <div className="mt-7">{children}</div>}
        </div>
      </div>
    </div>
  );
}
