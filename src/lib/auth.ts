import { cookies } from 'next/headers';
import crypto from 'crypto';
import prisma from './prisma';

const SESSION_COOKIE_NAME = 'htp_admin_session';
const SECRET_KEY = process.env.ADMIN_SESSION_SECRET || 'haire-trading-plc-default-secret-salt-2026';

export interface AdminSession {
  userId: string;
  email: string;
  name: string;
  role: string;
  expiresAt: number;
}

// Generate secure signed session token
export function createSessionToken(payload: { userId: string; email: string; name: string; role: string }): string {
  const expiresAt = Date.now() + 1000 * 60 * 60 * 24 * 7; // 7 days
  const data = JSON.stringify({ ...payload, expiresAt });
  const signature = crypto.createHmac('sha256', SECRET_KEY).update(data).digest('hex');
  return Buffer.from(`${data}.${signature}`).toString('base64url');
}

// Verify signed session token
export function verifySessionToken(token: string): AdminSession | null {
  try {
    const raw = Buffer.from(token, 'base64url').toString('utf-8');
    const lastDot = raw.lastIndexOf('.');
    if (lastDot === -1) return null;

    const data = raw.substring(0, lastDot);
    const signature = raw.substring(lastDot + 1);

    const expectedSignature = crypto.createHmac('sha256', SECRET_KEY).update(data).digest('hex');
    if (!crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSignature))) {
      return null;
    }

    const session: AdminSession = JSON.parse(data);
    if (Date.now() > session.expiresAt) {
      return null;
    }

    return session;
  } catch {
    return null;
  }
}

// Set session in HTTP-only cookie
export async function setAdminSessionCookie(token: string) {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });
}

// Clear session cookie
export async function clearAdminSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

// Get current admin session from cookie
export async function getAdminSession(): Promise<AdminSession | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!token) return null;

    const session = verifySessionToken(token);
    if (!session) return null;

    // Verify user still exists in DB
    const user = await prisma.user.findUnique({
      where: { id: session.userId },
      select: { id: true, email: true, name: true, role: true },
    });

    if (!user || user.role !== 'ADMIN') {
      return null;
    }

    return session;
  } catch {
    return null;
  }
}

