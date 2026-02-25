/**
 * Types SEO — COP Webit
 * TypeScript strict, exports nommés.
 */

// ——— Directives robots ———
export interface RobotsDirective {
  index: boolean;
  follow: boolean;
}

// ——— Open Graph ———
export interface OgData {
  title: string;
  description: string;
  image: string;
}

// ——— Twitter Card ———
export interface TwitterData {
  card: 'summary' | 'summary_large_image';
  title: string;
  description: string;
}

// ——— Données schema.org (JSON-LD) ———
export interface SchemaData {
  article: Record<string, unknown> | null;
  webpage: Record<string, unknown> | null;
  faqpage: Record<string, unknown> | null;
  breadcrumb: Record<string, unknown> | null;
}

// ——— Données SEO complètes ———
export interface SeoData {
  title: string;
  metaDescription: string;
  canonicalUrl: string;
  robots: RobotsDirective;
  og: OgData;
  twitter: TwitterData;
  schema: SchemaData;
  seoScore: number;
  geoScore: number;
  updatedAt: string; // ISO date
}

// ——— Résultat d’une vérification SEO individuelle ———
export interface SeoCheckResult {
  id: string;
  label: string;
  passed: boolean;
  points: number;
  maxPoints: number;
  recommendation?: string;
}

// ——— Résultat d’une analyse SEO globale ———
export interface SeoAnalysisResult {
  score: number;
  details: SeoCheckResult[];
  recommendations: string[];
}
