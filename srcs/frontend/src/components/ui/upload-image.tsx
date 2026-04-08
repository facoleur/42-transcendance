"use client";

import Image from "next/image";
import { useRef, useState } from "react";

type UploadImageProps = {
  src?: string | null;
  placeholder?: string;
  onUpload: (file: File) => void;
};

export function UploadImage({ src, placeholder, onUpload }: UploadImageProps) {
  const [localPreview, setLocalPreview] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const displayed = localPreview ?? src ?? null;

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
          <div className="relative h-20 w-20">
            <Image
              loading="eager"
              src={displayed}
              alt="Preview"
              width={200}
              height={200}
              className="h-20 w-20 object-cover"
              unoptimized
            />
          </div>
        ) : (
          <div className="border-base-300 flex h-20 w-20 items-center justify-center border">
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
