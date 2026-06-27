const MAX_IMAGE_UPLOAD_BYTES = 5 * 1024 * 1024;
const MAX_PDF_UPLOAD_BYTES = 10 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);

const ALLOWED_IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp', '.gif'];

export function isAllowedImageFile(file: File): boolean {
  return (
    file.size <= MAX_IMAGE_UPLOAD_BYTES &&
    ALLOWED_IMAGE_TYPES.has(file.type.toLowerCase()) &&
    hasExtension(file.name, ALLOWED_IMAGE_EXTENSIONS)
  );
}

export function isAllowedPdfFile(file: File): boolean {
  return (
    file.size <= MAX_PDF_UPLOAD_BYTES &&
    file.type.toLowerCase() === 'application/pdf' &&
    hasExtension(file.name, ['.pdf'])
  );
}

function hasExtension(fileName: string, extensions: string[]): boolean {
  const normalized = fileName.toLowerCase();
  return extensions.some((extension) => normalized.endsWith(extension));
}
