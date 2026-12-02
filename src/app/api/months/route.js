import { fetchDynamicMonths } from '@/lib/googleSheets';
import { DEPARTMENTS } from '@/lib/sheetConfig';
import { NextResponse } from 'next/server';

export const revalidate = 300; // 5 minutes

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const deptParam = searchParams.get('dept') || 'plating';
  const dept = DEPARTMENTS[deptParam] ? deptParam : 'plating';

  try {
    const months = await fetchDynamicMonths(dept);
    return NextResponse.json({ dept, months, fetchedAt: new Date().toISOString() });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
