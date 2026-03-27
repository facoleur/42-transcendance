"use client";

import { cn } from "@/lib/utils";
import Image from "next/image";
import { useRef, useState } from "react";

type UploadImageProps = {
  src?: string | null;
  placeholder?: string;
  shape?: "circle" | "square";
  onUpload: (file: File) => void;
};

export function UploadImage({
  src,
  placeholder,
  shape = "square",
  onUpload,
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

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleChange}
        className="sr-only"
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="hover:border-base-400 w-fit cursor-pointer border border-dashed border-transparent p-0.5"
      >
        {displayed ? (
          <div className={cn("relative h-20 w-20", rounded)}>
            <Image
              src={displayed}
              alt="Preview"
              fill
              className={cn("object-cover", rounded)}
            />
          </div>
        ) : (
          <div
            className={cn(
              "border-base-300 flex h-20 w-20 items-center justify-center border",
              rounded,
            )}
          >
            {placeholder && (
              <span className="text-base-500 px-1 text-center text-xs">
                {placeholder}
              </span>
            )}
          </div>
        )}
      </button>
    </>
  );
}
