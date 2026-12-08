import { getEntries, toIndex } from '../lib/entries';

export async function GET() {
  return new Response(JSON.stringify(toIndex(await getEntries())), {
    headers: { 'Content-Type': 'application/json' },
  });
}
