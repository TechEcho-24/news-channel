export async function compressImage(file: File): Promise<File> {
  const image = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  try {
    canvas.width = Math.min(1920, image.width);
    canvas.height = Math.max(1, Math.round(image.height * canvas.width / image.width));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Image conversion unavailable");
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
  } finally {
    image.close();
  }
  const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, "image/webp", 0.85));
  if (blob?.type !== "image/webp") throw new Error("This browser cannot encode WebP images");
  return new File([blob], "cover.webp", { type: blob.type });
}
