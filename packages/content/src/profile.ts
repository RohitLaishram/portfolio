import type { Profile } from '@dev-os/shared';

// Source: resume (Nov 2026). Open questions refer to docs/README.md.
export const profile: Profile = {
  name: 'Rohit Laishram',
  role: 'Full Stack Developer',
  headline: 'I modernise legacy systems and build AI-powered software.',
  shortBio:
    'Two years shipping production web apps and REST APIs at Celsior Technologies — .NET/C#, Node.js, React/Next.js, and LLM-backed tools.',
  about: [
    'I’m a Full Stack Developer with 2 years of experience shipping production web applications and REST APIs at Celsior Technologies. I work on the backend in .NET/C# and Node.js, and on the frontend in React/Next.js and Vue.js.',
    'My recent work centres on LLM-backed products: a config-driven Model Context Protocol (MCP) platform that lets AI chatbots query any connected database, alongside legacy-to-modern migrations (PHP to ASP.NET Core, SOAP to REST) for enterprise and financial clients.',
  ],
  location: 'Delhi, India', // TODO(Q16): confirm label ("Delhi NCR"?)
  availability: null, // TODO(Q17): e.g. "Open to opportunities"; null hides the indicator
  email: 'laishramrohit15@gmail.com', // TODO(Q15): confirm public email
  socialLinks: [
    { label: 'GitHub', url: 'https://github.com/RohitLaishram' },
    // TODO(Q14): LinkedIn URL
  ],
  resumeUrl: '/resume/rohit-laishram-resume.pdf', // TODO: add PDF once resume placeholders (Q1–Q4) are fixed
  resumeUpdated: '2026-11',
  currentlyLearning: [], // TODO(Q12)
  yearsExperience: 2,
};
