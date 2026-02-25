'use client';

/**
 * Page de gestion des membres d’une organisation — COP Webit
 * Liste, invite (modal), désactiver (responsable+).
 */

import { useState, useCallback, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { auth } from '@/lib/firebase/client';
import { AuthGuard } from '@/components/auth/AuthGuard';
import type { OrgMemberRole } from '@/types/organization.types';

interface Member {
  id: string;
  userId: string;
  email: string;
  role: string;
  status: string;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
}

const ROLES: { value: OrgMemberRole; label: string }[] = [
  { value: 'chef_projet', label: 'Chef de projet' },
  { value: 'responsable', label: 'Responsable' },
  { value: 'approbateur', label: 'Approbateur' },
  { value: 'redacteur', label: 'Rédacteur' },
];

function MembersContent() {
  const params = useParams();
  const router = useRouter();
  const orgId = params?.orgId as string;

  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<OrgMemberRole>('redacteur');
  const [inviteLoading, setInviteLoading] = useState(false);
  const [inviteError, setInviteError] = useState<string | null>(null);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [disablingId, setDisablingId] = useState<string | null>(null);

  const fetchMembers = useCallback(async () => {
    if (!orgId) return;
    const user = auth.currentUser;
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const token = await user.getIdToken();
      const res = await fetch(`/api/organizations/${orgId}/members`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error ?? 'Erreur');
      setMembers(data.data ?? []);
      setCurrentUserId(user.uid);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erreur chargement');
    } finally {
      setLoading(false);
    }
  }, [orgId]);

  useEffect(() => {
    const unsub = auth.onAuthStateChanged((user) => {
      if (user && orgId) {
        setCurrentUserId(user.uid);
        fetchMembers();
      } else {
        setLoading(false);
      }
    });
    return () => unsub();
  }, [orgId, fetchMembers]);

  const currentUserMember = members.find((m) => m.userId === currentUserId);
  const canManageMembers =
    currentUserMember?.role === 'responsable' ||
    currentUserMember?.role === 'chef_projet';

  const handleInvite = useCallback(async () => {
    if (!orgId || !inviteEmail.trim()) return;
    const user = auth.currentUser;
    if (!user) return;
    setInviteLoading(true);
    setInviteError(null);
    try {
      const token = await user.getIdToken();
      const res = await fetch(`/api/organizations/${orgId}/members`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ email: inviteEmail.trim(), role: inviteRole }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error ?? 'Erreur');
      setModalOpen(false);
      setInviteEmail('');
      setInviteRole('redacteur');
      fetchMembers();
    } catch (e) {
      setInviteError(e instanceof Error ? e.message : 'Erreur envoi');
    } finally {
      setInviteLoading(false);
    }
  }, [orgId, inviteEmail, inviteRole, fetchMembers]);

  const handleDisable = useCallback(
    async (userId: string) => {
      if (!orgId || !canManageMembers) return;
      const user = auth.currentUser;
      if (!user) return;
      setDisablingId(userId);
      try {
        const token = await user.getIdToken();
        const res = await fetch(
          `/api/organizations/${orgId}/members/${userId}`,
          { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } }
        );
        const data = await res.json();
        if (!data.success) throw new Error(data.error ?? 'Erreur');
        fetchMembers();
      } catch {
        setDisablingId(null);
      } finally {
        setDisablingId(null);
      }
    },
    [orgId, canManageMembers, fetchMembers]
  );

  const formatDate = (s: string | null) => {
    if (!s) return '—';
    try {
      return new Date(s).toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      });
    } catch {
      return '—';
    }
  };

  if (!orgId) {
    return (
      <div className="p-6">
        <p className="text-zinc-500">Organisation introuvable.</p>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-4xl">
      <div className="flex items-center justify-between gap-4 mb-6">
        <div>
          <Link
            href={`/org/${orgId}/settings`}
            className="text-sm text-zinc-500 hover:text-zinc-700"
          >
            ← Paramètres
          </Link>
          <h1 className="text-xl font-semibold text-zinc-900 mt-1">
            Membres
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="py-2 px-4 bg-zinc-900 text-white rounded-lg text-sm font-medium hover:bg-zinc-800"
        >
          Inviter un membre
        </button>
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-700 text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center gap-2 text-zinc-500">
          <div className="w-5 h-5 border-2 border-zinc-300 border-t-zinc-600 rounded-full animate-spin" />
          Chargement…
        </div>
      ) : (
        <div className="border border-zinc-200 rounded-xl overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="bg-zinc-50 border-b border-zinc-200">
              <tr>
                <th className="py-3 px-4 font-medium text-zinc-700">Email</th>
                <th className="py-3 px-4 font-medium text-zinc-700">Rôle</th>
                <th className="py-3 px-4 font-medium text-zinc-700">Statut</th>
                <th className="py-3 px-4 font-medium text-zinc-700">
                  Dernière connexion
                </th>
                {canManageMembers && (
                  <th className="py-3 px-4 font-medium text-zinc-700 w-24" />
                )}
              </tr>
            </thead>
            <tbody>
              {members.map((m) => (
                <tr
                  key={m.id}
                  className="border-b border-zinc-100 last:border-0 hover:bg-zinc-50/50"
                >
                  <td className="py-3 px-4">{m.email}</td>
                  <td className="py-3 px-4">{ROLES.find((r) => r.value === m.role)?.label ?? m.role}</td>
                  <td className="py-3 px-4">
                    <span
                      className={
                        m.status === 'active'
                          ? 'text-emerald-600'
                          : 'text-zinc-500'
                      }
                    >
                      {m.status === 'active' ? 'Actif' : 'Inactif'}
                    </span>
                  </td>
                  <td className="py-3 px-4">{formatDate(m.lastLoginAt)}</td>
                  {canManageMembers && (
                    <td className="py-3 px-4">
                      {m.userId !== currentUserId && m.status === 'active' && (
                        <button
                          type="button"
                          onClick={() => handleDisable(m.id)}
                          disabled={!!disablingId}
                          className="text-red-600 hover:underline text-sm disabled:opacity-50"
                        >
                          {disablingId === m.id ? '…' : 'Désactiver'}
                        </button>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
          {members.length === 0 && (
            <p className="py-8 text-center text-zinc-500">Aucun membre.</p>
          )}
        </div>
      )}

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40"
          role="dialog"
          aria-modal="true"
          aria-labelledby="invite-title"
        >
          <div className="bg-white rounded-xl shadow-lg max-w-md w-full p-6">
            <h2 id="invite-title" className="text-lg font-semibold text-zinc-900 mb-4">
              Inviter un membre
            </h2>
            {inviteError && (
              <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-700 text-sm">
                {inviteError}
              </div>
            )}
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="invite-email"
                  className="block text-sm font-medium text-zinc-700 mb-1"
                >
                  Email
                </label>
                <input
                  id="invite-email"
                  type="email"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  className="w-full px-3 py-2 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-zinc-400"
                  placeholder="collegue@exemple.fr"
                />
              </div>
              <div>
                <label
                  htmlFor="invite-role"
                  className="block text-sm font-medium text-zinc-700 mb-1"
                >
                  Rôle
                </label>
                <select
                  id="invite-role"
                  value={inviteRole}
                  onChange={(e) =>
                    setInviteRole(e.target.value as OrgMemberRole)
                  }
                  className="w-full px-3 py-2 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-zinc-400"
                >
                  {ROLES.map((r) => (
                    <option key={r.value} value={r.value}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="mt-6 flex gap-3 justify-end">
              <button
                type="button"
                onClick={() => {
                  setModalOpen(false);
                  setInviteError(null);
                }}
                className="py-2 px-4 border border-zinc-300 rounded-lg text-zinc-700 hover:bg-zinc-50"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={handleInvite}
                disabled={inviteLoading || !inviteEmail.trim()}
                className="py-2 px-4 bg-zinc-900 text-white rounded-lg font-medium hover:bg-zinc-800 disabled:opacity-50"
              >
                {inviteLoading ? 'Envoi…' : 'Envoyer l’invitation'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function OrgMembersPage() {
  return (
    <AuthGuard>
      <MembersContent />
    </AuthGuard>
  );
}
