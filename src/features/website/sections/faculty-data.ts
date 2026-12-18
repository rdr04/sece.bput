export type FacultyMember = {
  id: string;
  name: string;
  designation: string;
  photo?: string;
  alt: string;
};

// Replace the placeholder entries and add the approved faculty portraits here.
export const facultyMembers: FacultyMember[] = [
  { id: "bikramaditya-das", name: "Dr. Bikramaditya Das", designation: "HOD, ECE", photo: "/content/hod.png", alt: "Dr. Bikramaditya Das, HOD, ECE" },
  { id: "faculty-2", name: "Faculty name 2", designation: "Professor", alt: "Faculty name 2, Professor" },
  { id: "faculty-3", name: "Faculty name 3", designation: "Associate Professor", alt: "Faculty name 3, Associate Professor" },
  { id: "faculty-4", name: "Faculty name 4", designation: "Associate Professor", alt: "Faculty name 4, Associate Professor" },
  { id: "faculty-5", name: "Faculty name 5", designation: "Assistant Professor", alt: "Faculty name 5, Assistant Professor" },
  { id: "faculty-6", name: "Faculty name 6", designation: "Assistant Professor", alt: "Faculty name 6, Assistant Professor" },
];
