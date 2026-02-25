/**
 * Types dashboard — COP Webit
 * TypeScript strict, exports nommés.
 */

import type { ContentStatus, ContentType } from '@/types/content.types';

// ——— Élément d’activité récente ———
export interface ActivityItem {
  id: string;
  type: string;
  contentId: string;
  contentTitle: string;
  userName: string;
  timestamp: Date;
}

// ——— Contenu en tête (top contenu) ———
export interface TopContentItem {
  id: string;
  title: string;
  type: ContentType;
  status: ContentStatus;
  seoScore: number | null;
  geoScore: number | null;
  slug: string;
}

// ——— Production mensuelle ———
export interface MonthlyOutput {
  month: string; // format 'YYYY-MM'
  published: number;
  created: number;
}

// ——— Stats par organisation (admin) ———
export interface OrgBreakdownItem {
  id: string;
  name: string;
  status: 'active' | 'suspended';
  memberCount: number;
  contentCount: number;
  avgSeoScore: number | null;
  lastActivity: Date | null;
}

// ——— Stats du dashboard (org / responsable) ———
export interface DashboardStats {
  totalContent: number;
  publishedContent: number;
  pendingReview: number;
  draftContent: number;
  avgSeoScore: number | null;
  avgGeoScore: number | null;
  contentByStatus: Record<ContentStatus, number>;
  contentByType: { page: number; article: number };
  recentActivity: ActivityItem[];
  topContent: TopContentItem[];
  monthlyOutput: MonthlyOutput[];
}

// ——— Stats admin (plateforme) ———
export interface AdminStats {
  totalOrganizations: number;
  activeOrganizations: number;
  totalUsers: number;
  totalContent: number;
  aiUsageThisMonth: number;
  orgBreakdown: OrgBreakdownItem[];
}
