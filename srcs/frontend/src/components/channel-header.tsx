export function ChannelHeader({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-8 flex flex-row items-center gap-1 border-b border-base-200 pb-1">{children}</div>
  );
}
