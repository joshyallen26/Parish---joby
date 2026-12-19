import { NextResponse } from 'next/server';
import { getMemberSession } from '@/lib/auth';

export async function GET() {
  const member = await getMemberSession();
  if (!member) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  return NextResponse.json({ member });
}
