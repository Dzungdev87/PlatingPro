import DepartmentTabs from '@/components/DepartmentTabs';
import { fetchProductionData, fetchDynamicMonths } from '@/lib/googleSheets';
import { getDepartmentConfig } from '@/lib/sheetConfig';

async function loadInitialDepartment(dept) {
  const config = getDepartmentConfig(dept);
  let months = config.fallbackMonths;
  try {
    months = await fetchDynamicMonths(dept);
  } catch (e) {
    console.error(`Failed to fetch dynamic months for ${dept}:`, e.message);
  }

  let selectedGid = months.length > 0
    ? months[months.length - 1].gid
    : config.fallbackMonths[config.fallbackMonths.length - 1].gid;

  let initialData = [];
  let initialLoaded = false;

  try {
    initialData = await fetchProductionData(selectedGid, dept);
    initialLoaded = true;

    // If the newest month tab is newly created and still has 0 rows,
    // fall back to the previous month if it has data so the dashboard opens populated.
    if (initialData.length === 0 && months.length > 1) {
      const prevGid = months[months.length - 2].gid;
      const prevData = await fetchProductionData(prevGid, dept);
      if (prevData.length > 0) {
        selectedGid = prevGid;
        initialData = prevData;
      }
    }
  } catch (e) {
    console.error(`Failed to fetch initial data for ${dept}:`, e.message);
  }

  return {
    initialMonths: months,
    initialGid: selectedGid,
    initialData,
    initialLoaded,
    initialFetchedAt: initialLoaded ? new Date().toISOString() : null,
  };
}

export default async function Home({ searchParams }) {
  const params = await searchParams;
  const initialTab = params?.tab === 'powder' ? 'powder' : 'plating';

  const [platingPayload, powderPayload] = await Promise.all([
    loadInitialDepartment('plating'),
    loadInitialDepartment('powder'),
  ]);

  return (
    <main>
      <DepartmentTabs
        initialTab={initialTab}
        initialPayloads={{
          plating: platingPayload,
          powder: powderPayload,
        }}
      />
    </main>
  );
}
