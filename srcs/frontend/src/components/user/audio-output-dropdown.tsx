import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Slider } from "@/components/ui/slider";
import { LabelSm } from "@/components/ui/typography";

type AudioOutputDropdownProps = {
  volume: number;
  changeVolume: (value: number) => void;
  children: React.ReactNode;
};

export function AudioOutputDropdown({
  volume,
  changeVolume,
  children,
}: AudioOutputDropdownProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>{children}</DropdownMenuTrigger>
      <DropdownMenuContent align="center" className="px-3 py-2">
        <div className="space-y-2">
          <LabelSm className="font-medium">{`Volume`}</LabelSm>
          <Slider
            value={volume}
            step={0.01}
            min={0}
            max={1}
            onValueChange={changeVolume}
          />
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
