import { IconLoader } from "@tabler/icons-react";

export const Loading = ({ size }: { size: number }) => {
  return (
    <div className="flex h-full w-full items-center justify-center">
      <IconLoader className="animate-spin" size={size} />
    </div>
  );
};
