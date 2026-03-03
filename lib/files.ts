const maxUploadBytes = 5 * 1024 * 1024;
const supportedMimeTypes = ["image/jpeg", "image/png", "image/webp"] as const;

export type SupportedImageMimeType = (typeof supportedMimeTypes)[number];

export function fileToDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Unable to read the selected file."));
    reader.readAsDataURL(file);
  });
}

export function validateClientImageFile(file: File) {
  if (file.size > maxUploadBytes) {
    throw new Error("That file is too large for this demo.");
  }

  if (!isSupportedImageMimeType(file.type)) {
    throw new Error("Use a JPG, PNG, or WebP image.");
  }
}

export function parseImageDataUrl(dataUrl: string) {
  const match = dataUrl.match(/^data:(image\/[a-z0-9.+-]+);base64,(.+)$/i);

  if (!match) {
    throw new Error("Invalid file payload.");
  }

  const mimeType = match[1].toLowerCase();

  if (!isSupportedImageMimeType(mimeType)) {
    throw new Error("Use a JPG, PNG, or WebP image.");
  }

  const bytes = Buffer.from(match[2], "base64");

  if (bytes.length > maxUploadBytes) {
    throw new Error("That file is too large for this demo.");
  }

  return {
    mimeType,
    bytes,
    base64: match[2]
  };
}

export function getImageExtension(mimeType: SupportedImageMimeType) {
  switch (mimeType) {
    case "image/jpeg":
      return "jpg";
    case "image/png":
      return "png";
    case "image/webp":
      return "webp";
  }
}

export function getMaxUploadBytes() {
  return maxUploadBytes;
}

function isSupportedImageMimeType(value: string): value is SupportedImageMimeType {
  return supportedMimeTypes.includes(value as SupportedImageMimeType);
}
