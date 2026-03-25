import { writeFile, mkdir } from "fs/promises";
import { dirname, join } from "path";
import { HttpError } from "../errors";

const UPLOAD_DIR = "/uploads";
const ALLOWED_MIMES: Record<string, string> = {
    "image/jpeg": "jpg",
    "image/png":  "png",
    "image/webp": "webp",
    "image/gif":  "gif",
};
const MAX_SIZE = 2 * 1024 * 1024; // 2 MB

export const uploadService = {
    async saveFile(key: string, buffer: Buffer, mimeType: string): Promise<string> {
        const ext = ALLOWED_MIMES[mimeType];
        if (!ext)
            throw new HttpError(400, "Invalid file type");
        if (buffer.length > MAX_SIZE)
            throw new HttpError(400, "File too large");

        const relativePath = `${key}.${ext}`;
        const fullPath = join(UPLOAD_DIR, relativePath);
        await mkdir(dirname(fullPath), { recursive: true });
        await writeFile(fullPath, buffer);

        return `/uploads/${relativePath}`;
    }
};
