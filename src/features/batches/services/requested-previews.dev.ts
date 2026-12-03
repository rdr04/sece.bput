import type { PublicPortfolio } from '../types';
/** Requester-supplied labels, unapproved. Import only behind the development route guard. */
const empty = { programme: 'BTECH' as const, tagline: '', biography: '', story: '', journey: '', milestones: [], interests: [], skills: [], projects: [], achievements: [], certifications: [], research: [], internships: [], experience: [], startup: '', community: '', memories: [], ambitions: '', messageToJuniors: '', links: [] };
export const requestedPreviews: PublicPortfolio[] = [
  { ...empty, slug: 'rudra-prasad-dutta', year: 2024, displayName: 'Rudra Prasad Dutta', council: 'Technical Secretary', previewYearLabel: '3rd year' },
  { ...empty, slug: 'biswajit-lenka', year: 2023, displayName: 'Biswajit Lenka', council: 'General Secretary', previewYearLabel: 'Final year' },
];
