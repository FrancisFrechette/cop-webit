'use client';

/**
 * Page de connexion — COP Webit
 * Email/password + Google, redirection selon le rôle.
 */

import { useState, useCallback, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  type User,
} from 'firebase/auth';
import { auth } from '@/lib/firebase/client';

type AuthClaims = { role?: string; orgIds?: string[] };

function getRedirectForUser(user: User): Promise<string> {
  return user.getIdTokenResult().then((result) => {
    const claims = (result.claims as AuthClaims) ?? {};
    const role = claims.role;
    const orgIds = Array.isArray(claims.orgIds) ? claims.orgIds : [];

    if (role === 'admin_webit') return '/admin/dashboard';
    if (role === 'chef_projet') return '/dashboard';
    const firstOrgId = orgIds[0];
    if (firstOrgId) return `/org/${firstOrgId}/dashboard`;
    return '/dashboard';
  });
}

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const registered = useMemo(
    () => searchParams.get('registered') === '1',
    [searchParams]
  );
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleEmailLogin = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setError(null);
      setLoading(true);
      try {
        const { user } = await signInWithEmailAndPassword(auth, email, password);
        const url = await getRedirectForUser(user);
        router.push(url);
      } catch (err) {
        const message =
          err && typeof err === 'object' && 'code' in err
            ? (err as { code: string }).code === 'auth/invalid-credential'
              ? 'Email ou mot de passe incorrect.'
              : (err as { message?: string }).message ?? 'Erreur de connexion.'
            : 'Erreur de connexion.';
        setError(message);
      } finally {
        setLoading(false);
      }
    },
    [email, password, router]
  );

  const handleGoogleLogin = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      const { user } = await signInWithPopup(auth, provider);
      const url = await getRedirectForUser(user);
      router.push(url);
    } catch (err) {
      const message =
        err && typeof err === 'object' && 'message' in err
          ? String((err as { message: unknown }).message)
          : 'Erreur lors de la connexion avec Google.';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [router]);

  return (
    <div className="w-full max-w-md px-6">
      <div className="text-center mb-8">
        <h1 className="text-2xl font-semibold text-zinc-900">COP Webit</h1>
        <p className="text-zinc-500 mt-1">Connectez-vous à votre compte</p>
      </div>

      <div className="bg-white rounded-xl border border-zinc-200 shadow-sm p-6">
        {registered && (
          <div
            className="mb-4 p-3 rounded-lg bg-emerald-50 text-emerald-700 text-sm"
            role="status"
          >
            Compte créé. Connectez-vous avec votre email et mot de passe.
          </div>
        )}
        {error && (
          <div
            className="mb-4 p-3 rounded-lg bg-red-50 text-red-700 text-sm"
            role="alert"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleEmailLogin} className="space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-sm font-medium text-zinc-700 mb-1">
              Email
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-3 py-2 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-zinc-400 focus:border-transparent"
              placeholder="vous@exemple.fr"
            />
          </div>
          <div>
            <label htmlFor="login-password" className="block text-sm font-medium text-zinc-700 mb-1">
              Mot de passe
            </label>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full px-3 py-2 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-zinc-400 focus:border-transparent"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 bg-zinc-900 text-white rounded-lg font-medium hover:bg-zinc-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? 'Connexion…' : 'Se connecter'}
          </button>
        </form>

        <div className="relative my-6">
          <span className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-zinc-200" />
          </span>
          <span className="relative flex justify-center text-sm text-zinc-500 bg-white px-2">
            ou
          </span>
        </div>

        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={loading}
          className="w-full py-2.5 border border-zinc-300 rounded-lg font-medium text-zinc-700 hover:bg-zinc-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden>
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            />
          </svg>
          Continuer avec Google
        </button>
      </div>

      <p className="mt-6 text-center text-sm text-zinc-500">
        Inscription sur invitation uniquement.{' '}
        <Link href="/register" className="text-zinc-700 underline hover:no-underline">
          Utiliser une invitation
        </Link>
      </p>
    </div>
  );
}
