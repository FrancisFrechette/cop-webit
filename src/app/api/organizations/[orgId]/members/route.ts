import { NextRequest } from 'next/server';
import { adminDb } from '@/lib/firebase/admin';
import { authenticate } from '@/lib/api/middleware';
import { successResponse, errorResponse } from '@/lib/api/response';
import { OrgMember } from '@/types/organization.types';

export async function GET(
  req: NextRequest,
  { params }: { params: { orgId: string } }
) {
  try {
    await authenticate(req);
    const { orgId } = params;

    const snapshot = await adminDb
      .collection('organizations')
      .doc(orgId)
      .collection('members')
      .get();

    const members = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as OrgMember[];

    return successResponse(members);
  } catch (err) {
    return errorResponse(err);
  }
}
