/**
 * Types pour le module contenu — COP Webit
 * TypeScript strict, exports nommés.
 */

// ——— Types de blocs ———
export type BlockType =
  | 'hero'
  | 'rich_text'
  | 'faq'
  | 'cta'
  | 'image'
  | 'quote'
  | 'columns'
  | 'separator';

// ——— Statuts de workflow contenu ———
export type ContentStatus =
  | 'brouillon'
  | 'en_revision'
  | 'modifications_demandees'
  | 'approuve'
  | 'publie'
  | 'archive';

// ——— Type de contenu ———
export type ContentType = 'page' | 'article';

// ——— Champs dynamiques par bloc (structure variable selon BlockType) ———
export type BlockFields = Record<string, unknown>;

// ——— Bloc de contenu ———
export interface Block {
  id: string;
  type: BlockType;
  order: number;
  isGlobal: boolean;
  globalBlockId: string | null;
  fields: BlockFields;
  createdAt: string; // ISO date
  updatedAt: string; // ISO date
}

// ——— SEO (metadata) ———
export interface ContentSeo {
  title?: string;
  description?: string;
  canonicalUrl?: string;
  ogImage?: string;
  noIndex?: boolean;
  [key: string]: unknown;
}

// ——— Contenu (document principal) ———
export interface Content {
  id: string;
  title: string;
  slug: string;
  previousSlugs: string[];
  type: ContentType;
  status: ContentStatus;
  locale: string;
  authorId: string;
  authorName: string;
  assignedApprobateur: string | null;
  templateId: string | null;
  parentId: string | null;
  tags: string[];
  seoScore: number | null;
  geoScore: number | null;
  blocks: Block[];
  seo: ContentSeo;
  publishedAt: string | null; // ISO date
  scheduledAt: string | null; // ISO date
  createdAt: string; // ISO date
  updatedAt: string; // ISO date
}

// ——— Historique de workflow ———
export interface ContentHistory {
  id: string;
  contentId: string;
  status: ContentStatus;
  userId: string;
  userName: string;
  comment?: string;
  createdAt: string; // ISO date
}

// ——— Input création (champs requis pour créer un contenu) ———
export interface CreateContentInput {
  title: string;
  slug: string;
  type: ContentType;
  locale: string;
  authorId: string;
  authorName: string;
  templateId?: string | null;
  parentId?: string | null;
  tags?: string[];
  blocks?: Block[];
  seo?: Partial<ContentSeo>;
}

// ——— Input mise à jour (champs optionnels, au moins un attendu en pratique) ———
export interface UpdateContentInput {
  title?: string;
  slug?: string;
  previousSlugs?: string[];
  type?: ContentType;
  status?: ContentStatus;
  locale?: string;
  authorId?: string;
  authorName?: string;
  assignedApprobateur?: string | null;
  templateId?: string | null;
  parentId?: string | null;
  tags?: string[];
  seoScore?: number | null;
  geoScore?: number | null;
  blocks?: Block[];
  seo?: ContentSeo;
  publishedAt?: string | null;
  scheduledAt?: string | null;
}
