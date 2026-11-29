import type { SkillGroup } from '@dev-os/shared';

/**
 * Grouped by capability (docs/02-design.md §3.6). Levels describe where a skill
 * was used according to the resume — PRODUCTION: professional work bullets,
 * PROJECT: internship/personal project, FAMILIAR: listed without a project.
 */
export const skillGroups: SkillGroup[] = [
  {
    id: 'backend',
    name: 'Backend & APIs',
    description: 'Services, business logic and the APIs other teams build on.',
    order: 1,
    skills: [
      { name: 'C#', level: 'PRODUCTION' },
      { name: 'ASP.NET Core', level: 'PRODUCTION' },
      { name: 'Node.js', level: 'PRODUCTION' },
      { name: 'Python', level: 'PRODUCTION' },
      { name: 'Express.js', level: 'PROJECT' },
      { name: 'Flask', level: 'PROJECT' },
    ],
  },
  {
    id: 'frontend',
    name: 'Frontend',
    description: 'Typed, component-driven interfaces.',
    order: 2,
    skills: [
      { name: 'TypeScript', level: 'PRODUCTION' },
      { name: 'JavaScript', level: 'PRODUCTION' },
      { name: 'React.js', level: 'PRODUCTION' },
      { name: 'Next.js', level: 'PRODUCTION' },
      { name: 'Vue.js', level: 'PRODUCTION' },
      { name: 'HTML5', level: 'PRODUCTION' },
      { name: 'CSS3', level: 'PRODUCTION' },
    ],
  },
  {
    id: 'ai',
    name: 'AI & Agents',
    description: 'LLM integration, tool calling and the Model Context Protocol.',
    order: 3,
    skills: [
      { name: 'Model Context Protocol (MCP)', level: 'PRODUCTION' },
      { name: 'OpenAI API', level: 'PRODUCTION' },
      { name: 'Azure OpenAI', level: 'PRODUCTION' },
      { name: 'Azure AI Foundry', level: 'PRODUCTION' },
      { name: 'Claude API', level: 'PRODUCTION' },
      { name: 'LLM tool calling', level: 'PRODUCTION' },
      { name: 'Prompt engineering', level: 'PRODUCTION' },
    ],
  },
  {
    id: 'architecture',
    name: 'Architecture & Security',
    description: 'Structuring systems so they stay testable and secure.',
    order: 4,
    skills: [
      { name: 'REST API design', level: 'PRODUCTION' },
      { name: 'SOAP-to-REST migration', level: 'PRODUCTION' },
      { name: 'Layered / repository architecture', level: 'PRODUCTION' },
      { name: 'JWT', level: 'PRODUCTION' },
      { name: 'RBAC', level: 'PRODUCTION' },
    ],
  },
  {
    id: 'data',
    name: 'Data',
    description: 'Relational and document databases.',
    order: 5,
    skills: [
      { name: 'SQL Server', level: 'PRODUCTION' },
      { name: 'MongoDB', level: 'PROJECT' },
      { name: 'MySQL', level: 'FAMILIAR' },
    ],
  },
  {
    id: 'cloud',
    name: 'Cloud',
    description: 'Where the software runs.',
    order: 6,
    skills: [
      { name: 'Microsoft Azure', level: 'PRODUCTION' },
      { name: 'Azure Blob Storage', level: 'PRODUCTION' },
      { name: 'Google Cloud Platform', level: 'FAMILIAR' },
    ],
  },
  {
    id: 'quality',
    name: 'Quality & Tooling',
    description: 'Testing, documentation and the daily toolchain.',
    order: 7,
    skills: [
      { name: 'NUnit', level: 'PRODUCTION' },
      { name: 'Swagger / OpenAPI', level: 'PRODUCTION' },
      { name: 'Postman', level: 'FAMILIAR' },
      { name: 'Git', level: 'FAMILIAR' },
      { name: 'GitHub', level: 'FAMILIAR' },
      { name: 'GitLab', level: 'FAMILIAR' },
      { name: 'GitHub Copilot', level: 'FAMILIAR' },
    ],
  },
  {
    id: 'familiar',
    name: 'Also familiar',
    description: 'Languages I’ve worked with outside my main stack.',
    order: 8,
    skills: [{ name: 'Go', level: 'FAMILIAR' }],
  },
];
