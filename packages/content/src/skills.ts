import type { SkillGroupInput } from '@dev-os/shared';

/**
 * Grouped by capability (docs/02-design.md §3.6). Levels are derived from the
 * projects that use each skill (see deriveSkillLevel). An explicit level is set
 * only where the resume summary itself claims professional use
 * ("Backend in .NET/C# and Node.js, frontend in React/Next.js and Vue.js").
 */
export const skillGroups: SkillGroupInput[] = [
  {
    id: 'backend',
    name: 'Backend & APIs',
    description: 'Services, business logic and the APIs other teams build on.',
    order: 1,
    skills: [
      { name: 'C#' },
      { name: 'ASP.NET Core' },
      { name: 'Node.js', level: 'PRODUCTION' },
      { name: 'Python' },
      { name: 'Express.js' },
      { name: 'Flask' },
    ],
  },
  {
    id: 'frontend',
    name: 'Frontend',
    description: 'Typed, component-driven interfaces.',
    order: 2,
    skills: [
      { name: 'TypeScript' },
      { name: 'JavaScript', level: 'PRODUCTION' },
      { name: 'React.js', level: 'PRODUCTION' },
      { name: 'Next.js' },
      { name: 'Vue.js' },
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
      { name: 'Model Context Protocol (MCP)' },
      { name: 'OpenAI API' },
      { name: 'Azure OpenAI' },
      { name: 'Azure AI Foundry' },
      { name: 'Claude API' },
      { name: 'LLM tool calling' },
      { name: 'Prompt engineering' },
    ],
  },
  {
    id: 'architecture',
    name: 'Architecture & Security',
    description: 'Structuring systems so they stay testable and secure.',
    order: 4,
    skills: [
      { name: 'REST API design' },
      { name: 'SOAP-to-REST migration' },
      { name: 'Layered / repository architecture' },
      { name: 'JWT' },
      { name: 'RBAC' },
    ],
  },
  {
    id: 'data',
    name: 'Data',
    description: 'Relational and document databases.',
    order: 5,
    skills: [{ name: 'SQL Server' }, { name: 'MongoDB' }, { name: 'MySQL' }],
  },
  {
    id: 'cloud',
    name: 'Cloud',
    description: 'Where the software runs.',
    order: 6,
    skills: [
      { name: 'Microsoft Azure' },
      { name: 'Azure Blob Storage' },
      { name: 'Google Cloud Platform' },
    ],
  },
  {
    id: 'quality',
    name: 'Quality & Tooling',
    description: 'Testing, documentation and the daily toolchain.',
    order: 7,
    skills: [
      { name: 'NUnit' },
      { name: 'Swagger / OpenAPI' },
      { name: 'Postman' },
      { name: 'Git' },
      { name: 'GitHub' },
      { name: 'GitLab' },
      { name: 'GitHub Copilot' },
    ],
  },
  {
    id: 'familiar',
    name: 'Also familiar',
    description: 'Languages I’ve worked with outside my main stack.',
    order: 8,
    skills: [{ name: 'Go' }],
  },
];
