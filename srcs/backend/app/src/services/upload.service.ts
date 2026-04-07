import { writeFile, mkdir } from "fs/promises";
import { dirname, join } from "path";
import { fileTypeFromBuffer } from "file-type";
import sharp from "sharp";
import { HttpError } from "../errors";

const UPLOAD_DIR = "/uploads";
const ALLOWED_MIMES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};
const MAX_SIZE = 2 * 1024 * 1024; // 2 MB
const MAX_DIMENSION = 512;

export const uploadService = {
  async saveFile(
    key: string,
    buffer: Buffer,
    _mimeType: string,
  ): Promise<string> {
    if (buffer.length > MAX_SIZE) throw new HttpError(400, "File too large");

    const detected = await fileTypeFromBuffer(buffer);
    if (!detected || !ALLOWED_MIMES[detected.mime])
      throw new HttpError(400, "Invalid file type");

    const ext = ALLOWED_MIMES[detected.mime];

    const processed =
      detected.mime === "image/gif"
        ? buffer
        : await sharp(buffer)
            .resize(MAX_DIMENSION, MAX_DIMENSION, {
              fit: "inside",
              withoutEnlargement: true,
            })
            .toFormat(ext as keyof sharp.FormatEnum)
            .toBuffer();

    const relativePath = `${key}-${Date.now()}.${ext}`;
    const fullPath = join(UPLOAD_DIR, relativePath);
    await mkdir(dirname(fullPath), { recursive: true });
    await writeFile(fullPath, processed);

    return `/uploads/${relativePath}`;
  },
};
