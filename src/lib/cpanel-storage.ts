import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

// Configuration for cPanel storage
export const CPANEL_UPLOAD_BASE =
  process.env.CPANEL_UPLOAD_DIRECTORY || path.join(process.cwd(), 'public', 'assets', 'uploads');

export const CPANEL_PUBLIC_URL_BASE =
  process.env.CPANEL_PUBLIC_ASSET_BASE_URL || '/assets/uploads';

const ALLOWED_IMAGE_MIMES: Record<string, string> = {
  'image/webp': '.webp',
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/avif': '.avif',
  'image/svg+xml': '.svg',
};

const ALLOWED_DOC_MIMES: Record<string, string> = {
  'application/pdf': '.pdf',
};

const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5 MB
const MAX_DOC_SIZE = 15 * 1024 * 1024; // 15 MB

export type UploadCategory = 'products' | 'categories' | 'company' | 'documents';

export interface SavedFileResult {
  fileName: string;
  relativePath: string;
  publicUrl: string;
  sizeBytes: number;
  mimeType: string;
}

/**
 * Resolves relative storage path to a public URL (Pure function, safe for client/server components)
 */
export function resolveAssetUrl(storedPath: string | null | undefined): string {
  if (!storedPath) return '/assets/uploads/products/sum-mandazy-baking-powder-500g-box.png';
  if (storedPath.startsWith('http://') || storedPath.startsWith('https://')) {
    return storedPath;
  }
  if (storedPath.startsWith('/')) {
    return storedPath;
  }
  const base = process.env.CPANEL_PUBLIC_ASSET_BASE_URL || '/assets/uploads';
  const normalized = storedPath.replace(/^assets\/uploads\//, '');
  return `${base.replace(/\/$/, '')}/${normalized}`;
}

/**
 * Ensures target directory exists on cPanel filesystem
 */
function ensureDirectory(dirPath: string) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

/**
 * Validates and saves an uploaded file to the cPanel storage directory
 */
export async function saveFileToCpanelStorage(
  buffer: Buffer,
  originalFilename: string,
  mimeType: string,
  category: UploadCategory
): Promise<SavedFileResult> {
  const isDoc = category === 'documents';
  const allowedMimes = isDoc ? ALLOWED_DOC_MIMES : ALLOWED_IMAGE_MIMES;
  const maxSize = isDoc ? MAX_DOC_SIZE : MAX_IMAGE_SIZE;

  // 1. MIME check
  const extension = allowedMimes[mimeType];
  if (!extension) {
    throw new Error(
      `Unsupported file type: ${mimeType}. Allowed: ${Object.keys(allowedMimes).join(', ')}`
    );
  }

  // 2. Size check
  if (buffer.length > maxSize) {
    throw new Error(`File exceeds maximum size limit of ${maxSize / (1024 * 1024)} MB`);
  }

  // 3. Prevent executable extensions
  const lowerName = originalFilename.toLowerCase();
  if (
    lowerName.includes('.php') ||
    lowerName.includes('.sh') ||
    lowerName.includes('.exe') ||
    lowerName.includes('.js') ||
    lowerName.includes('.phtml')
  ) {
    throw new Error('Forbidden file name or executable content detected.');
  }

  // 4. Generate unique, clean filename
  const randomHex = crypto.randomBytes(8).toString('hex');
  const safeBase = originalFilename
    .replace(/\.[^/.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '-')
    .slice(0, 30);
  const cleanFilename = `${safeBase}-${Date.now()}-${randomHex}${extension}`;

  // 5. Target directory on cPanel disk
  const targetDir = path.join(CPANEL_UPLOAD_BASE, category);
  ensureDirectory(targetDir);

  const destinationPath = path.join(targetDir, cleanFilename);

  // Write to disk
  await fs.promises.writeFile(destinationPath, buffer);

  const relativePath = `assets/uploads/${category}/${cleanFilename}`;
  const publicUrl = resolveAssetUrl(relativePath);

  return {
    fileName: cleanFilename,
    relativePath,
    publicUrl,
    sizeBytes: buffer.length,
    mimeType,
  };
}

/**
 * Safely deletes a file from cPanel storage disk
 */
export async function deleteFileFromCpanelStorage(relativePath: string): Promise<boolean> {
  try {
    const cleanRelative = relativePath.replace(/^assets\/uploads\//, '');
    const fullPath = path.join(CPANEL_UPLOAD_BASE, cleanRelative);

    if (fs.existsSync(fullPath)) {
      await fs.promises.unlink(fullPath);
      return true;
    }
    return false;
  } catch (err) {
    console.error('Error deleting file from cPanel storage:', err);
    return false;
  }
}
