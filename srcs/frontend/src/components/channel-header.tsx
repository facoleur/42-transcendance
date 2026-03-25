export function ChannelHeader({ children }: { children: React.ReactNode }) {
  return (
    <div className="border-base-200 flex min-h-8 flex-row items-center gap-1 border-b pb-1">
      {children}
    </div>
  );
}
