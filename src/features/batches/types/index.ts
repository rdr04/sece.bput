export type Programme = 'BTECH' | 'DUAL';
export type PublicationState = 'draft' | 'submitted' | 'published' | 'withdrawn';
export interface Entry { id: string; title: string; description: string; image?: string; url?: string }
export interface Memory { id: string; src: string; caption: string; kind: 'image' | 'video' }
/** Public projection only. Never add eligibility, auth or contact identifiers here. */
export interface PublicPortfolio {
  /** Only supplied by the isolated, unapproved development preview. */
  previewYearLabel?: string;
  /** Listed by request while the full portfolio remains unpublished. */
  directoryOnly?: boolean;
  slug: string; year: number; programme: Programme; displayName: string; tagline: string;
  portrait?: string; biography: string; story: string; journey: string;
  milestones: { year: number; title: string; description: string }[];
  interests: string[]; skills: string[]; projects: Entry[]; achievements: Entry[];
  certifications: Entry[]; research: Entry[]; internships: Entry[]; experience: Entry[];
  startup: string; council: string; community: string; memories: Memory[];
  ambitions: string; messageToJuniors: string;
  links: { label: string; url: string }[];
}
export interface BatchContent {
  year: number; programme: Programme; introduction: string; officialPhoto?: string;
  mentors: { name: string; role: string }[]; students: PublicPortfolio[];
  projects: Entry[]; achievements: Entry[]; memories: Memory[];
  /** Institution-approved aggregate; null means not yet supplied, not zero students. */
  studentCount: number | null;
}
export interface PortfolioDraft extends PublicPortfolio { state: PublicationState; consent: boolean }
export interface EligibilityRow { registration_number: string; full_name: string }
export interface ImportPreview { rows: EligibilityRow[]; errors: string[]; existing: number }
/** Implement against Phase 02's permanent profiles.id; never create another login. */
export interface LegacyManagementService {
  previewImport(year: number, programme: Programme, csv: string): Promise<ImportPreview>;
  confirmImport(previewToken: string): Promise<{ importId: string; created: number; preserved: number }>;
  getOwnDraft(): Promise<PortfolioDraft>;
  saveOwnDraft(draft: PortfolioDraft): Promise<void>;
  submitOwnPortfolio(): Promise<void>;
  withdrawOwnPortfolio(): Promise<void>;
}
