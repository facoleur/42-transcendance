import * as React from "react";

import { cn } from "@/lib/utils";

type SliderProps = Omit<React.ComponentProps<"input">, "type" | "onChange"> & {
  onValueChange?: (value: number) => void;
};

function Slider({ className, onValueChange, style, ...props }: SliderProps) {
  const min = Number(props.min ?? 0);
  const max = Number(props.max ?? 100);
  const value = Number(props.value ?? min);
  const percent = ((value - min) / (max - min)) * 100;

  return (
    <input
      type="range"
      data-slot="slider"
      className={cn(
        "h-4 w-full cursor-pointer appearance-none rounded-none outline-none",
        "[&::-webkit-slider-thumb]:border-base-500 [&::-webkit-slider-thumb]:bg-base-0 [&::-webkit-slider-thumb]:h-6 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-none [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:transition-transform [&::-webkit-slider-thumb]:hover:h-7",
        "[&::-moz-range-thumb]:bg-base-0 [&::-moz-range-thumb]:border-base-500 [&::-moz-range-thumb]:h-6 [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:appearance-none [&::-moz-range-thumb]:rounded-none [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:transition-transform [&::-moz-range-thumb]:hover:h-7",
        className,
      )}
      style={{
        background: `linear-gradient(to right, var(--color-primary) ${percent}%, var(--color-base-200) ${percent}%)`,
        ...style,
      }}
      onChange={
        onValueChange
          ? (e) => onValueChange(Number(e.currentTarget.value))
          : undefined
      }
      {...props}
    />
  );
}

export { Slider };
