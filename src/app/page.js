import Dashboard from '@/components/Dashboard';
import { fetchProductionData, fetchDynamicMonths } from '@/lib/googleSheets';
import { MONTHS } from '@/lib/sheetConfig';

export default async function Home() {
  let months = MONTHS;
  try {
    months = await fetchDynamicMonths();
  } catch (e) {
    console.error('Failed to fetch dynamic months:', e.message);
  }

  const latestGid = months.length > 0 ? months[months.length - 1].gid : MONTHS[MONTHS.length - 1].gid;

  let initialData = [];
  try {
    initialData = await fetchProductionData(latestGid);
  } catch (e) {
    console.error('Failed to fetch initial data:', e.message);
  }

  return (
    <main>
      <Dashboard initialData={initialData} initialGid={latestGid} initialMonths={months} />
    </main>
  );
}
