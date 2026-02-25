export type OrgPlan = 'free' | 'starter' | 'pro' | 'enterprise';
export type OrgStatus = 'active' | 'suspended';
export type OrgMemberRole = 'redacteur' | 'approbateur' | 'responsable' | 'chef_projet' | 'admin_webit';
export type OrgMemberStatus = 'active' | 'suspended';

export interface Organization {
  id: string;
  name: string;
  slug: string;
  contactEmail: string;
  plan: OrgPlan;
  status: OrgStatus;
  createdAt: string;
  updatedAt: string;
}

export interface OrgMember {
  id: string;
  email: string;
  role: OrgMemberRole;
  status: OrgMemberStatus;
  lastLogin: string | null;
}
