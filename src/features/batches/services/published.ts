import 'server-only';
import type { BatchContent, Programme, PublicPortfolio } from '../types';
/** Explicitly requested directory-only records; do not query private profiles or fall back to the demo registry. */
const emptyPortfolio = {
  programme: 'BTECH' as const,
  tagline: '',
  biography: '',
  story: '',
  journey: '',
  milestones: [],
  interests: [],
  skills: [],
  projects: [],
  achievements: [],
  certifications: [],
  research: [],
  internships: [],
  experience: [],
  startup: '',
  council: '',
  community: '',
  memories: [],
  ambitions: '',
  messageToJuniors: '',
  links: [],
};
const directoryOnlyStudents: PublicPortfolio[] = [
  { ...emptyPortfolio, slug: 'rudra-prasad-dutta', year: 2024, displayName: 'Rudra Prasad Dutta', directoryOnly: true },
  { ...emptyPortfolio, slug: 'biswajit-lenka', year: 2023, displayName: 'Biswajit Lenka', directoryOnly: true },
];

export async function getPublishedBatch(year: number, programme: Programme): Promise<BatchContent> {
  return {
    year,
    programme,
    introduction: '',
    mentors: [],
    students: directoryOnlyStudents.filter(student => student.year === year && student.programme === programme),
    projects: [],
    achievements: [],
    memories: [],
    studentCount: null,
  };
}
export async function getPublishedPortfolio(year: number, slug: string): Promise<PublicPortfolio | null> {
  return directoryOnlyStudents.find(student => student.year === year && student.slug === slug) ?? null;
}
