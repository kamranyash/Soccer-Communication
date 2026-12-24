import { Floodlight, Ridgeline } from './Evening';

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
    <div className="relative flex min-h-[calc(100vh-4rem)] justify-center overflow-hidden px-5 pb-24 pt-10 sm:pt-16">
      <div className="sky absolute inset-x-0 bottom-20 top-0">
        <Ridgeline className="h-64" />
        <Floodlight left={10} className="w-16 sm:w-24" delay={150} />
        <Floodlight left={90} className="w-16 sm:w-24" delay={350} />
      </div>
      <div className="turf absolute inset-x-0 bottom-0 h-20 border-t-2 border-white/80" />
      <div className="relative w-full max-w-md self-center rounded-3xl bg-white p-6 shadow-lift sm:p-9">
        <h1 className="text-title">{title}</h1>
        {intro && <div className="mt-3 text-socal-slate">{intro}</div>}
        {children && <div className="mt-7">{children}</div>}
      </div>
    </div>
  );
}
