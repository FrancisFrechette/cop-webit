/**
 * GET /api/auth/validate-invitation?token=xxx — Valider un token d'invitation
 */

import { NextRequest } from 'next/server';
import { adminDb } from '@/lib/firebase/admin';
import { successResponse, errorResponse } from '@/lib/api/response';
import { Errors } from '@/lib/api/errors';

export async function GET(req: NextRequest) {
  try {
    const token = req.nextUrl.searchParams.get('token');
    if (!token || !token.trim()) {
      throw Errors.VALIDATION('Token manquant');
    }

    const snap = await adminDb.collection('invitations').doc(token.trim()).get();
    if (!snap.exists) throw Errors.NOT_FOUND('Invitation introuvable ou expirée');

    const data = snap.data() ?? {};
    const expiresAt = data['expiresAt'] as string | undefined;

    if (expiresAt && new Date(expiresAt) < new Date()) {
      throw Errors.VALIDATION('Invitation expirée');
    }

    if (data['status'] !== 'pending') {
      throw Errors.VALIDATION('Invitation déjà utilisée');
    }

    return successResponse({
      email: data['email'] ?? '',
      role: data['role'] ?? '',
      orgId: data['orgId'] ?? '',
      expiresAt: expiresAt ?? '',
    });
  } catch (err) {
    return errorResponse(err);
  }
}