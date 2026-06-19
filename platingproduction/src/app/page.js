import Dashboard from '@/components/Dashboard';
import { fetchProductionData } from '@/lib/googleSheets';
import { MONTHS } from '@/lib/sheetConfig';

// Default to June 2026 (most recent)
const DEFAULT_GID = MONTHS[MONTHS.length - 1].gid;

export default async function Home() {
  let initialData = [];
  try {
    initialData = await fetchProductionData(DEFAULT_GID);
  } catch (e) {
    console.error('Failed to fetch initial data:', e.message);
  }

  return (
    <main>
      <Dashboard initialData={initialData} initialGid={DEFAULT_GID} />
    </main>
  );
}
