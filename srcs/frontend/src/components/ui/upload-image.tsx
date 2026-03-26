"use client";

import { cn } from "@/lib/utils";
import { IconX } from "@tabler/icons-react";
import Image from "next/image";
import { useRef, useState } from "react";

type UploadImageProps = {
  src?: string | null;
  placeholder?: string;
  shape?: "circle" | "square";
  onUpload: (file: File) => void;
  onRemove?: () => void;
};

export function UploadImage({
  src,
  placeholder,
  shape = "square",
  onUpload,
  onRemove,
}: UploadImageProps) {
  const [localPreview, setLocalPreview] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const displayed = localPreview ?? src ?? null;
  const rounded = shape === "circle" ? "rounded-full" : "rounded-md";

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setLocalPreview(reader.result as string);
    reader.readAsDataURL(file);
    onUpload(file);
    e.target.value = "";
  };

  const handleRemove = () => {
    setLocalPreview(null);
    if (inputRef.current) inputRef.current.value = "";
    onRemove?.();
  };

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleChange}
        className="sr-only"
      />

      {displayed ? (
        <div
          className={cn("group hover:bg-base-200 relative h-20 w-20", rounded)}
        >
          <Image
            src={displayed}
            alt="Preview"
            fill
            className={cn("object-cover", rounded)}
          />
          <button
            type="button"
            onClick={handleRemove}
            className="bg-base-0/60 hover:bg-base-0/80 text-base-600 absolute top-1 right-1 flex size-4 items-center justify-center opacity-0 backdrop-blur-3xl group-hover:opacity-100"
          >
            <IconX className="size-3" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className={cn(
            "border-base-300 hover:border-base-400/50 hover:bg-base-200/30 flex h-20 w-20 cursor-pointer flex-col items-center justify-center border-[1.5px] border-dashed",
            rounded,
          )}
        >
          {placeholder && (
            <span className="text-base-500 text-xs">{placeholder}</span>
          )}
        </button>
      )}
    </>
  );
}
