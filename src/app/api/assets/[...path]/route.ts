import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  try {
    const { path: segments } = await params;
    const requestedPath = segments.join('/');

    // Scoped root directory for uploads
    const baseDir = process.env.CPANEL_UPLOAD_DIRECTORY || path.join(process.cwd(), 'public', 'assets', 'uploads');
    const targetFile = path.resolve(path.join(baseDir, requestedPath));

    if (!targetFile.startsWith(path.resolve(baseDir))) {
      return new NextResponse('Access Denied', { status: 403 });
    }

    if (!fs.existsSync(targetFile)) {
      return new NextResponse('File Not Found', { status: 404 });
    }

    const stat = await fs.promises.stat(targetFile);
    if (!stat.isFile()) {
      return new NextResponse('Not a file', { status: 400 });
    }

    const ext = path.extname(targetFile).toLowerCase();
    const mimeMap: Record<string, string> = {
      '.webp': 'image/webp',
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.png': 'image/png',
      '.svg': 'image/svg+xml',
      '.avif': 'image/avif',
      '.pdf': 'application/pdf',
    };

    const contentType = mimeMap[ext] || 'application/octet-stream';
    const buffer = await fs.promises.readFile(targetFile);

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Content-Length': stat.size.toString(),
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  } catch (error) {
    console.error('Asset Serving Error:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}
