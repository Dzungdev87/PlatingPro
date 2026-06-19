import { fetchProductionData } from '@/lib/googleSheets';
import { MONTHS } from '@/lib/sheetConfig';
import { NextResponse } from 'next/server';

export const revalidate = 300; // 5 minutes

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const gid = searchParams.get('gid');

  if (!gid) {
    return NextResponse.json({ error: 'Missing gid parameter' }, { status: 400 });
  }

  const validGid = MONTHS.find(m => m.gid === gid);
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
