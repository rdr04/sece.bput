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
  { ...emptyPortfolio, slug: 'ankit-kumar-pani', year: 2025, displayName: 'Ankit Kumar Pani', portrait: '/Volunteers/Batch2025/ankitpani.jpeg', directoryOnly: true },
  { ...emptyPortfolio, slug: 'samikshya-sahoo', year: 2026, displayName: 'Samikshya Sahoo', portrait: '/Volunteers/Batch2026/Samiskhya.png', directoryOnly: true },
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
