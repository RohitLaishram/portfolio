import { buildOsIndex } from '@/lib/os/build-index';

/** Static JSON for the terminal and command palette; generated at build time. */
export const dynamic = 'force-static';

export async function GET() {
  return Response.json(await buildOsIndex());
}
