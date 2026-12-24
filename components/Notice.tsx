const TONES = {
  error: 'border-socal-red/40 bg-[#FDF1F3] text-[#8E1228]',
  success: 'border-[#1F7A4D]/35 bg-[#EEF8F2] text-[#145636]',
  info: 'border-socal-blue/30 bg-socal-mist text-socal-ink',
};

export default function Notice({
  tone = 'info',
  children,
}: {
  tone?: keyof typeof TONES;
  children: React.ReactNode;
}) {
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className={`rounded-lg border px-4 py-3 text-base ${TONES[tone]}`}>
      {children}
    </div>
  );
}
