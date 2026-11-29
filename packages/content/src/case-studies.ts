import type { ProjectSections } from '@dev-os/shared';
import type { z } from 'zod';

type SectionsInput = z.input<typeof ProjectSections>;

/**
 * Case-study sections, keyed by project slug. Written strictly from the resume:
 * - Problem/solution/outcome restate resume facts; nothing is added.
 * - Diagrams are generalized (approved, Q8).
 * - "Key decisions" and "What I learned" stay empty until Rohit provides them (Q12):
 *   explaining *why* a decision was made would otherwise be invented.
 */
export const caseStudies: Record<string, SectionsInput> = {
  magicbox: {
    problem:
      'MagicBox is an internal recruitment platform. Its candidate onboarding and timesheet modules ran on legacy PHP, with business logic, endpoints and data models that were largely undocumented — and recruiters depend on those modules every day, so the migration could not disrupt live workflows.',
    solution:
      'Rebuild both modules as ASP.NET Core APIs with a Next.js frontend. Onboarding becomes an 8-stage pipeline — from a recruiter accepting a JobDiva offer, through document upload and verification, to the final offer email — where every handoff is restricted to the correct approver. Timesheets get their own approval workflow and status tracking.',
    architecture: {
      summary:
        'A Next.js frontend calls ASP.NET Core REST APIs backed by SQL Server. Accepted offers flow in from JobDiva, every stage transition sends a templated email, and address capture uses Google Places Autocomplete. The new modules replace their legacy PHP counterparts.',
      diagram: {
        columns: [
          {
            label: 'Users',
            nodes: [
              { label: 'Recruiters', kind: 'ACTOR' },
              { label: 'Approvers', note: 'branch head · candidate care · HR', kind: 'ACTOR' },
              { label: 'Placed candidates', note: 'timesheets', kind: 'ACTOR' },
            ],
          },
          {
            label: 'Frontend',
            nodes: [{ label: 'Next.js', note: 'TypeScript' }],
          },
          {
            label: 'API',
            nodes: [
              { label: 'ASP.NET Core APIs', note: 'onboarding pipeline · timesheets' },
              { label: 'Legacy PHP modules', note: 'being replaced', kind: 'LEGACY' },
            ],
          },
          {
            label: 'Data & integrations',
            nodes: [
              { label: 'SQL Server', kind: 'DATA' },
              { label: 'JobDiva', note: 'accepted offers', kind: 'EXTERNAL' },
              { label: 'Email notifications', note: 'per stage transition', kind: 'EXTERNAL' },
              { label: 'Google Places', note: 'address autocomplete', kind: 'EXTERNAL' },
            ],
          },
        ],
        caption:
          'Generalized view. Requests flow left to right; JobDiva data flows into onboarding.',
      },
    },
    challenges:
      'Reverse-engineering undocumented business logic, endpoints and data models from the legacy PHP code — while keeping live recruiter workflows running throughout the migration.',
    outcome: [
      'Accepted-offer data arrives straight from JobDiva — no manual re-entry of candidate details at the start of every hire.',
      'Templated emails on every stage transition remove manual follow-up between approvers.',
      'Google Places Autocomplete prevents malformed address data.',
      'Timesheet logging, approval and status tracking replace the legacy PHP flow.',
    ],
  },

  'mcp-forge': {
    problem:
      'Business data — transactions, insurance records and more — lives in databases that an AI chatbot cannot reach on its own. The goal: let a chatbot answer users’ questions with live data from those databases, without writing new code for every data source.',
    solution:
      'A configuration-driven Model Context Protocol (MCP) application. It connects to whichever database is configured and automatically exposes it as MCP tools. An external AI chatbot consumes those tools, so the LLM can turn a natural-language question into database queries and return live results in the conversation.',
    architecture: {
      summary:
        'A user asks the chatbot a question in plain language. The LLM calls tools exposed by MCP Forge, which are generated from configuration for each connected database, and the results flow back into the conversation.',
      diagram: {
        columns: [
          {
            label: 'User',
            nodes: [{ label: 'Chat user', note: 'natural-language question', kind: 'ACTOR' }],
          },
          {
            label: 'AI',
            nodes: [{ label: 'External AI chatbot', note: 'LLM + tool calling', kind: 'EXTERNAL' }],
          },
          {
            label: 'MCP server',
            nodes: [{ label: 'MCP Forge', note: 'tools generated from configuration' }],
          },
          {
            label: 'Data',
            nodes: [
              {
                label: 'Configured databases',
                note: 'transaction, insurance & other business data',
                kind: 'DATA',
              },
            ],
          },
        ],
        caption:
          'Generalized view. Questions flow right as tool calls; live data flows back to the chat.',
      },
    },
    outcome: [
      'A new data source goes live from configuration alone, with no code changes.',
      'Users get live transaction, insurance and other business data inside the chat conversation.',
    ],
  },

  'jh-eps': {
    problem:
      'A banking client exposed 56 business operations through legacy SOAP services. They needed to become REST endpoints — with business logic and data models carried over intact, secured, and documented for the other teams consuming them.',
    solution:
      'Map each SOAP operation’s business logic and data model onto REST endpoints in ASP.NET Core — 62 endpoints from 56 operations — secured with JWT authentication and role-based access control, tested with NUnit and documented in Swagger/OpenAPI.',
    architecture: {
      summary:
        'Consuming teams call an ASP.NET Core REST API that enforces JWT authentication and role-based access control on every endpoint, backed by SQL Server. The REST layer replaces the legacy SOAP operations.',
      diagram: {
        columns: [
          { label: 'Consumers', nodes: [{ label: 'Consuming teams & apps', kind: 'ACTOR' }] },
          {
            label: 'API',
            nodes: [
              { label: 'ASP.NET Core REST API', note: '62 endpoints · JWT · RBAC' },
              { label: 'SOAP services', note: '56 operations, replaced', kind: 'LEGACY' },
            ],
          },
          { label: 'Data', nodes: [{ label: 'SQL Server', kind: 'DATA' }] },
        ],
        caption:
          'Generalized view; client systems and internal details omitted for confidentiality.',
      },
    },
    outcome: [
      '56 legacy SOAP operations migrated to 62 REST endpoints.',
      'JWT authentication and role-based access control enforced across every migrated endpoint.',
      '95%+ NUnit test coverage on the migration layer.',
      'Every endpoint documented in Swagger/OpenAPI for cross-team consumption.',
    ],
  },

  genspark: {
    problem:
      'An internal department needed employees to submit expense claims and route them through approval, with claim status visible to everyone involved.',
    solution:
      'A full-stack reimbursement application: a Vue.js frontend over ASP.NET Core 8 (MVC + Web API), with a three-stage approval workflow — Employee → Manager → Finance — and real-time claim status tracking.',
    architecture: {
      summary:
        'A Vue.js frontend calls RESTful APIs on a layered ASP.NET Core 8 backend: controllers handle HTTP, services hold the approval rules, and repositories own data access to SQL Server. Authentication and RBAC cover 5 roles.',
      diagram: {
        columns: [
          {
            label: 'Users',
            nodes: [{ label: 'Employees · Managers · Finance', note: '5 roles', kind: 'ACTOR' }],
          },
          { label: 'Frontend', nodes: [{ label: 'Vue.js' }] },
          {
            label: 'Backend · ASP.NET Core 8',
            nodes: [
              { label: 'Controllers', note: 'HTTP + auth + RBAC' },
              { label: 'Services', note: 'approval routing' },
              { label: 'Repositories', note: 'data access' },
            ],
          },
          { label: 'Data', nodes: [{ label: 'SQL Server', kind: 'DATA' }] },
        ],
        caption: 'Generalized view of the layered Controller–Service–Repository backend.',
      },
    },
    outcome: [
      'Three-stage approval workflow: Employee → Manager → Finance.',
      'Authentication and role-based access control for 5 roles.',
      'REST APIs for submission, approval routing and claim status, covered by NUnit tests and documented in Swagger/OpenAPI.',
    ],
  },

  'korou-archive': {
    problem:
      'Media published on YouTube, Twitter and news platforms can change or disappear. The goal was to preserve it, along with its metadata, and make it manageable.',
    solution:
      'A Flask backend that scraped media from 3–4 sources into cloud storage, plus a user-facing web interface and an admin dashboard for managing archived content and metadata, with secure authentication.',
    architecture: {
      summary:
        'A Flask backend collects media from external platforms and stores it in cloud storage; a web interface and admin dashboard sit on top for browsing and managing the archive.',
      diagram: {
        columns: [
          {
            label: 'Sources',
            nodes: [
              { label: 'YouTube', kind: 'EXTERNAL' },
              { label: 'Twitter', kind: 'EXTERNAL' },
              { label: 'News platforms', kind: 'EXTERNAL' },
            ],
          },
          {
            label: 'Backend',
            nodes: [{ label: 'Flask archival backend', note: 'scraping + metadata' }],
          },
          {
            label: 'Storage & UI',
            nodes: [
              { label: 'Cloud storage', kind: 'DATA' },
              { label: 'Web UI + admin dashboard', note: 'secure auth' },
            ],
          },
        ],
        caption: 'Generalized view.',
      },
    },
  },

  'library-management': {
    problem: 'Digitise a library’s day-to-day operations: books, members and borrowing records.',
    solution:
      'A MERN application with JWT authentication and separate admin and student roles: RESTful APIs for catalogue management, issue/return transactions, borrowing history and overdue tracking, and a responsive React interface with search and filtering.',
    architecture: {
      summary:
        'A React frontend calls an Express/Node.js REST API secured with JWT, backed by MongoDB.',
      diagram: {
        columns: [
          { label: 'Users', nodes: [{ label: 'Admins · Students', kind: 'ACTOR' }] },
          { label: 'Frontend', nodes: [{ label: 'React.js', note: 'search & filtering' }] },
          { label: 'API', nodes: [{ label: 'Express.js / Node.js', note: 'REST · JWT · roles' }] },
          { label: 'Data', nodes: [{ label: 'MongoDB', kind: 'DATA' }] },
        ],
        caption: 'Generalized view.',
      },
    },
  },
};
