import 'server-only';
import { existsSync } from 'node:fs';
import path from 'node:path';

/** True when the resume PDF referenced by the profile exists in /public (checked at build time). */
export function isResumePdfAvailable(resumeUrl: string): boolean {
  if (!resumeUrl.startsWith('/')) return false;
  return existsSync(path.join(process.cwd(), 'public', resumeUrl));
}
