import { NextResponse } from 'next/server';
import { fetchUserPortalStats } from '@/lib/olacUserClient';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const username = searchParams.get('username');

  if (!username) {
    return NextResponse.json({ error: 'Not logged in' }, { status: 401 });
  }

  try {
    const stats = await fetchUserPortalStats(username);
    
    if (!stats) {
        return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    return NextResponse.json({
      username: stats.username,
      plan: stats.plan
    });
  } catch (e) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
