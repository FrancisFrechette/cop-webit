'use client';

/**
 * AuthGuard — COP Webit
 * Vérifie l’état d’auth Firebase et redirige si non connecté ou rôle insuffisant.
 */

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '@/lib/firebase/client';

type AuthClaims = { role?: string; orgIds?: string[] };

export interface AuthGuardProps {
  children: React.ReactNode;
  /** Si défini, redirige vers /login si l’utilisateur n’a pas ce rôle (ou un rôle supérieur). */
  requiredRole?: string;
}

const ROLES_ORDER: Record<string, number> = {
  admin_webit: 4,
  chef_projet: 3,
  responsable: 2,
  approbateur: 1,
  redacteur: 0,
};

function hasRequiredRole(userRole: string | undefined, required: string): boolean {
  const userLevel = ROLES_ORDER[userRole ?? ''] ?? -1;
  const requiredLevel = ROLES_ORDER[required] ?? 0;
  return userLevel >= requiredLevel;
}

export function AuthGuard({ children, requiredRole }: AuthGuardProps) {
  const router = useRouter();
  const [status, setStatus] = useState<'checking' | 'allowed' | 'denied'>('checking');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        router.replace('/login');
        setStatus('denied');
        return;
      }
      if (!requiredRole) {
        setStatus('allowed');
        return;
      }
      try {
        const result = await user.getIdTokenResult();
        const claims = (result.claims as AuthClaims) ?? {};
        const role = claims.role;
        if (hasRequiredRole(role, requiredRole)) {
          setStatus('allowed');
        } else {
          router.replace('/login');
          setStatus('denied');
        }
      } catch {
        router.replace('/login');
        setStatus('denied');
      }
    });
    return () => unsubscribe();
  }, [router, requiredRole]);

  if (status === 'checking' || status === 'denied') {
    return (
      <div className="min-h-[40vh] flex flex-col items-center justify-center gap-4">
        <div
          className="w-10 h-10 border-2 border-zinc-300 border-t-zinc-700 rounded-full animate-spin"
          aria-hidden
        />
        <p className="text-zinc-500 text-sm">Vérification de l’accès…</p>
      </div>
    );
  }

  return <>{children}</>;
}
