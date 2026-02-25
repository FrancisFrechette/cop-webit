/**
 * Layout racine — COP Webit
 */

import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'COP Webit',
  description: 'Plateforme de gestion de contenu',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr">
      <body className="antialiased">{children}</body>
    </html>
  );
}
