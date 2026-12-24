import Photo from './Photo';

export default function AuthCard({
  title,
  intro,
  children,
}: {
  title: string;
  intro?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-[calc(100vh-4rem)] justify-center overflow-hidden px-5 pb-16 pt-8 sm:pt-16">
      <div className="absolute inset-0 bg-socal-night">
        <Photo id="hero" eager className="object-bottom" />
      </div>
      <div className="relative w-full max-w-md self-center rounded-xl bg-white p-6 sm:p-9">
        <h1 className="text-title">{title}</h1>
        {intro && <div className="mt-3 text-socal-slate">{intro}</div>}
        {children && <div className="mt-7">{children}</div>}
      </div>
    </div>
  );
}
