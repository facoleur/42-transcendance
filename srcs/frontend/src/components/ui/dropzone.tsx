"use client";

import { IconX } from "@tabler/icons-react";
import Image from "next/image";
import { useRef, useState } from "react";

type ImageDropzoneProps = {
  onFileChange?: (file: File | null) => void;
};

export const ImageDropzone = ({ onFileChange }: ImageDropzoneProps) => {
  const [preview, setPreview] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
      onFileChange?.(file);
    }
  };

  const handleRemove = () => {
    setPreview(null);
    if (inputRef.current) {
      inputRef.current.value = "";
    }
    onFileChange?.(null);
  };

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleChange}
        className="sr-only hover:cursor-pointer"
      />

      {preview ? (
        <div className="group hover:bg-base-200 relative h-20 w-20">
          <Image
            src={preview}
            alt="Preview"
            fill
            className="rounded-md object-cover"
          />
          <button
            type="button"
            onClick={handleRemove}
            className="bg-muted/60 text-foreground absolute top-1 right-1 flex size-4 items-center justify-center opacity-0 backdrop-blur-3xl group-hover:opacity-100"
          >
            <IconX className="size-3" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="border-base-200 hover:bg-base-100 flex h-20 w-20 cursor-pointer flex-col items-center justify-center border-[1.5px] border-dashed"
        >
          <span className="text-muted-foreground text-xs">Upload</span>
        </button>
      )}
    </>
  );
};
