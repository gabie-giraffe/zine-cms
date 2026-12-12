import { getAllEntries, toIndex } from '../lib/entries';

export async function GET() {
  return new Response(JSON.stringify(toIndex(await getAllEntries()) /* scheduled ones too: the timeline script shows each once its date arrives */), {
    headers: { 'Content-Type': 'application/json' },
  });
}
