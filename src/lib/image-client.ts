/**
 * Client-only image helper: downscales and compresses a selected image to a
 * JPEG data URL so demo attachments stay small. In production you'd upload the
 * original File to Supabase Storage and store the returned public URL instead.
 */

export interface UploadedImage {
  fileName: string;
  fileUrl: string;
  fileType: string;
}

export async function fileToCompressedDataUrl(
  file: File,
  maxDim = 1100,
  quality = 0.7,
): Promise<UploadedImage | null> {
  if (!file.type.startsWith("image/")) {
    return { fileName: file.name, fileUrl: "", fileType: file.type };
  }
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
  const w = Math.round(bitmap.width * scale);
  const h = Math.round(bitmap.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.drawImage(bitmap, 0, 0, w, h);
  return {
    fileName: file.name,
    fileUrl: canvas.toDataURL("image/jpeg", quality),
    fileType: "image/jpeg",
  };
}
