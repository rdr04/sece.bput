import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
const allowed = new Set(['academic.js','student.js','software.js','student-agents.js','tables.js']);
export async function GET(_request: Request, {params}: {params: Promise<{name: string}>}) {
  const {name} = await params;
  if (process.env.NODE_ENV !== 'development' || !allowed.has(name)) return new Response(null, {status: 404});
  return new Response(await readFile(join(process.cwd(), 'src/features/legacy-demo', name)), {headers: {'Content-Type': 'text/javascript', 'Cache-Control': 'no-store'}});
}
