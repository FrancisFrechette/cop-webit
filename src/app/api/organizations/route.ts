/**
 * GET  /api/organizations — Liste des orgs
 * POST /api/organizations — Créer une org (admin_webit seulement)
 */

import { NextRequest } from 'next/server';
import { adminDb } from '@/lib/firebase/admin';
import { authenticate } from '@/lib/api/middleware';
import { successResponse, errorResponse } from '@/lib/api/response';
import { Errors } from '@/lib/api/errors';
import { z } from 'zod';

const createOrgSchema = z.object({
  name: z.string().min(1, 'Nom requis'),
  slug: z.string().min(1, 'Slug requis').regex(/^[a-z0-9-]+$/, 'Slug invalide (a-z, 0-9, -)'),
  contactEmail: z.string().email('Email invalide'),
  plan: z.enum(['free', 'starter', 'pro', 'enterprise']),
});

function toIso(ts: { toMillis?: () => number } | undefined): string {
  return ts?.toMillis ? new Date(ts.toMillis()).toISOString() : '';
}

export async function GET(req: NextRequest) {
  try {
    const user = await authenticate(req);
    const orgsRef = adminDb.collection('organizations');

    if (user.role === 'admin_webit') {
      const snapshot = await orgsRef.get();
      const list = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          name: data['name'] ?? '',
          slug: data['slug'] ?? '',
          contactEmail: data['contactEmail'] ?? '',
          plan: data['plan'] ?? 'free',
          status: data['status'] ?? 'active',
          createdAt: toIso(data['createdAt']),
          updatedAt: toIso(data['updatedAt']),
        };
      });
      return successResponse(list);
    }

    if (user.orgIds?.length) {
      const orgs = await Promise.all(
        user.orgIds.map(async (id) => {
          const snap = await orgsRef.doc(id).get();
          if (!snap.exists) return null;
          const data = snap.data() ?? {};
          return {
            id: snap.id,
            name: data['name'] ?? '',
            slug: data['slug'] ?? '',
            contactEmail: data['contactEmail'] ?? '',
            plan: data['plan'] ?? 'free',
            status: data['status'] ?? 'active',
            createdAt: toIso(data['createdAt']),
            updatedAt: toIso(data['updatedAt']),
          };
        })
      );
      return successResponse(orgs.filter((o): o is NonNullable<typeof o> => o !== null));
    }

    return successResponse([]);
  } catch (err) {
    return errorResponse(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await authenticate(req);
    if (user.role !== 'admin_webit') {
      throw Errors.FORBIDDEN('Réservé aux administrateurs');
    }

    const body = await req.json() as unknown;
    const parsed = createOrgSchema.safeParse(body);
    if (!parsed.success) {
      const msg = parsed.error.flatten().formErrors?.[0] ?? 'Données invalides';
      throw Errors.VALIDATION(String(msg));
    }

    const { name, slug, contactEmail, plan } = parsed.data;

    const orgsRef = adminDb.collection('organizations');
    const slugSnap = await orgsRef.where('slug', '==', slug).get();
    if (!slugSnap.empty) {
      throw Errors.CONFLICT('Une organisation avec ce slug existe déjà');
    }

    const now = new Date().toISOString();
    const docRef = await orgsRef.add({
      name,
      slug,
      contactEmail,
      plan,
      status: 'active',
      createdAt: now,
      updatedAt: now,
    });

    return successResponse({ id: docRef.id, name, slug, contactEmail, plan, status: 'active', createdAt: now, updatedAt: now }, 201);
  } catch (err) {
    return errorResponse(err);
  }
}