import { fetchDynamicMonths } from '@/lib/googleSheets';
import { NextResponse } from 'next/server';

export const revalidate = 300; // 5 minutes

export async function GET() {
  try {
    const months = await fetchDynamicMonths();
    return NextResponse.json({ months, fetchedAt: new Date().toISOString() });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
