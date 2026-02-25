import { NextRequest } from 'next/server';
import { adminDb } from '@/lib/firebase/admin';
import { authenticate } from '@/lib/api/middleware';
import { successResponse, errorResponse } from '@/lib/api/response';
import { Errors } from '@/lib/api/errors';

// Définition du type pour les paramètres de route (Next.js 15)
type Params = { params: Promise<{ orgId: string }> };

export async function PATCH(req: NextRequest, { params }: Params) {
  try {
    const { orgId } = await params;
    const user = await authenticate(req);
    
    // Note : Vous pouvez ajouter ici une vérification pour savoir si l'utilisateur
    // appartient bien à cette organisation ou s'il est admin_webit.

    const body = await req.json();
    const orgRef = adminDb.collection('organizations').doc(orgId);
    const orgSnap = await orgRef.get();

    if (!orgSnap.exists) {
      throw Errors.NOT_FOUND('Organisation introuvable');
    }

    const now = new Date().toISOString();
    
    // On met à jour les données reçues + la date de modification
    await orgRef.update({
      ...body,
      updatedAt: now
    });

    const updatedData = (await orgRef.get()).data();

    return successResponse({
      id: orgId,
      ...updatedData
    });
  } catch (err) {
    return errorResponse(err);
  }
}

export async function DELETE(req: NextRequest, { params }: Params) {
  try {
    const { orgId } = await params;
    const user = await authenticate(req);
    
    // Seuls les administrateurs globaux peuvent supprimer une organisation
    if (user.role !== 'admin_webit') {
      throw Errors.FORBIDDEN('Réservé aux administrateurs');
    }

    const orgRef = adminDb.collection('organizations').doc(orgId);
    const orgSnap = await orgRef.get();

    if (!orgSnap.exists) {
      throw Errors.NOT_FOUND('Organisation introuvable');
    }

    await orgRef.delete();
    
    return successResponse({ deleted: true, id: orgId });
  } catch (err) {
    return errorResponse(err);
  }
}