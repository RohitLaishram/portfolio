import type { ProjectInput } from '@dev-os/shared';

/**
 * Resume-backed project content (resume version in docs/, Nov 2026).
 * Case-study `sections` are filled in Phase 2. Bracketed resume placeholders
 * are omitted, never guessed. Public naming confirmed for MagicBox, MCP Forge,
 * JH EPS and JobDiva (Q5, Q6).
 */
export const projects: ProjectInput[] = [
  {
    slug: 'magicbox',
    title: 'MagicBox',
    category: 'Recruitment platform',
    tagline: 'Migrating onboarding and timesheets from legacy PHP to ASP.NET Core and Next.js.',
    kind: 'WORK',
    positionId: 'celsior-jse',
    role: 'Full Stack',
    startDate: '2026-02',
    endDate: null,
    summary:
      'An internal recruitment platform. I’m migrating its candidate onboarding and timesheet modules from legacy PHP to ASP.NET Core APIs with a Next.js frontend, without disrupting live recruiter workflows.',
    highlights: [
      'Migrating the candidate onboarding and timesheet modules from legacy PHP to ASP.NET Core APIs with a Next.js frontend, reverse-engineering undocumented business logic, endpoints, and data models with no disruption to live recruiter workflows.',
      'Rebuilt the 8-stage onboarding pipeline — from recruiter acceptance of a JobDiva offer, through document upload and verification, to the final offer email — with stage-gated permissions restricting each handoff to the correct approver (branch head, candidate care, HR).',
      'Integrated JobDiva to pull accepted-offer data straight into onboarding, eliminating manual re-entry of candidate details at the start of every hire.',
      'Built the timesheet module for placed candidates to log and submit working hours, with an approval workflow and status tracking replacing the legacy PHP flow.',
      'Added templated email notifications on every stage transition and Google Places Autocomplete for address capture, removing manual follow-up between approvers and malformed address data.',
    ],
    stack: ['ASP.NET Core', 'Next.js', 'TypeScript', 'SQL Server'],
    featured: true,
    order: 1,
  },
  {
    slug: 'mcp-forge',
    title: 'MCP Forge',
    category: 'AI · Model Context Protocol',
    tagline: 'A config-driven MCP server that exposes any connected database to AI chatbots.',
    kind: 'WORK',
    positionId: 'celsior-jse',
    role: 'Full Stack',
    startDate: '2025-12',
    endDate: '2026-02',
    summary:
      'A configuration-driven Model Context Protocol (MCP) application: it connects to a user-configured database and exposes it as MCP tools, so an AI chatbot can answer natural-language questions with live business data.',
    highlights: [
      'Built a configuration-driven MCP application that connects to any user-configured database and automatically exposes it as MCP tools, so a new data source goes live from configuration alone with no code changes.',
      'Enabled an external AI chatbot to consume these MCP tools, letting the LLM turn a user’s natural-language question into database queries and return live transaction, insurance, and other business data in the conversation.',
      // TODO(Q2): resume has "[N] database engines (e.g. [...])" and "[read-only access / parameterised queries / per-connection permissions]" — add once confirmed.
    ],
    // TODO(Q2): resume has "[Language / Framework]" and "[Databases supported]" in the stack line.
    stack: ['Model Context Protocol (MCP)', 'LLM tool calling'],
    featured: true,
    order: 2,
  },
  {
    slug: 'jh-eps',
    title: 'JH EPS',
    category: 'API modernisation',
    tagline: '56 legacy SOAP operations migrated to 62 secured, documented REST endpoints.',
    kind: 'WORK',
    positionId: 'celsior-jse',
    role: 'Backend Engineer',
    startDate: '2025-04',
    endDate: '2025-07',
    teamSize: 5,
    clientLabel: 'Leading financial institution',
    summary:
      'A SOAP-to-REST migration for a banking client: mapping legacy business logic and data models onto REST endpoints secured with JWT and role-based access control.',
    highlights: [
      'Migrated 56 legacy SOAP operations to REST endpoints for a banking client, mapping business logic and data models.',
      // TODO(Q3): number of distinct user roles still open.
      'Enforced JWT-based authentication and role-based access control across all 62 migrated endpoints.',
      'Wrote NUnit tests reaching 95%+ coverage on the migration layer and documented every endpoint in Swagger/OpenAPI for cross-team consumption.',
    ],
    stack: ['C#', 'ASP.NET Core', 'SQL Server', 'JWT', 'RBAC', 'NUnit', 'Swagger / OpenAPI'],
    featured: true,
    order: 3,
  },
  {
    slug: 'genspark',
    title: 'Genspark',
    category: 'Workflow application',
    tagline: 'Expense reimbursement with an Employee → Manager → Finance approval workflow.',
    kind: 'WORK',
    positionId: 'celsior-jse',
    role: 'Full Stack',
    startDate: '2024-09',
    endDate: '2025-01',
    clientLabel: 'Internal department project',
    summary:
      'A full-stack employee reimbursement application for an internal department, with a three-stage approval workflow on a layered ASP.NET Core 8 backend and a Vue.js frontend.',
    highlights: [
      'Built a full-stack expense reimbursement system with a three-stage approval workflow (Employee → Manager → Finance).',
      'Implemented a layered Controller–Service–Repository backend with authentication and RBAC for 5 roles.',
      'Designed RESTful APIs for expense submission, approval routing, and real-time claim status tracking, covered by NUnit tests and documented in Swagger/OpenAPI.',
    ],
    stack: [
      'Vue.js',
      'ASP.NET Core',
      'SQL Server',
      'Layered / repository architecture',
      'RBAC',
      'NUnit',
      'Swagger / OpenAPI',
    ],
    featured: true,
    order: 4,
  },
  {
    slug: 'korou-archive',
    title: 'Content Archival Platform',
    category: 'Internship',
    tagline: 'A Flask backend that archives media from YouTube, Twitter and news sites.',
    kind: 'WORK',
    positionId: 'korou-intern',
    role: 'Software Development Intern',
    startDate: '2024-03',
    endDate: '2024-06',
    summary:
      'A content archival system built during my internship at Korou Technologies: a Flask backend that scraped and preserved media to cloud storage, plus a web interface and admin dashboard.',
    highlights: [
      'Built a Flask-based content archival backend that scraped and preserved media from 3–4 sources, including YouTube, Twitter, and news platforms, to cloud storage.',
      'Developed a user-facing web interface and admin dashboard for managing archived content and metadata, with secure authentication and real-time content management.',
    ],
    stack: ['Python', 'Flask'],
    featured: false,
    order: 5,
  },
  {
    slug: 'library-management',
    title: 'Library Management System',
    category: 'Personal project',
    tagline: 'A MERN application digitising books, members and borrowing records.',
    kind: 'PERSONAL',
    positionId: null,
    role: 'Full Stack', // TODO(Q11): confirm your share of this collaboration
    startDate: '2024-09',
    endDate: '2024-09',
    summary:
      'A full-stack MERN application digitising library operations across books, members and borrowing records, with JWT authentication and separate admin/student roles.',
    highlights: [
      'Full-stack MERN application digitising library operations across books, members, and borrowing records, with JWT authentication and separate admin/student roles.',
      'Built RESTful APIs for catalogue management, issue/return transactions, borrowing history, and overdue tracking, paired with a responsive React interface with search and filtering.',
    ],
    stack: ['MongoDB', 'Express.js', 'React.js', 'Node.js', 'JWT'],
    repoUrl: 'https://github.com/Lanthoiba123/LibraryManagement',
    featured: false,
    order: 6,
  },
];
