import { fetchProductionData, fetchDynamicMonths } from '@/lib/googleSheets';
import { NextResponse } from 'next/server';

export const revalidate = 300; // 5 minutes

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const gid = searchParams.get('gid');

  if (!gid) {
    return NextResponse.json({ error: 'Missing gid parameter' }, { status: 400 });
  }

  const dynamicMonths = await fetchDynamicMonths();
  const validGid = dynamicMonths.find(m => m.gid === String(gid)) || /^\d+$/.test(gid);
  if (!validGid) {
    return NextResponse.json({ error: 'Invalid gid' }, { status: 400 });
  }

  try {
    const data = await fetchProductionData(gid);
    return NextResponse.json({ data, fetchedAt: new Date().toISOString() });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
