/**
 * Middleware API — COP Webit
 * authenticate(req) + assertOrgAccess(user, orgId) pour les API routes.
 */

import { type NextRequest } from 'next/server';
import { adminAuth } from '@/lib/firebase/admin';
import { Errors } from '@/lib/api/errors';

export interface AuthenticatedUser {
  uid: string;
  email?: string | null;
  role?: string;
  orgIds?: string[];
}

export async function authenticate(req: NextRequest): Promise<AuthenticatedUser> {
  const header = req.headers.get('Authorization');
  const token = header?.replace(/^Bearer\s+/i, '').trim();
  if (!token) {
    throw Errors.UNAUTHORIZED('Token absent');
  }

  try {
    const decoded = await adminAuth.verifyIdToken(token);
    const claims = decoded as Record<string, unknown>;
    return {
      uid: decoded.uid,
      email: decoded.email ?? null,
      role: typeof claims['role'] === 'string' ? claims['role'] : undefined,
      orgIds: Array.isArray(claims['orgIds']) ? (claims['orgIds'] as string[]) : undefined,
    };
  } catch (err) {
    if (err instanceof Error && err.message.includes('Token')) throw err;
    throw Errors.UNAUTHORIZED('Token invalide ou expiré');
  }
}

export function assertOrgAccess(user: AuthenticatedUser, orgId: string): void {
  if (user.role === 'admin_webit') return;
  if (user.orgIds?.includes(orgId)) return;
  throw Errors.FORBIDDEN('Accès à cette organisation refusé');
}

export function assertMinRole(user: AuthenticatedUser, minRole: string): void {
  const hierarchy = ['redacteur', 'approbateur', 'responsable', 'chef_projet', 'admin_webit'];
  const userIndex = hierarchy.indexOf(user.role ?? '');
  const minIndex = hierarchy.indexOf(minRole);
  if (userIndex < minIndex) {
    throw Errors.FORBIDDEN('Permissions insuffisantes');
  }
}