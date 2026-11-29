import type { Certification, Education, Organization, Position } from '@dev-os/shared';

export const organizations: Organization[] = [
  { id: 'celsior', name: 'Celsior Technologies', location: 'Noida, Uttar Pradesh' },
  { id: 'korou', name: 'Korou Technologies', location: 'Imphal, Manipur' },
];

export const positions: Position[] = [
  {
    id: 'celsior-jse',
    organizationId: 'celsior',
    title: 'Junior Software Engineer',
    type: 'FULL_TIME',
    startDate: '2024-09',
    endDate: null,
    highlights: [],
    order: 1,
  },
  {
    id: 'korou-intern',
    organizationId: 'korou',
    title: 'Software Development Intern',
    type: 'INTERNSHIP',
    startDate: '2024-03',
    endDate: '2024-06',
    highlights: [
      'Built a Flask-based content archival backend that scraped and preserved media from 3–4 sources, including YouTube, Twitter, and news platforms, to cloud storage.',
      'Developed a user-facing web interface and admin dashboard for managing archived content and metadata, with secure authentication and real-time content management.',
    ],
    order: 2,
  },
];

export const education: Education[] = [
  {
    institution: 'Manipur Technical University',
    degree: 'B.Tech in Computer Science & Engineering',
    location: 'Imphal, Manipur',
    startDate: '2020-08',
    endDate: '2024-08',
    grade: 'CGPA 7.51 / 10',
    showGrade: false,
  },
];

// TODO(Q13): issue date, credential ID and verification URL.
export const certifications: Certification[] = [
  { name: 'Oracle Cloud Infrastructure AI Foundations Associate', issuer: 'Oracle', order: 1 },
];
