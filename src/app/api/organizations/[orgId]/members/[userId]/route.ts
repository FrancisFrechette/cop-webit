/**
 * GET    /api/organizations/[orgId]/members/[userId] — Détail membre
 * PATCH  /api/organizations/[orgId]/members/[userId] — Modifier rôle/statut
 * DELETE /api/organizations/[orgId]/members/[userId] — Retirer un membre
 */

import { NextRequest } from 'next/server';
import { adminDb } from '@/lib/firebase/admin';
import { authenticate, assertOrgAccess } from '@/lib/api/middleware';
import { successResponse, errorResponse } from '@/lib/api/response';
import { Errors } from '@/lib/api/errors';
import { z } from 'zod';

const updateMemberSchema = z.object({
  role: z.enum(['redacteur', 'responsable', 'approbateur', 'chef_projet']).optional(),
  status: z.enum(['active', 'suspended']).optional(),
});

type Params = { params: Promise<{ orgId: string; userId: string }> };

export async function GET(req: NextRequest, { params }: Params) {
  try {
    const { orgId, userId } = await params;
    const user = await authenticate(req);
    assertOrgAccess(user, orgId);

    const snap = await adminDb.collection('organizations').doc(orgId).collection('members').doc(userId).get();
    if (!snap.exists) throw Errors.NOT_FOUND('Membre introuvable');

    const data = snap.data() ?? {};
    const ts = data['lastLogin'] as { toMillis?: () => number } | undefined;
    return successResponse({
      id: snap.id,
      email: data['email'] ?? '',
      role: data['role'] ?? '',
      status: data['status'] ?? 'active',
      lastLogin: ts?.toMillis ? new Date(ts.toMillis()).toISOString() : null,
    });
  } catch (err) {
    return errorResponse(err);
  }
}

export async function PATCH(req: NextRequest, { params }: Params) {
  try {
    const { orgId, userId } = await params;
    const user = await authenticate(req);
    assertOrgAccess(user, orgId);

    const canManage = ['responsable', 'chef_projet', 'admin_webit'];
    if (!canManage.includes(user.role ?? '')) {
      throw Errors.FORBIDDEN('Permissions insuffisantes');
    }

    const body = await req.json() as unknown;
    const parsed = updateMemberSchema.safeParse(body);
    if (!parsed.success) {
      throw Errors.VALIDATION(parsed.error.flatten().formErrors?.[0] ?? 'Données invalides');
    }

    const memberRef = adminDb.collection('organizations').doc(orgId).collection('members').doc(userId);
    const snap = await memberRef.get();
    if (!snap.exists) throw Errors.NOT_FOUND('Membre introuvable');

    const updates: Record<string, unknown> = { updatedAt: new Date().toISOString() };
    if (parsed.data.role !== undefined) updates['role'] = parsed.data.role;
    if (parsed.data.status !== undefined) updates['status'] = parsed.data.status;

    await memberRef.update(updates);

    const updated = (await memberRef.get()).data() ?? {};
    return successResponse({
      id: userId,
      email: updated['email'] ?? '',
      role: updated['role'] ?? '',
      status: updated['status'] ?? 'active',
    });
  } catch (err) {
    return errorResponse(err);
  }
}

export async function DELETE(req: NextRequest, { params }: Params) {
  try {
    const { orgId, userId } = await params;
    const user = await authenticate(req);
    assertOrgAccess(user, orgId);

    const canManage = ['responsable', 'chef_projet', 'admin_webit'];
    if (!canManage.includes(user.role ?? '')) {
      throw Errors.FORBIDDEN('Permissions insuffisantes');
    }

    // Un membre ne peut pas se supprimer lui-même sauf si c'est lui
    const memberRef = adminDb.collection('organizations').doc(orgId).collection('members').doc(userId);
    const snap = await memberRef.get();
    if (!snap.exists) throw Errors.NOT_FOUND('Membre introuvable');

    await memberRef.delete();
    return successResponse({ deleted: true });
  } catch (err) {
    return errorResponse(err);
  }
}