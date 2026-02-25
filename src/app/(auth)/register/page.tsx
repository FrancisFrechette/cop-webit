'use client';

/**
 * Page d’inscription sur invitation — COP Webit
 * Token en query (?token=xxx), validation API, formulaire nom + mot de passe.
 */

import { useState, useCallback, useEffect, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { auth } from '@/lib/firebase/client';

type ValidateState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'valid'; email: string }
  | { status: 'invalid' }
  | { status: 'error'; message: string };

export default function RegisterPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = useMemo(
    () => searchParams.get('token')?.trim() ?? '',
    [searchParams]
  );

  const [validateState, setValidateState] = useState<ValidateState>({ status: 'idle' });
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!token) {
      setValidateState({ status: 'invalid' });
      return;
    }
    setValidateState({ status: 'loading' });
    fetch(`/api/auth/validate-invitation?token=${encodeURIComponent(token)}`)
      .then((res) => res.json())
      .then((body: { success?: boolean; data?: { valid?: boolean; email?: string } }) => {
        const data = body.data;
        if (body.success && data?.valid === true && typeof data.email === 'string') {
          setValidateState({ status: 'valid', email: data.email });
        } else {
          setValidateState({ status: 'invalid' });
        }
      })
      .catch(() => {
        setValidateState({ status: 'error', message: 'Impossible de valider l’invitation.' });
      });
  }, [token]);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (validateState.status !== 'valid') return;
      if (password !== confirm) {
        setSubmitError('Les mots de passe ne correspondent pas.');
        return;
      }
      if (password.length < 6) {
        setSubmitError('Le mot de passe doit contenir au moins 6 caractères.');
        return;
      }
      setSubmitError(null);
      setLoading(true);
      try {
        const { user } = await createUserWithEmailAndPassword(
          auth,
          validateState.email,
          password
        );
        if (name.trim()) {
          await updateProfile(user, { displayName: name.trim() });
        }
        router.push('/login?registered=1');
      } catch (err) {
        const message =
          err && typeof err === 'object' && 'code' in err
            ? (err as { code: string }).code === 'auth/email-already-in-use'
              ? 'Cet email est déjà utilisé.'
              : (err as { message?: string }).message ?? 'Erreur lors de l’inscription.'
            : 'Erreur lors de l’inscription.';
        setSubmitError(message);
      } finally {
        setLoading(false);
      }
    },
    [validateState, password, confirm, name, router]
  );

  if (validateState.status === 'idle' || validateState.status === 'loading') {
    return (
      <div className="w-full max-w-md px-6 flex flex-col items-center justify-center gap-4">
        <div className="w-8 h-8 border-2 border-zinc-300 border-t-zinc-700 rounded-full animate-spin" />
        <p className="text-zinc-500 text-sm">Vérification de l’invitation…</p>
      </div>
    );
  }

  if (validateState.status === 'invalid' || validateState.status === 'error') {
    return (
      <div className="w-full max-w-md px-6">
        <div className="bg-white rounded-xl border border-zinc-200 shadow-sm p-6 text-center">
          <h1 className="text-xl font-semibold text-zinc-900">Invitation invalide</h1>
          <p className="mt-2 text-zinc-500 text-sm">
            {validateState.status === 'error'
              ? validateState.message
              : 'Ce lien d’invitation est invalide ou a expiré.'}
          </p>
          <Link
            href="/login"
            className="mt-6 inline-block text-zinc-700 underline hover:no-underline text-sm"
          >
            Retour à la connexion
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md px-6">
      <div className="text-center mb-8">
        <h1 className="text-2xl font-semibold text-zinc-900">COP Webit</h1>
        <p className="text-zinc-500 mt-1">Créer votre compte</p>
      </div>

      <div className="bg-white rounded-xl border border-zinc-200 shadow-sm p-6">
        <p className="text-sm text-zinc-600 mb-4">
          Inscription pour <strong>{validateState.email}</strong>
        </p>

        {submitError && (
          <div
            className="mb-4 p-3 rounded-lg bg-red-50 text-red-700 text-sm"
            role="alert"
          >
            {submitError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="register-name" className="block text-sm font-medium text-zinc-700 mb-1">
              Nom
            </label>
            <input
              id="register-name"
              type="text"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-zinc-400 focus:border-transparent"
              placeholder="Votre nom"
            />
          </div>
          <div>
            <label htmlFor="register-password" className="block text-sm font-medium text-zinc-700 mb-1">
              Mot de passe
            </label>
            <input
              id="register-password"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              className="w-full px-3 py-2 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-zinc-400 focus:border-transparent"
              placeholder="••••••••"
            />
          </div>
          <div>
            <label htmlFor="register-confirm" className="block text-sm font-medium text-zinc-700 mb-1">
              Confirmer le mot de passe
            </label>
            <input
              id="register-confirm"
              type="password"
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              required
              minLength={6}
              className="w-full px-3 py-2 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-zinc-400 focus:border-transparent"
              placeholder="••••••••"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 bg-zinc-900 text-white rounded-lg font-medium hover:bg-zinc-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? 'Création du compte…' : 'Créer mon compte'}
          </button>
        </form>
      </div>

      <p className="mt-6 text-center text-sm text-zinc-500">
        <Link href="/login" className="text-zinc-700 underline hover:no-underline">
          Déjà un compte ? Se connecter
        </Link>
      </p>
    </div>
  );
}
