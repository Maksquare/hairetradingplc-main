import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

// Configuration for cPanel storage (local disk on cPanel Node host OR remote HTTP/PHP bridge)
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

interface RemoteBridgeConfig {
  uploadUrl: string;
  secret: string;
  publicBaseUrl: string;
}

function getRemoteBridgeConfig(): RemoteBridgeConfig | null {
  const mode = (process.env.CPANEL_STORAGE_MODE || '').trim().toLowerCase();
  const uploadUrl = (process.env.CPANEL_REMOTE_UPLOAD_URL || '').trim();
  const secret = (process.env.CPANEL_REMOTE_API_SECRET || '').trim();

  if (mode !== 'remote_http' || !uploadUrl) {
    return null;
  }

  let fallbackBase = '/assets/uploads';
  try {
    const parsed = new URL(uploadUrl);
    fallbackBase = `${parsed.origin}/assets/uploads`;
  } catch {
    // Keep fallback if URL fails parsing cleanly later
  }

  const publicBaseUrl = (process.env.CPANEL_REMOTE_PUBLIC_BASE_URL || fallbackBase).replace(/\/$/, '');

  return { uploadUrl, secret, publicBaseUrl };
}

/**
 * Resolves relative storage path or remote cPanel URL to a public URL (safe for client/server components)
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

function validateUploadFile(
  buffer: Buffer,
  originalFilename: string,
  mimeType: string,
  category: UploadCategory
): string {
  const isDoc = category === 'documents';
  const allowedMimes = isDoc ? ALLOWED_DOC_MIMES : ALLOWED_IMAGE_MIMES;
  const maxSize = isDoc ? MAX_DOC_SIZE : MAX_IMAGE_SIZE;

  const extension = allowedMimes[mimeType];
  if (!extension) {
    throw new Error(
      `Unsupported file type: ${mimeType}. Allowed: ${Object.keys(allowedMimes).join(', ')}`
    );
  }

  if (buffer.length > maxSize) {
    throw new Error(`File exceeds maximum size limit of ${maxSize / (1024 * 1024)} MB`);
  }

  const lowerName = originalFilename.toLowerCase();
  if (
    lowerName.includes('.php') ||
    lowerName.includes('.phtml') ||
    lowerName.includes('.phar') ||
    lowerName.includes('.sh') ||
    lowerName.includes('.exe') ||
    lowerName.includes('.js') ||
    lowerName.includes('.htaccess')
  ) {
    throw new Error('Forbidden file name or executable content detected.');
  }

  return extension;
}

function buildSanitizedFilename(originalFilename: string, extension: string): string {
  const randomHex = crypto.randomBytes(8).toString('hex');
  const safeBase =
    originalFilename
      .replace(/\.[^/.]+$/, '')
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 30) || 'product-image';

  return `${safeBase}-${Date.now()}-${randomHex}${extension}`;
}

function ensureDirectory(dirPath: string) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

async function saveFileToRemoteCpanelBridge(
  buffer: Buffer,
  originalFilename: string,
  mimeType: string,
  category: UploadCategory,
  config: RemoteBridgeConfig
): Promise<SavedFileResult> {
  if (!config.secret || config.secret === 'REPLACE_WITH_CPANEL_REMOTE_API_SECRET') {
    throw new Error(
      'CPANEL_REMOTE_API_SECRET is not configured in .env for remote cPanel uploads.'
    );
  }

  const form = new FormData();
  const blob = new Blob([new Uint8Array(buffer)], { type: mimeType });
  form.append('file', blob, originalFilename);
  form.append('category', category);

  const response = await fetch(config.uploadUrl, {
    method: 'POST',
    headers: {
      'X-Haire-Bridge-Secret': config.secret,
      Authorization: `Bearer ${config.secret}`,
    },
    body: form,
    signal: AbortSignal.timeout(25000),
  });

  const rawText = await response.text();
  let parsed: Record<string, unknown> = {};
  try {
    parsed = JSON.parse(rawText) as Record<string, unknown>;
  } catch {
    throw new Error(
      `Remote cPanel bridge (${config.uploadUrl}) returned HTTP ${response.status} non-JSON response. Check that cpanel/haire-cpanel-bridge.php is uploaded and accessible.`
    );
  }

  if (!response.ok || !parsed.success) {
    const errMsg =
      typeof parsed.error === 'string'
        ? parsed.error
        : `Remote cPanel upload failed with HTTP ${response.status}.`;
    throw new Error(errMsg);
  }

  const fileName =
    typeof parsed.fileName === 'string' && parsed.fileName
      ? parsed.fileName
      : path.basename(String(parsed.relativePath || originalFilename));

  const publicUrl =
    typeof parsed.publicUrl === 'string' && parsed.publicUrl.startsWith('http')
      ? parsed.publicUrl
      : `${config.publicBaseUrl}/${category}/${fileName}`;

  return {
    fileName,
    // Store the canonical remote URL in Supabase file_path so local bundled assets
    // keep resolving locally while remote test uploads resolve straight from iconfurnituree.com
    relativePath: publicUrl,
    publicUrl,
    sizeBytes: buffer.length,
    mimeType,
  };
}

/**
 * Validates and saves an uploaded file either to remote cPanel HTTP bridge or local cPanel disk
 */
export async function saveFileToCpanelStorage(
  buffer: Buffer,
  originalFilename: string,
  mimeType: string,
  category: UploadCategory
): Promise<SavedFileResult> {
  const extension = validateUploadFile(buffer, originalFilename, mimeType, category);

  const remoteConfig = getRemoteBridgeConfig();
  if (remoteConfig) {
    return saveFileToRemoteCpanelBridge(
      buffer,
      originalFilename,
      mimeType,
      category,
      remoteConfig
    );
  }

  const cleanFilename = buildSanitizedFilename(originalFilename, extension);
  const targetDir = path.join(CPANEL_UPLOAD_BASE, category);
  ensureDirectory(targetDir);

  const destinationPath = path.join(targetDir, cleanFilename);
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

function extractUploadSubpath(storedPath: string): string | null {
  const clean = storedPath.trim();
  if (!clean) return null;

  if (clean.startsWith('http://') || clean.startsWith('https://')) {
    const match = clean.match(/\/assets\/uploads\/((?:products|categories|company|documents)\/[^?#]+)/);
    return match ? match[1] : null;
  }

  return clean.replace(/^\/?assets\/uploads\//, '');
}

/**
 * Safely deletes a file from remote cPanel bridge or local cPanel storage disk
 */
export async function deleteFileFromCpanelStorage(storedPath: string): Promise<boolean> {
  try {
    const remoteConfig = getRemoteBridgeConfig();
    const isRemoteUrl = storedPath.startsWith('http://') || storedPath.startsWith('https://');

    if (remoteConfig && isRemoteUrl) {
      const subPath = extractUploadSubpath(storedPath);
      if (subPath && remoteConfig.secret) {
        const res = await fetch(remoteConfig.uploadUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Haire-Bridge-Secret': remoteConfig.secret,
            Authorization: `Bearer ${remoteConfig.secret}`,
          },
          body: JSON.stringify({ action: 'delete', path: subPath }),
          signal: AbortSignal.timeout(15000),
        });

        if (res.ok) {
          return true;
        }
      }
      if (isRemoteUrl) {
        return false;
      }
    }

    const cleanRelative = storedPath.replace(/^\/?assets\/uploads\//, '');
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
