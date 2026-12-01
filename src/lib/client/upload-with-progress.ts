export interface UploadProgressEvent {
  loadedBytes: number;
  totalBytes: number;
  percent: number; // 0..100 (0..85 during browser transfer, 90..99 during remote cPanel write, 100 on completion)
  phase: 'transferring' | 'processing' | 'done';
}

/**
 * Uploads multipart FormData via XMLHttpRequest to capture real browser-to-server byte progress.
 */
export function uploadFormDataWithProgress<T = unknown>(
  url: string,
  formData: FormData,
  onProgress?: (event: UploadProgressEvent) => void
): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', url, true);

    xhr.upload.addEventListener('progress', (e) => {
      if (!onProgress) return;
      if (e.lengthComputable && e.total > 0) {
        const scaled = Math.min(85, Math.max(1, Math.round((e.loaded / e.total) * 85)));
        onProgress({
          loadedBytes: e.loaded,
          totalBytes: e.total,
          percent: scaled,
          phase: 'transferring',
        });
      }
    });

    xhr.upload.addEventListener('load', () => {
      onProgress?.({
        loadedBytes: 1,
        totalBytes: 1,
        percent: 92,
        phase: 'processing',
      });
    });

    xhr.addEventListener('load', () => {
      let data: Record<string, unknown> = {};
      try {
        data = JSON.parse(xhr.responseText || '{}') as Record<string, unknown>;
      } catch {
        reject(new Error(`Server returned invalid response (HTTP ${xhr.status}).`));
        return;
      }

      if (xhr.status >= 200 && xhr.status < 300) {
        onProgress?.({
          loadedBytes: 1,
          totalBytes: 1,
          percent: 100,
          phase: 'done',
        });
        resolve(data as T);
      } else {
        const msg =
          typeof data.error === 'string' && data.error
            ? data.error
            : `Upload failed with HTTP ${xhr.status}.`;
        reject(new Error(msg));
      }
    });

    xhr.addEventListener('error', () => {
      reject(new Error('Network error occurred during image upload.'));
    });

    xhr.addEventListener('abort', () => {
      reject(new Error('Image upload was cancelled.'));
    });

    xhr.send(formData);
  });
}

export function formatBytesCompact(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
